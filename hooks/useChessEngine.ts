import { useState, useEffect, useCallback, useRef } from "react";
import {
  Position,
  LogEntry,
  PlayerColor,
  PlayerState,
  GameStatus,
  LastMove,
  PromotionState,
} from "@/types";
import { MAX_ENERGY, getInitialBoard } from "@/lib/constants";
import { validateSkillTarget } from "@/utils/skillValidation";
import { getStrictValidMoves, isKingInCheck } from "@/utils/chessLogic";
import {
  Action,
  BoardState,
  PromotionType,
  applyAction,
  colorName,
  hasAnyLegalMove,
  PIECE_NAME_ID,
} from "@/utils/actions";
import { chooseBotAction } from "@/utils/bot";
import { useSound } from "./useSound";
import { NetMessage, useOnlineMatch } from "./useOnlineMatch";

export type GameMode = "local" | "bot" | "online";

interface Snapshot {
  board: BoardState;
  turn: PlayerColor;
  turnCount: number;
  players: Record<PlayerColor, PlayerState>;
  logs: LogEntry[];
  lastMove: LastMove | null;
  gameStatus: GameStatus;
  winner: PlayerColor | null;
  timers: Record<PlayerColor, number>;
}

const INITIAL_TIME = 600; // 10 menit
const BOT_COLOR: PlayerColor = "black";
const SAVE_KEY = "skillChessSave";
const MAX_UNDO = 50; // batasi riwayat undo agar save tidak melewati kuota localStorage (~5MB)
const other = (c: PlayerColor): PlayerColor => (c === "white" ? "black" : "white");
const freshPlayers = (): Record<PlayerColor, PlayerState> => ({
  white: { energy: 3, skillUsedThisTurn: false },
  black: { energy: 3, skillUsedThisTurn: false },
});

export const useChessEngine = () => {
  const [mode, setMode] = useState<GameMode>("local");
  const [screen, setScreen] = useState<"menu" | "game">("menu");
  const [myColor, setMyColor] = useState<PlayerColor>("white"); // dipakai di mode online
  const [board, setBoard] = useState<BoardState>(getInitialBoard());
  const [turn, setTurn] = useState<PlayerColor>("white");
  const [turnCount, setTurnCount] = useState(1);
  const [players, setPlayers] = useState(freshPlayers());
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [validMoves, setValidMoves] = useState<Position[]>([]);
  const [activeSkillMode, setActiveSkillMode] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [lastMove, setLastMove] = useState<LastMove | null>(null);
  const [gameStatus, setGameStatus] = useState<GameStatus>("playing");
  const [winner, setWinner] = useState<PlayerColor | null>(null);
  const [timers, setTimers] = useState({ white: INITIAL_TIME, black: INITIAL_TIME });
  const [promotionState, setPromotionState] = useState<PromotionState | null>(null);
  const [history, setHistory] = useState<Snapshot[]>([]);

  const { playSound } = useSound();

  const isCheck = isKingInCheck(board, turn, lastMove);
  const isMyTurn =
    mode === "local" || (mode === "bot" ? turn !== BOT_COLOR : turn === myColor);

  const initGame = useCallback(() => {
    setBoard(getInitialBoard());
    setTurn("white");
    setTurnCount(1);
    setPlayers(freshPlayers());
    setSelectedPos(null);
    setValidMoves([]);
    setActiveSkillMode(false);
    setLogs([{ id: Math.random().toString(), message: "Pertempuran dimulai.", turn: 1 }]);
    setLastMove(null);
    setGameStatus("playing");
    setWinner(null);
    setTimers({ white: INITIAL_TIME, black: INITIAL_TIME });
    setPromotionState(null);
    setHistory([]);
  }, []);

  // Handler pesan jaringan selalu memakai state terbaru (diisi di effect di bawah)
  const netRef = useRef<(m: NetMessage) => void>(() => {});
  const hostColorRef = useRef<PlayerColor>("white"); // warna pilihan pembuat room
  const isHostRef = useRef(false);
  const online = useOnlineMatch(
    (m) => netRef.current(m),
    // Jabat tangan: tamu kirim "ready" saat koneksinya terbuka, tuan rumah membalas "hello" berisi warna tamu.
    // Keduanya baru masuk papan setelah warna pasti, jadi urutan event jaringan tidak bisa menimpa warna.
    (isHost, send) => {
      isHostRef.current = isHost;
      if (!isHost) send({ t: "ready" });
    },
  );

  const enterOnline = (color: PlayerColor) => {
    setMode("online");
    setMyColor(color);
    initGame();
    setScreen("game");
  };

  // LOAD DARI LOCAL STORAGE
  useEffect(() => {
    const loadSavedGame = async () => {
      try {
        const saved = localStorage.getItem(SAVE_KEY);
        if (!saved) return initGame();
        const p = JSON.parse(saved);
        if (p.mode === "bot") setMode("bot");
        setBoard(p.board);
        setTurn(p.turn);
        setTurnCount(p.turnCount);
        setPlayers(p.players);
        setLogs(p.logs);
        setLastMove(p.lastMove);
        setGameStatus(p.gameStatus);
        setWinner(p.winner ?? null);
        if (p.timers) setTimers(p.timers);
        if (p.history) setHistory(p.history);
      } catch {
        initGame(); // save rusak: mulai baru, jangan crash
      }
    };
    loadSavedGame();
  }, [initGame]);

  // SAVE KE LOCAL STORAGE (game online tidak disimpan)
  useEffect(() => {
    if (turnCount > 1 && mode !== "online") {
      const save = { mode, board, turn, turnCount, players, logs, lastMove, gameStatus, winner, timers, history };
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(save));
      } catch {
        // Kuota penuh atau penyimpanan diblokir: simpan tanpa riwayat undo, jangan sampai halaman crash
        try {
          localStorage.setItem(SAVE_KEY, JSON.stringify({ ...save, history: [] }));
        } catch {
          /* penyimpanan tidak tersedia (mis. mode privat): game tetap jalan tanpa save */
        }
      }
    }
  }, [mode, board, turn, turnCount, players, logs, lastMove, gameStatus, winner, timers, history]);

  // SISTEM TIMER
  // shortcut: di mode online jam dihitung di tiap perangkat, bisa selisih ±1 detik; sinkronkan lewat pesan jika jadi masalah
  useEffect(() => {
    // Jam berhenti selama menu terbuka
    if (screen !== "game" || gameStatus !== "playing" || promotionState) return;
    const id = setInterval(() => {
      setTimers((prev) => {
        const t = prev[turn] - 1;
        if (t <= 0) {
          clearInterval(id);
          setGameStatus("timeout");
          setWinner(other(turn));
          setSelectedPos(null);
          setValidMoves([]);
          setActiveSkillMode(false);
          playSound("error");
          return { ...prev, [turn]: 0 };
        }
        return { ...prev, [turn]: t };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [screen, turn, gameStatus, promotionState, playSound]);

  const addLog = (message: string) =>
    setLogs((prev) => [{ id: Math.random().toString(), message, turn: turnCount }, ...prev]);

  const saveSnapshot = () =>
    setHistory((prev) =>
      [
        ...prev,
        JSON.parse(JSON.stringify({ board, turn, turnCount, players, logs, lastMove, gameStatus, winner, timers })),
      ].slice(-MAX_UNDO),
    );

  const clearSelection = () => {
    setSelectedPos(null);
    setValidMoves([]);
    setActiveSkillMode(false);
  };

  const endGame = (status: GameStatus, win: PlayerColor | null, message: string) => {
    clearSelection();
    setGameStatus(status);
    setWinner(win);
    addLog(message);
  };

  const checkInsufficientMaterial = (b: BoardState) => {
    const pieces = b.flat().filter((p) => p !== null);
    return (
      pieces.length === 2 ||
      (pieces.length === 3 && pieces.some((p) => p!.type === "knight" || p!.type === "bishop"))
    );
  };

  const endTurn = (newBoard: BoardState, newLastMove: LastMove | null) => {
    const nextTurn = other(turn);
    const updatedBoard = newBoard.map((row) =>
      row.map((p) => {
        if (!p || p.color !== turn) return p;
        const buffs = p.buffs
          .map((b) => ({ ...b, duration: b.duration - 1 }))
          .filter((b) => b.duration > 0);
        return { ...p, cooldown: Math.max(0, p.cooldown - 1), buffs };
      }),
    );

    setBoard(updatedBoard);
    clearSelection();
    setPlayers((prev) => ({
      ...prev,
      [nextTurn]: { energy: Math.min(MAX_ENERGY, prev[nextTurn].energy + 1), skillUsedThisTurn: false },
    }));

    if (checkInsufficientMaterial(updatedBoard))
      return endGame("draw", null, `SERI! Bidak tidak cukup untuk skakmat.`);

    const nextIsCheck = isKingInCheck(updatedBoard, nextTurn, newLastMove);
    if (!hasAnyLegalMove(updatedBoard, nextTurn, newLastMove)) {
      if (nextIsCheck) {
        endGame("checkmate", turn, `SKAKMAT! ${colorName(turn)} Menang!`);
        playSound("buff");
      } else endGame("stalemate", null, `STALEMATE! Permainan berakhir seri.`);
    } else if (nextIsCheck) {
      addLog(`SKAK! Raja ${colorName(nextTurn)} dalam bahaya.`);
      playSound("error");
    }
    setTurn(nextTurn);
    setTurnCount((prev) => prev + 1);
  };

  /** Jalankan aksi (dari klik, bot, atau lawan online). */
  const perform = (action: Action, fromNetwork = false): boolean => {
    if (gameStatus !== "playing" || promotionState) return false;
    const res = applyAction(board, action, turn, players[turn].energy, lastMove);
    if (!res) {
      playSound("error");
      return false;
    }
    saveSnapshot();
    if (mode === "online" && !fromNetwork) online.send({ ...action, promo: undefined });
    res.logs.forEach(addLog);
    playSound(res.sound);
    setLastMove(res.lastMove);
    if (res.energyCost)
      setPlayers((prev) => ({
        ...prev,
        [turn]: { energy: prev[turn].energy - res.energyCost, skillUsedThisTurn: true },
      }));
    if (res.promotion) {
      setBoard(res.board);
      clearSelection();
      setPromotionState({ ...res.promotion, color: turn });
      return true;
    }
    endTurn(res.board, res.lastMove);
    return true;
  };

  const resolvePromotion = (type: PromotionType, fromNetwork = false) => {
    if (!promotionState) return;
    if (mode === "online" && !fromNetwork) online.send({ t: "promo", type });
    const newBoard = board.map((r) => [...r]);
    const { row, col } = promotionState;
    newBoard[row][col] = { ...newBoard[row][col]!, type };
    addLog(`Pion naik pangkat menjadi ${PIECE_NAME_ID[type]}!`);
    playSound("buff");
    setPromotionState(null);
    endTurn(newBoard, lastMove);
  };

  const resignGame = (fromNetwork = false) => {
    if (gameStatus !== "playing") return;
    const loser = mode === "local" ? turn : mode === "bot" ? other(BOT_COLOR) : fromNetwork ? other(myColor) : myColor;
    if (mode === "online" && !fromNetwork) online.send({ t: "resign" });
    endGame("resign", other(loser), `${colorName(loser)} Menyerah!`);
    playSound("error");
  };

  const offerDraw = (fromNetwork = false) => {
    if (gameStatus !== "playing") return;
    if (mode === "online" && !fromNetwork) online.send({ t: "draw" });
    endGame("draw", null, `Permainan disepakati Seri!`);
    playSound("buff");
  };

  const restartGame = (fromNetwork = false) => {
    if (mode === "online" && !fromNetwork) online.send({ t: "restart" });
    initGame();
    playSound("buff");
  };

  useEffect(() => {
    netRef.current = (m) => {
      if (m.t === "move" || m.t === "skill") perform(m, true);
      else if (m.t === "promo") resolvePromotion(m.type, true);
      else if (m.t === "resign") resignGame(true);
      else if (m.t === "draw") offerDraw(true);
      else if (m.t === "restart") restartGame(true);
      else if (m.t === "ready" && isHostRef.current) {
        enterOnline(hostColorRef.current);
        online.send({ t: "hello", guestColor: other(hostColorRef.current) });
      } else if (m.t === "hello" && !isHostRef.current && (m.guestColor === "white" || m.guestColor === "black"))
        enterOnline(m.guestColor);
    };
  });

  /** Mulai laga baru dari menu (mode online dimulai lewat room, bukan dari sini). */
  const startGame = (m: "local" | "bot") => {
    if (mode === "online") online.leave();
    setMode(m);
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      /* penyimpanan diblokir: tidak ada save untuk dihapus */
    }
    initGame();
    setScreen("game");
  };

  const openMenu = () => {
    // Laga online tidak disimpan: keluar ke menu berarti meninggalkan room
    if (mode === "online") {
      online.leave();
      setMode("local");
      initGame();
    }
    clearSelection();
    setScreen("menu");
  };

  // GILIRAN BOT
  const botRef = useRef<() => void>(() => {});
  useEffect(() => {
    botRef.current = () => {
      const a = chooseBotAction(board, turn, players[turn].energy, lastMove);
      if (a) perform(a);
    };
  });
  useEffect(() => {
    if (screen !== "game" || mode !== "bot" || turn !== BOT_COLOR || gameStatus !== "playing" || promotionState) return;
    const id = setTimeout(() => botRef.current(), 700);
    return () => clearTimeout(id);
  }, [screen, mode, turn, gameStatus, promotionState, turnCount]);

  const undoMove = () => {
    // Lawan bot: mundur sampai giliran pemain lagi. Online: tidak ada undo.
    const idx =
      mode === "bot" ? history.findLastIndex((s) => s.turn !== BOT_COLOR) : history.length - 1;
    if (mode === "online" || idx < 0) return;
    const s = history[idx];
    setBoard(s.board);
    setTurn(s.turn);
    setTurnCount(s.turnCount);
    setPlayers(s.players);
    setLogs(s.logs);
    setLastMove(s.lastMove);
    setGameStatus(s.gameStatus);
    setWinner(s.winner ?? null);
    setTimers(s.timers);
    setHistory((prev) => prev.slice(0, idx));
    setPromotionState(null);
    clearSelection();
    playSound("move");
  };

  const skillTargets: Position[] = [];
  if (activeSkillMode && selectedPos) {
    const attacker = board[selectedPos.row][selectedPos.col];
    if (attacker)
      for (let r = 0; r < 8; r++)
        for (let c = 0; c < 8; c++)
          if (validateSkillTarget(board, selectedPos, { row: r, col: c }, attacker)) skillTargets.push({ row: r, col: c });
  }

  const activateSkill = () => {
    if (!selectedPos || !isMyTurn) return;
    const piece = board[selectedPos.row][selectedPos.col]!;
    if (piece.type === "rook" || piece.type === "queen") perform({ t: "skill", from: selectedPos });
    else setActiveSkillMode(true);
  };

  const handleSquareClick = (row: number, col: number) => {
    if (gameStatus !== "playing" || promotionState || !isMyTurn) return;
    const clicked = board[row][col];

    if (activeSkillMode && selectedPos) {
      const attacker = board[selectedPos.row][selectedPos.col]!;
      if (validateSkillTarget(board, selectedPos, { row, col }, attacker)) {
        if (!perform({ t: "skill", from: selectedPos, target: { row, col } })) setActiveSkillMode(false);
      } else {
        playSound("error");
        setActiveSkillMode(false);
      }
      return;
    }

    if (clicked && clicked.color === turn) {
      if (selectedPos?.row === row && selectedPos?.col === col) clearSelection();
      else {
        setSelectedPos({ row, col });
        setValidMoves(getStrictValidMoves(board, { row, col }, lastMove));
      }
      return;
    }

    if (selectedPos) {
      if (validMoves.some((m) => m.row === row && m.col === col))
        perform({ t: "move", from: selectedPos, to: { row, col } });
      else {
        playSound("error");
        clearSelection();
      }
    }
  };

  return {
    mode,
    screen,
    startGame,
    resumeGame: () => setScreen("game"),
    openMenu,
    canResume: mode !== "online" && turnCount > 1 && gameStatus === "playing",
    myColor,
    isMyTurn,
    online: {
      ...online,
      host: (color: PlayerColor) => {
        hostColorRef.current = color;
        online.host();
      },
    },
    board,
    turn,
    turnCount,
    players,
    selectedPos,
    validMoves,
    activeSkillMode,
    activateSkill,
    cancelSkill: () => setActiveSkillMode(false),
    skillTargets,
    logs,
    handleSquareClick,
    isCheck,
    gameStatus,
    winner,
    restartGame: () => restartGame(),
    resignGame: () => resignGame(),
    offerDraw: () => offerDraw(),
    timers,
    promotionState,
    resolvePromotion: (t: PromotionType) => resolvePromotion(t),
    undoMove,
    canUndo: mode !== "online" && history.length > 0,
  };
};
