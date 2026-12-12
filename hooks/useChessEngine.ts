import { useState, useEffect, useCallback, useRef } from "react";
import {
  Position,
  LogEntry,
  PlayerColor,
  PlayerState,
  GameStatus,
  LastMove,
  PromotionState,
  BoardState,
} from "@/types";
import { MAX_ENERGY, SKILLS, getInitialBoard } from "@/lib/constants";
import { validateSkillTarget } from "@/utils/skillValidation";
import { getStrictValidMoves, isKingInCheck } from "@/utils/chessLogic";
import {
  Action,
  PromotionType,
  applyAction,
  cannotMate,
  drawByRule,
  insufficientMaterial,
  positionKey,
  hasAnyLegalMove,
} from "@/utils/actions";
import { BotLevel, chooseBotAction } from "@/utils/bot";
import type { LogMsg } from "@/lib/i18n";
import { useSound } from "./useSound";
import { NetMessage, RequestKind, useOnlineMatch } from "./useOnlineMatch";

export type GameMode = "local" | "bot" | "online";
/** Jejak aksi terakhir untuk ditandai di papan; `moved` = bidak berpindah dari `from` ke `to` (dianimasikan). */
export type Trail = { from: Position; to: Position | null; moved: boolean };
export type PendingRequest = { kind: RequestKind; by: "me" | "them" };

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
  positions?: string[]; // kunci posisi sejak langkah tak terulang terakhir (seri pengulangan 3 kali)
  halfmove?: number; // aksi sejak makan/gerak pion terakhir (aturan 50 langkah = 100)
}
/** State lengkap yang dikirim tuan rumah ke tamu saat sambung ulang. */
export type SyncState = Snapshot & { history: Snapshot[]; promotionState: PromotionState | null };
export type StartOptions = { time: number | null; color?: PlayerColor; level?: BotLevel };

export const DEFAULT_TIME = 600; // 10 menit
const SAVE_KEY = "skillChessSave";
const MAX_UNDO = 50; // batasi riwayat undo agar save tidak melewati kuota localStorage (~5MB)
const other = (c: PlayerColor): PlayerColor => (c === "white" ? "black" : "white");
const freshPlayers = (): Record<PlayerColor, PlayerState> => ({
  white: { energy: 3 },
  black: { energy: 3 },
});

export const useChessEngine = () => {
  const [mode, setMode] = useState<GameMode>("local");
  const [screen, setScreen] = useState<"menu" | "game">("menu");
  const [myColor, setMyColor] = useState<PlayerColor>("white"); // warna pemain di mode bot dan online
  const [botLevel, setBotLevel] = useState<BotLevel>("normal");
  const [timeLimit, setTimeLimit] = useState<number | null>(DEFAULT_TIME); // null = tanpa jam
  const [positions, setPositions] = useState<string[]>([]);
  const [halfmove, setHalfmove] = useState(0);
  const [synced, setSynced] = useState(true); // tamu: false sejak koneksi terbuka sampai "hello" tuan rumah tiba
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
  const [timers, setTimers] = useState({ white: DEFAULT_TIME, black: DEFAULT_TIME });
  const [promotionState, setPromotionState] = useState<PromotionState | null>(null);
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [trail, setTrail] = useState<Trail | null>(null);
  const [request, setRequest] = useState<PendingRequest | null>(null); // ajakan online yang menunggu jawaban
  const [viewIndex, setViewIndex] = useState<number | null>(null); // melihat riwayat posisi (online), null = posisi sekarang

  const { playSound } = useSound();

  const isCheck = isKingInCheck(board, turn, lastMove);
  // Handler pesan jaringan selalu memakai state terbaru (diisi di effect di bawah)
  const netRef = useRef<(m: NetMessage) => void>(() => {});
  const hostColorRef = useRef<PlayerColor>("white"); // warna pilihan pembuat room
  const hostTimeRef = useRef<number | null>(DEFAULT_TIME); // batas waktu pilihan pembuat room
  const isHostRef = useRef(false);
  const online = useOnlineMatch(
    (m) => netRef.current(m),
    // Jabat tangan: tamu kirim "ready" saat koneksinya terbuka, tuan rumah membalas "hello" berisi warna tamu.
    // Keduanya baru masuk papan setelah warna pasti, jadi urutan event jaringan tidak bisa menimpa warna.
    (isHost, send) => {
      isHostRef.current = isHost;
      if (!isHost) {
        setSynced(false); // kunci papan sampai state tuan rumah tiba, agar langkah tidak tertimpa sinkronisasi
        send({ t: "ready" });
      }
    },
  );
  const isMyTurn =
    mode === "local" || (turn === myColor && (mode === "bot" || (online.status === "connected" && synced)));

  const initGame = useCallback((limit: number | null) => {
    const b = getInitialBoard();
    setBoard(b);
    setTimeLimit(limit);
    setPositions([positionKey(b, "white", { white: 3, black: 3 }, null)]);
    setHalfmove(0);
    setTurn("white");
    setTurnCount(1);
    setPlayers(freshPlayers());
    setSelectedPos(null);
    setValidMoves([]);
    setActiveSkillMode(false);
    setLogs([{ id: Math.random().toString(), message: { k: "start" }, turn: 1 }]);
    setLastMove(null);
    setGameStatus("playing");
    setWinner(null);
    setTimers({ white: limit ?? 0, black: limit ?? 0 });
    setPromotionState(null);
    setHistory([]);
    setTrail(null);
    setRequest(null);
    setViewIndex(null);
  }, []);

  const enterOnline = (color: PlayerColor, time: number | null) => {
    setMode("online");
    setMyColor(color);
    initGame(time);
    setScreen("game");
  };

  // LOAD DARI LOCAL STORAGE
  useEffect(() => {
    const loadSavedGame = async () => {
      try {
        const saved = localStorage.getItem(SAVE_KEY);
        if (!saved) return initGame(DEFAULT_TIME);
        const p = JSON.parse(saved);
        if (p.mode === "bot") {
          setMode("bot");
          setMyColor(p.myColor ?? "white");
          setBotLevel(p.botLevel ?? "normal");
        }
        setTimeLimit(p.timeLimit === undefined ? DEFAULT_TIME : p.timeLimit);
        applySnapshot(p);
        setPromotionState(p.promotionState ?? null); // ditutup saat memilih promosi: lanjutkan pilihannya
        if (p.history) setHistory(p.history);
      } catch {
        initGame(DEFAULT_TIME); // save rusak: mulai baru, jangan crash
      }
    };
    loadSavedGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hanya sekali saat halaman dibuka
  }, [initGame]);

  // SAVE KE LOCAL STORAGE (game online tidak disimpan)
  // Jam dibaca lewat ref agar save (bisa ~1 MB) ditulis per aksi, bukan tiap detik; saat dimuat ulang jam kembali ke aksi terakhir.
  const timersRef = useRef(timers);
  useEffect(() => {
    timersRef.current = timers;
  });
  useEffect(() => {
    if (turnCount > 1 && mode !== "online") {
      const save = {
        mode, myColor, botLevel, timeLimit, board, turn, turnCount, players, logs, lastMove, gameStatus, winner,
        timers: timersRef.current, positions, halfmove, history, promotionState,
      };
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
  }, [mode, myColor, botLevel, timeLimit, board, turn, turnCount, players, logs, lastMove, gameStatus, winner, positions, halfmove, history, promotionState]);

  // SISTEM TIMER
  // Online: jam berjalan di tiap perangkat, disamakan dengan sisa waktu yang dikirim tiap langkah (pesan `clock`).
  const clockPaused = mode === "online" && online.status !== "connected";
  const sendNet = online.send;
  useEffect(() => {
    // Jam berhenti selama menu terbuka, tanpa jam, atau saat koneksi online terputus
    if (screen !== "game" || gameStatus !== "playing" || promotionState || !timeLimit || clockPaused) return;
    const id = setInterval(() => {
      setTimers((prev) => {
        const t = prev[turn] - 1;
        if (t <= 0) {
          clearInterval(id);
          // Online: hanya perangkat pemilik jam yang menyatakan waktu habis lalu memberi tahu lawan ("flag").
          // Perangkat lawan menjalankan jam ini sedikit lebih awal, jadi ia menunggu agar kedua sisi tidak berbeda hasil.
          if (mode === "online" && turn !== myColor) return { ...prev, [turn]: 0 };
          if (mode === "online") sendNet({ t: "flag" });
          setGameStatus("timeout");
          // Lawan tanpa bidak cukup untuk skakmat: waktu habis berakhir seri
          setWinner(cannotMate(board, other(turn)) ? null : other(turn));
          setSelectedPos(null);
          setValidMoves([]);
          setActiveSkillMode(false);
          playSound("gong");
          return { ...prev, [turn]: 0 };
        }
        return { ...prev, [turn]: t };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [screen, turn, gameStatus, promotionState, timeLimit, clockPaused, board, mode, myColor, sendNet, playSound]);

  const addLog = (message: LogMsg) =>
    setLogs((prev) => [{ id: Math.random().toString(), message, turn: turnCount }, ...prev]);

  const saveSnapshot = () =>
    setHistory((prev) =>
      [
        ...prev,
        JSON.parse(
          JSON.stringify({ board, turn, turnCount, players, logs, lastMove, gameStatus, winner, timers, positions, halfmove }),
        ),
      ].slice(-MAX_UNDO),
    );

  const clearSelection = () => {
    setSelectedPos(null);
    setValidMoves([]);
    setActiveSkillMode(false);
  };

  /** Pasang snapshot ke state (undo, muat save, sambung ulang). Field yang tidak ada di save lama diberi bawaan. */
  const applySnapshot = (s: Snapshot) => {
    setBoard(s.board);
    setTurn(s.turn);
    setTurnCount(s.turnCount);
    setPlayers(s.players);
    setLogs(s.logs);
    setLastMove(s.lastMove);
    setGameStatus(s.gameStatus);
    setWinner(s.winner ?? null);
    if (s.timers) setTimers(s.timers);
    setPositions(s.positions ?? []);
    setHalfmove(s.halfmove ?? 0);
    setPromotionState(null);
    setTrail(null);
    setViewIndex(null);
    clearSelection();
  };

  const endGame = (status: GameStatus, win: PlayerColor | null, message: LogMsg) => {
    clearSelection();
    setGameStatus(status);
    setWinner(win);
    addLog(message);
  };

  /** `irreversible` = makan atau gerak pion (mengulang hitungan seri); `cost` = energi yang baru dipakai pelangkah. */
  const endTurn = (newBoard: BoardState, newLastMove: LastMove | null, irreversible: boolean, cost = 0) => {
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
      [nextTurn]: { energy: Math.min(MAX_ENERGY, prev[nextTurn].energy + 1) },
    }));
    const energy = {
      [turn]: players[turn].energy - cost,
      [nextTurn]: Math.min(MAX_ENERGY, players[nextTurn].energy + 1),
    } as Record<PlayerColor, number>;
    const key = positionKey(updatedBoard, nextTurn, energy, newLastMove);
    const newPositions = irreversible ? [key] : [...positions, key];
    const newHalfmove = irreversible ? 0 : halfmove + 1;
    setPositions(newPositions);
    setHalfmove(newHalfmove);

    if (insufficientMaterial(updatedBoard))
      return endGame("draw", null, { k: "insufficient" });

    const nextIsCheck = isKingInCheck(updatedBoard, nextTurn, newLastMove);
    const ruleDraw = drawByRule(newPositions, newHalfmove);
    if (!hasAnyLegalMove(updatedBoard, nextTurn, newLastMove)) {
      if (nextIsCheck) {
        endGame("checkmate", turn, { k: "checkmate", c: turn });
        playSound("gong");
      } else endGame("stalemate", null, { k: "stalemate" });
    } else if (ruleDraw) {
      endGame("draw", null, { k: ruleDraw });
      playSound("gong");
    } else if (nextIsCheck) {
      addLog({ k: "check", c: nextTurn });
      playSound("check");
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
    if (mode === "online" && !fromNetwork) online.send({ ...action, promo: undefined, clock: timers[turn] });
    res.logs.forEach(addLog);
    playSound(res.sound);
    setLastMove(res.lastMove);
    const target = action.t === "move" ? action.to : (action.target ?? null);
    const pieceMoved = action.t === "move" || board[action.from.row][action.from.col]?.type === "pawn"; // Serbu memindah pion
    setTrail({ from: action.from, to: target, moved: pieceMoved });
    if (res.energyCost)
      setPlayers((prev) => ({
        ...prev,
        [turn]: { energy: prev[turn].energy - res.energyCost },
      }));
    if (res.promotion) {
      setBoard(res.board);
      clearSelection();
      setPromotionState({ ...res.promotion, color: turn });
      return true;
    }
    endTurn(res.board, res.lastMove, res.irreversible, res.energyCost);
    return true;
  };

  const resolvePromotion = (type: PromotionType, fromNetwork = false) => {
    if (!promotionState) return;
    if (mode === "online" && !fromNetwork) online.send({ t: "promo", type });
    const newBoard = board.map((r) => [...r]);
    const { row, col } = promotionState;
    newBoard[row][col] = { ...newBoard[row][col]!, type };
    addLog({ k: "promote", p: type });
    playSound("buff");
    setPromotionState(null);
    endTurn(newBoard, lastMove, true);
  };

  const resignGame = (fromNetwork = false) => {
    if (gameStatus !== "playing") return;
    const loser = mode === "local" ? turn : fromNetwork ? other(myColor) : myColor;
    if (mode === "online" && !fromNetwork) online.send({ t: "resign" });
    endGame("resign", other(loser), { k: "resign", c: loser });
    playSound("gong");
  };

  const offerDraw = () => {
    if (mode === "online") return sendRequest("draw");
    if (gameStatus !== "playing") return;
    endGame("draw", null, { k: "drawAgreed" });
    playSound("buff");
  };

  const restartGame = () => {
    if (mode === "online") return sendRequest("restart");
    initGame(timeLimit);
    playSound("buff");
  };

  /** Kembalikan state ke snapshot ke-idx dan buang snapshot setelahnya. */
  const restoreSnapshot = (idx: number) => {
    applySnapshot(history[idx]);
    setHistory((prev) => prev.slice(0, idx));
    playSound("move");
  };

  // Indeks snapshot sebelum langkah terakhir pemain `color` (giliran dia lagi)
  const undoIndexFor = (color: PlayerColor) => history.findLastIndex((s) => s.turn === color);

  // AJAKAN ONLINE (seri, main lagi, undo): berlaku hanya jika lawan setuju.
  // Selama ajakan menunggu, klik di papan dikunci agar kedua sisi tidak menyimpang.
  const canRequest = (kind: RequestKind, requester: PlayerColor) =>
    kind === "restart"
      ? gameStatus !== "playing"
      : gameStatus === "playing" && (kind === "draw" || undoIndexFor(requester) >= 0);

  const applyAgreed = (kind: RequestKind, requester: PlayerColor) => {
    if (kind === "draw") {
      endGame("draw", null, { k: "drawAgreed" });
      playSound("buff");
    } else if (kind === "restart") {
      initGame(timeLimit);
      playSound("buff");
    } else {
      restoreSnapshot(undoIndexFor(requester));
      addLog({ k: "undoAgreed", c: requester });
    }
  };

  function sendRequest(kind: RequestKind) {
    if (request) return;
    if (!canRequest(kind, myColor)) return playSound("error");
    clearSelection();
    setRequest({ kind, by: "me" });
    online.send({ t: "req", kind });
    addLog({ k: "waitReq", r: kind });
  }

  const answerRequest = (ok: boolean) => {
    if (request?.by !== "them") return;
    online.send({ t: "answer", kind: request.kind, ok });
    setRequest(null);
    if (ok) applyAgreed(request.kind, other(myColor));
    else addLog({ k: "youDeclined", r: request.kind });
  };

  useEffect(() => {
    netRef.current = (m) => {
      if (m.t === "move" || m.t === "skill") {
        const clock = m.clock;
        // Samakan jam pelangkah dengan sisa waktu di perangkatnya
        if (perform(m, true) && typeof clock === "number") setTimers((prev) => ({ ...prev, [turn]: clock }));
      }
      else if (m.t === "promo") resolvePromotion(m.type, true);
      else if (m.t === "flag" && gameStatus === "playing") {
        // Jam lawan habis menurut perangkatnya sendiri
        clearSelection();
        setTimers((prev) => ({ ...prev, [other(myColor)]: 0 }));
        setGameStatus("timeout");
        setWinner(cannotMate(board, myColor) ? null : myColor);
        playSound("gong");
      }
      else if (m.t === "resign") resignGame(true);
      else if (m.t === "req") {
        // Ajakan bertabrakan atau tidak sah: tolak otomatis
        if (request || !canRequest(m.kind, other(myColor))) online.send({ t: "answer", kind: m.kind, ok: false });
        else {
          setRequest({ kind: m.kind, by: "them" });
          playSound("buff");
        }
      } else if (m.t === "answer" && request?.by === "me" && request.kind === m.kind) {
        setRequest(null);
        if (m.ok) applyAgreed(m.kind, myColor);
        else addLog({ k: "theyDeclined", r: m.kind });
      }
      else if (m.t === "ready" && isHostRef.current) {
        const guestColor = other(hostColorRef.current);
        if (mode === "online" && screen === "game") {
          // Tamu menyambung lagi di tengah laga: kirim state laga ini, ajakan yang menggantung dibatalkan
          setRequest(null);
          const state: SyncState = {
            board, turn, turnCount, players, logs, lastMove, gameStatus, winner, timers, positions, halfmove,
            history, promotionState,
          };
          online.send({ t: "hello", guestColor, time: timeLimit, state });
          addLog({ k: "oppBack" });
        } else {
          enterOnline(hostColorRef.current, hostTimeRef.current);
          online.send({ t: "hello", guestColor, time: hostTimeRef.current });
        }
      } else if (m.t === "hello" && !isHostRef.current && (m.guestColor === "white" || m.guestColor === "black")) {
        const time = typeof m.time === "number" ? m.time : null;
        setSynced(true);
        if (m.state && Array.isArray(m.state.board) && m.state.board.length === 8) {
          setMode("online");
          setMyColor(m.guestColor);
          setTimeLimit(time);
          applySnapshot(m.state);
          setHistory(Array.isArray(m.state.history) ? m.state.history : []);
          setPromotionState(m.state.promotionState ?? null);
          setRequest(null);
          setScreen("game");
          addLog({ k: "meBack" });
        } else enterOnline(m.guestColor, time);
      }
    };
  });

  /** Mulai laga baru dari menu (mode online dimulai lewat room, bukan dari sini). */
  const startGame = (m: "local" | "bot", opts: StartOptions) => {
    if (mode === "online") online.leave();
    setMode(m);
    setMyColor(m === "bot" ? (opts.color ?? "white") : "white");
    setBotLevel(opts.level ?? "normal");
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      /* penyimpanan diblokir: tidak ada save untuk dihapus */
    }
    initGame(opts.time);
    setScreen("game");
  };

  const openMenu = () => {
    // Laga online tidak disimpan: keluar ke menu berarti meninggalkan room
    if (mode === "online") {
      online.leave();
      setMode("local");
      initGame(DEFAULT_TIME);
    }
    clearSelection();
    setScreen("menu");
  };

  // GILIRAN BOT
  const botRef = useRef<() => void>(() => {});
  useEffect(() => {
    botRef.current = () => {
      const a = chooseBotAction(board, turn, players[turn].energy, lastMove, botLevel, players[other(turn)].energy);
      if (a) perform(a);
    };
  });
  useEffect(() => {
    if (screen !== "game" || mode !== "bot" || turn === myColor || gameStatus !== "playing" || promotionState) return;
    const id = setTimeout(() => botRef.current(), 700);
    return () => clearTimeout(id);
  }, [screen, mode, turn, myColor, gameStatus, promotionState, turnCount]);

  const undoMove = () => {
    // Online: undo hanya lewat ajakan (requestUndo). Lawan bot: mundur sampai giliran pemain lagi.
    if (mode === "online") return;
    const idx = mode === "bot" ? undoIndexFor(myColor) : history.length - 1;
    if (idx >= 0) restoreSnapshot(idx);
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
    if (SKILLS[piece.type].targetType === "instant") perform({ t: "skill", from: selectedPos });
    else setActiveSkillMode(true);
  };

  const handleSquareClick = (row: number, col: number) => {
    if (gameStatus !== "playing" || promotionState || !isMyTurn || request || viewIndex !== null) return;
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
    botLevel,
    timeLimit,
    isMyTurn,
    online: {
      ...online,
      host: (color: PlayerColor, time: number | null) => {
        hostColorRef.current = color;
        hostTimeRef.current = time;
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
    restartGame,
    resignGame: () => resignGame(),
    offerDraw,
    trail,
    request,
    requestUndo: () => sendRequest("undo"),
    answerRequest,
    // Riwayat posisi (online): indeks 0..historyLength-1 = posisi sebelum tiap aksi
    historyLength: history.length,
    viewIndex,
    viewHistory: (i: number | null) => setViewIndex(i === null || i >= history.length ? null : Math.max(0, i)),
    viewedBoard: viewIndex !== null ? history[viewIndex].board : board,
    timers,
    promotionState,
    resolvePromotion: (t: PromotionType) => resolvePromotion(t),
    undoMove,
    canUndo: mode !== "online" && history.length > 0,
  };
};
