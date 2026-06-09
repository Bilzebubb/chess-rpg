import { useState, useEffect, useCallback } from "react";
import {
  Piece,
  Position,
  LogEntry,
  PlayerColor,
  PlayerState,
  GameStatus,
  LastMove,
  PromotionState,
} from "@/types";
import { SKILLS, MAX_ENERGY, getInitialBoard } from "@/lib/constants";
import { validateSkillTarget } from "@/utils/skillValidation";
import { getStrictValidMoves, isKingInCheck } from "@/utils/chessLogic";
import { useSound } from "./useSound";

type BoardState = (Piece | null)[][];

// Interface untuk memori perjalanan waktu (Undo)
interface Snapshot {
  board: BoardState;
  turn: PlayerColor;
  turnCount: number;
  players: Record<PlayerColor, PlayerState>;
  logs: LogEntry[];
  lastMove: LastMove | null;
  gameStatus: GameStatus;
  timers: Record<PlayerColor, number>;
}

const INITIAL_TIME = 600; // 10 menit

const formatName = (color: string, type: string) => {
  const c = color === "white" ? "Putih" : "Hitam";
  const t = type.charAt(0).toUpperCase() + type.slice(1);
  return `${c} ${t}`;
};

export const useChessEngine = () => {
  const [board, setBoard] = useState<BoardState>(getInitialBoard());
  const [turn, setTurn] = useState<PlayerColor>("white");
  const [turnCount, setTurnCount] = useState(1);
  const [players, setPlayers] = useState<Record<PlayerColor, PlayerState>>({
    white: { energy: 3, skillUsedThisTurn: false },
    black: { energy: 3, skillUsedThisTurn: false },
  });

  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [validMoves, setValidMoves] = useState<Position[]>([]);
  const [activeSkillMode, setActiveSkillMode] = useState<boolean>(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [lastMove, setLastMove] = useState<LastMove | null>(null);
  const [gameStatus, setGameStatus] = useState<GameStatus>("playing");
  const [timers, setTimers] = useState<Record<PlayerColor, number>>({
    white: INITIAL_TIME,
    black: INITIAL_TIME,
  });
  const [promotionState, setPromotionState] = useState<PromotionState | null>(
    null,
  );

  // STATE BARU: Brankas Histori untuk Undo
  const [history, setHistory] = useState<Snapshot[]>([]);

  const { playSound } = useSound();
  const isCheck = isKingInCheck(board, turn, lastMove);

  const initGame = useCallback(() => {
    setBoard(getInitialBoard());
    setTurn("white");
    setTurnCount(1);
    setPlayers({
      white: { energy: 3, skillUsedThisTurn: false },
      black: { energy: 3, skillUsedThisTurn: false },
    });
    setSelectedPos(null);
    setValidMoves([]);
    setActiveSkillMode(false);
    setLogs([
      {
        id: Math.random().toString(),
        message: "⚔️ Pertempuran Dimulai!",
        turn: 1,
      },
    ]);
    setLastMove(null);
    setGameStatus("playing");
    setTimers({ white: INITIAL_TIME, black: INITIAL_TIME });
    setPromotionState(null);
    setHistory([]); // Kosongkan histori saat restart
  }, []);

  // LOAD DARI LOCAL STORAGE
  useEffect(() => {
    // Membungkus ke dalam async function agar tidak memicu cascading render (menyelesaikan error linter)
    const loadSavedGame = async () => {
      const savedGame = localStorage.getItem("skillChessSave");
      if (savedGame) {
        const parsed = JSON.parse(savedGame);
        setBoard(parsed.board);
        setTurn(parsed.turn);
        setTurnCount(parsed.turnCount);
        setPlayers(parsed.players);
        setLogs(parsed.logs);
        setLastMove(parsed.lastMove);
        setGameStatus(parsed.gameStatus);
        if (parsed.timers) setTimers(parsed.timers);
        if (parsed.history) setHistory(parsed.history);
      } else {
        initGame();
      }
    };

    loadSavedGame();
  }, [initGame]);
  // SAVE KE LOCAL STORAGE
  useEffect(() => {
    if (turnCount > 1) {
      localStorage.setItem(
        "skillChessSave",
        JSON.stringify({
          board,
          turn,
          turnCount,
          players,
          logs,
          lastMove,
          gameStatus,
          timers,
          history,
        }),
      );
    }
  }, [
    board,
    turn,
    turnCount,
    players,
    logs,
    lastMove,
    gameStatus,
    timers,
    history,
  ]);

  // SISTEM TIMER
  useEffect(() => {
    if (gameStatus !== "playing" || promotionState) return;
    const timerInterval = setInterval(() => {
      setTimers((prev) => {
        const newTime = prev[turn] - 1;
        if (newTime <= 0) {
          clearInterval(timerInterval);
          setGameStatus("timeout");
          playSound("error");
          return { ...prev, [turn]: 0 };
        }
        return { ...prev, [turn]: newTime };
      });
    }, 1000);
    return () => clearInterval(timerInterval);
  }, [turn, gameStatus, promotionState, playSound]);

  // FUNGSI MEMOTRET KONDISI (SAVE SNAPSHOT)
  const saveSnapshot = () => {
    setHistory((prev) => [
      ...prev,
      {
        board: JSON.parse(JSON.stringify(board)), // Deep copy murni agar tidak ada referensi memori yang bocor
        turn,
        turnCount,
        players: JSON.parse(JSON.stringify(players)),
        logs: [...logs],
        lastMove: lastMove ? JSON.parse(JSON.stringify(lastMove)) : null,
        gameStatus,
        timers: { ...timers },
      },
    ]);
  };

  // FUNGSI KEMBALIKAN WAKTU (UNDO)
  const undoMove = () => {
    if (history.length === 0) return;

    const prevSnapshot = history[history.length - 1]; // Ambil potret terakhir

    // Pulihkan semua status
    setBoard(prevSnapshot.board);
    setTurn(prevSnapshot.turn);
    setTurnCount(prevSnapshot.turnCount);
    setPlayers(prevSnapshot.players);
    setLogs(prevSnapshot.logs);
    setLastMove(prevSnapshot.lastMove);
    setGameStatus(prevSnapshot.gameStatus);
    setTimers(prevSnapshot.timers);

    // Hapus histori terakhir
    setHistory((prev) => prev.slice(0, -1));

    // Reset UI State
    setPromotionState(null);
    setSelectedPos(null);
    setValidMoves([]);
    setActiveSkillMode(false);
    playSound("move"); // Suara klik saat undo
  };

  const restartGame = () => {
    initGame();
    playSound("buff");
  };
  const resignGame = () => {
    setGameStatus("checkmate");
    addLog(`🏳️ ${turn === "white" ? "Putih" : "Hitam"} Menyerah!`);
    playSound("error");
  };
  const offerDraw = () => {
    setGameStatus("draw");
    addLog(`🤝 Kedua pemain sepakat Seri!`);
    playSound("buff");
  };
  const addLog = (message: string) => {
    setLogs((prev) => [
      { id: Math.random().toString(), message, turn: turnCount },
      ...prev,
    ]);
  };

  const checkInsufficientMaterial = (currentBoard: BoardState): boolean => {
    const pieces: Piece[] = [];
    currentBoard.forEach((row) =>
      row.forEach((p) => {
        if (p) pieces.push(p);
      }),
    );
    if (pieces.length === 2) return true;
    if (
      pieces.length === 3 &&
      pieces.some((p) => p.type === "knight" || p.type === "bishop")
    )
      return true;
    return false;
  };

  const endTurn = (newBoard: BoardState) => {
    const nextTurn = turn === "white" ? "black" : "white";
    const updatedBoard = newBoard.map((row) =>
      row.map((p) => {
        if (!p || p.color !== turn) return p;
        const newBuffs = p.buffs
          .map((b) => ({ ...b, duration: b.duration - 1 }))
          .filter((b) => b.duration > 0);
        return { ...p, cooldown: Math.max(0, p.cooldown - 1), buffs: newBuffs };
      }),
    );

    setBoard(updatedBoard);
    setSelectedPos(null);
    setValidMoves([]);
    setActiveSkillMode(false);
    setPlayers((prev) => ({
      ...prev,
      [nextTurn]: {
        energy: Math.min(MAX_ENERGY, prev[nextTurn].energy + 1),
        skillUsedThisTurn: false,
      },
    }));

    if (checkInsufficientMaterial(updatedBoard)) {
      setGameStatus("draw");
      addLog(`🤝 DRAW! Insufficient material.`);
      return;
    }

    const nextIsCheck = isKingInCheck(updatedBoard, nextTurn, lastMove);
    let hasValidMove = false;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (
          updatedBoard[r][c]?.color === nextTurn &&
          getStrictValidMoves(updatedBoard, { row: r, col: c }, lastMove)
            .length > 0
        ) {
          hasValidMove = true;
          break;
        }
      }
      if (hasValidMove) break;
    }

    if (!hasValidMove) {
      if (nextIsCheck) {
        setGameStatus("checkmate");
        addLog(`🏆 SKAKMAT! ${turn === "white" ? "Putih" : "Hitam"} Menang!`);
        playSound("buff");
      } else {
        setGameStatus("stalemate");
        addLog(`🤝 STALEMATE! Permainan berakhir seri.`);
      }
    } else if (nextIsCheck) {
      addLog(`⚠️ SKAK! Raja ${nextTurn} dalam bahaya.`);
      playSound("error");
    }
    setTurn(nextTurn);
    setTurnCount((prev) => prev + 1);
  };

  const resolvePromotion = (
    selectedType: "queen" | "rook" | "bishop" | "knight",
  ) => {
    if (!promotionState) return;
    const newBoard = [...board.map((r) => [...r])];
    const pawn = newBoard[promotionState.row][promotionState.col]!;
    newBoard[promotionState.row][promotionState.col] = {
      ...pawn,
      type: selectedType,
    };
    addLog(`✨ Pion promosi menjadi ${selectedType.toUpperCase()}!`);
    playSound("buff");
    setPromotionState(null);
    endTurn(newBoard);
  };

  const executeSkill = (targetR?: number, targetC?: number) => {
    if (!selectedPos) return;
    const attacker = board[selectedPos.row][selectedPos.col]!;
    const skill = SKILLS[attacker.type];
    const currentPlayer = players[turn];

    if (currentPlayer.skillUsedThisTurn || currentPlayer.energy < skill.cost) {
      playSound("error");
      return;
    }

    // 📸 SIMPAN MEMORI SEBELUM SKILL DIEKSEKUSI
    saveSnapshot();

    const newBoard = [...board.map((r) => [...r])];
    const pieceToUpdate = { ...attacker, cooldown: skill.cooldown };

    if (skill.targetType === "instant") {
      if (attacker.type === "rook") {
        pieceToUpdate.buffs.push({ type: "invincible", duration: 2 });
        addLog(`🛡️ Fortress Aktif! Benteng ${turn} kebal 2 turn.`);
        playSound("buff");
      } else if (attacker.type === "queen") {
        let hits = 0;
        for (let r = -1; r <= 1; r++) {
          for (let c = -1; c <= 1; c++) {
            const tr = selectedPos.row + r,
              tc = selectedPos.col + c;
            if (
              tr >= 0 &&
              tr < 8 &&
              tc >= 0 &&
              tc < 8 &&
              !(r === 0 && c === 0)
            ) {
              const target = newBoard[tr][tc];
              if (target && target.color !== turn) {
                if (target.buffs.some((b) => b.type === "invincible")) {
                  addLog(`Serangan ditangkis oleh kekebalan!`);
                } else {
                  newBoard[tr][tc] = null;
                  hits++;
                }
              }
            }
          }
        }
        addLog(`🌪️ Royal Fury! Menghancurkan ${hits} bidak musuh.`);
        playSound("skill");
      }
      newBoard[selectedPos.row][selectedPos.col] = pieceToUpdate;
    } else if (targetR !== undefined && targetC !== undefined) {
      const targetPiece = newBoard[targetR][targetC];
      if (attacker.type === "pawn") {
        newBoard[targetR][targetC] = pieceToUpdate;
        newBoard[selectedPos.row][selectedPos.col] = null;
        addLog(`⚡ Charge! Pion maju 2 kotak.`);
        playSound("move");
        if (targetR === 0 || targetR === 7) {
          setBoard(newBoard);
          setPromotionState({ row: targetR, col: targetC, color: turn });
          setPlayers((prev) => ({
            ...prev,
            [turn]: {
              energy: prev[turn].energy - skill.cost,
              skillUsedThisTurn: true,
            },
          }));
          setActiveSkillMode(false);
          return;
        }
      } else if (attacker.type === "king") {
        targetPiece!.buffs.push({ type: "invincible", duration: 1 });
        addLog(
          `✨ Blessing! ${formatName(targetPiece!.color, targetPiece!.type)} diberkati kekebalan.`,
        );
        newBoard[selectedPos.row][selectedPos.col] = pieceToUpdate;
        playSound("buff");
      } else {
        if (targetPiece!.buffs.some((b) => b.type === "invincible")) {
          addLog(`Serangan Skill ditahan oleh kekebalan!`);
          playSound("error");
        } else {
          newBoard[targetR][targetC] = null;
          addLog(
            `🎯 ${skill.name} menghancurkan ${formatName(targetPiece!.color, targetPiece!.type)}!`,
          );
          playSound("capture");
        }
        newBoard[selectedPos.row][selectedPos.col] = pieceToUpdate;
      }
    }

    setPlayers((prev) => ({
      ...prev,
      [turn]: {
        energy: prev[turn].energy - skill.cost,
        skillUsedThisTurn: true,
      },
    }));
    setActiveSkillMode(false);
    setLastMove(null);
    endTurn(newBoard);
  };

  const handleSquareClick = (row: number, col: number) => {
    if (gameStatus !== "playing" || promotionState) return;

    const clickedPiece = board[row][col];

    if (clickedPiece && clickedPiece.color === turn && !activeSkillMode) {
      if (selectedPos?.row === row && selectedPos?.col === col) {
        setSelectedPos(null);
        setValidMoves([]);
      } else {
        setSelectedPos({ row, col });
        setValidMoves(getStrictValidMoves(board, { row, col }, lastMove));
      }
      return;
    }

    if (activeSkillMode && selectedPos) {
      const attacker = board[selectedPos.row][selectedPos.col]!;
      if (validateSkillTarget(board, selectedPos, { row, col }, attacker))
        executeSkill(row, col);
      else {
        playSound("error");
        setActiveSkillMode(false);
      }
      return;
    }

    if (selectedPos) {
      const attacker = board[selectedPos.row][selectedPos.col]!;
      if (validMoves.some((m) => m.row === row && m.col === col)) {
        if (
          clickedPiece &&
          clickedPiece.buffs.some((b) => b.type === "invincible")
        ) {
          playSound("error");
          return;
        }

        // 📸 SIMPAN MEMORI SEBELUM BIDAK BERGERAK
        saveSnapshot();

        const newBoard = [...board.map((r) => [...r])];
        const targetPiece = newBoard[row][col];

        let actionLog = `➡️ ${formatName(attacker.color, attacker.type)} bergerak.`;

        if (
          attacker.type === "pawn" &&
          col !== selectedPos.col &&
          targetPiece === null
        ) {
          newBoard[selectedPos.row][col] = null;
          const enemyColor = attacker.color === "white" ? "black" : "white";
          actionLog = `👻 En Passant! ${formatName(attacker.color, "pawn")} memakan ${formatName(enemyColor, "pawn")}!`;
          playSound("capture");
        } else if (
          attacker.type === "king" &&
          Math.abs(col - selectedPos.col) === 2
        ) {
          const isKingside = col > selectedPos.col;
          const rookStartCol = isKingside ? 7 : 0;
          const rookEndCol = isKingside ? col - 1 : col + 1;
          newBoard[row][rookEndCol] = {
            ...newBoard[row][rookStartCol]!,
            hasMoved: true,
          };
          newBoard[row][rookStartCol] = null;
          actionLog = `🏰 ${formatName(attacker.color, "king")} melakukan Rokade!`;
          playSound("buff");
        } else if (targetPiece !== null) {
          actionLog = `⚔️ ${formatName(attacker.color, attacker.type)} memakan ${formatName(targetPiece.color, targetPiece.type)}!`;
          playSound("capture");
        } else {
          playSound("move");
        }

        newBoard[row][col] = { ...attacker, hasMoved: true };
        newBoard[selectedPos.row][selectedPos.col] = null;
        setLastMove({ piece: attacker, start: selectedPos, end: { row, col } });

        if (attacker.type === "pawn" && (row === 0 || row === 7)) {
          setBoard(newBoard);
          setPromotionState({ row, col, color: turn });
          addLog(actionLog);
          return;
        }

        addLog(actionLog);
        endTurn(newBoard);
      } else {
        playSound("error");
        setSelectedPos(null);
        setValidMoves([]);
      }
    }
  };

  return {
    board,
    turn,
    turnCount,
    players,
    selectedPos,
    validMoves,
    activeSkillMode,
    setActiveSkillMode,
    logs,
    executeSkill,
    handleSquareClick,
    isCheck,
    gameStatus,
    restartGame,
    resignGame,
    offerDraw,
    timers,
    promotionState,
    resolvePromotion,
    undoMove,
    canUndo: history.length > 0, // Kembalikan fungsionalitas Undo
  };
};
