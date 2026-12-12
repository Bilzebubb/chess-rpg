// Teks antarmuka dua bahasa. Bahasa disimpan di localStorage; bawaan mengikuti bahasa browser.
import { useEffect, useSyncExternalStore } from "react";
import type { PieceType, PlayerColor } from "@/types";
import type { RequestKind } from "@/hooks/useOnlineMatch";

export type Lang = "id" | "en";
export const APP_NAME = "Catur Pusaka";
export const APP_SUBTITLE = "Chess RPG"; // keterangan genre di bawah nama

/** Catatan laga disimpan sebagai kode + parameter, agar ikut berganti saat bahasa diganti. */
export type LogKey =
  | "start" | "move" | "capture" | "enPassant" | "castle" | "fortress" | "fury" | "charge" | "blessing"
  | "destroy" | "insufficient" | "checkmate" | "stalemate" | "repetition" | "fifty" | "check" | "promote"
  | "resign" | "drawAgreed" | "undoAgreed" | "waitReq" | "youDeclined" | "theyDeclined" | "oppBack" | "meBack";
export type LogMsg = {
  k: LogKey;
  c?: PlayerColor; // warna pelaku
  p?: PieceType; // bidak pelaku
  c2?: PlayerColor; // warna sasaran
  p2?: PieceType; // bidak sasaran
  n?: number;
  s?: string; // nama skill
  r?: RequestKind;
  i?: boolean; // kekebalan hilang karena bergerak
};

const ID_COLOR = { white: "Putih", black: "Hitam" };
const ID_PIECE: Record<PieceType, string> = { pawn: "Prajurit", knight: "Kuda", bishop: "Resi", rook: "Benteng", queen: "Patih", king: "Raja" };
const ID_REQ: Record<RequestKind, string> = { draw: "seri", restart: "main lagi", undo: "undo" };
const idOf = (p?: PieceType, c?: PlayerColor) => `${ID_PIECE[p!]} ${ID_COLOR[c!]}`;

const EN_COLOR = { white: "White", black: "Black" };
const EN_PIECE: Record<PieceType, string> = { pawn: "Pawn", knight: "Knight", bishop: "Bishop", rook: "Rook", queen: "Queen", king: "King" };
const EN_REQ: Record<RequestKind, string> = { draw: "a draw", restart: "a rematch", undo: "an undo" };
const enOf = (p?: PieceType, c?: PlayerColor) => `${EN_COLOR[c!]} ${EN_PIECE[p!].toLowerCase()}`;

const id = {
  color: ID_COLOR,
  piece: ID_PIECE,
  pieceOf: (p: PieceType, c: PlayerColor) => idOf(p, c),
  req: ID_REQ,
  mode: { local: "Berdua", bot: "Lawan Bot", online: "Online" },
  level: { easy: "Mudah", normal: "Normal", hard: "Sulit" },
  skillDesc: {
    pawn: "Maju 2 kotak ke depan secara instan.",
    knight: "Menghancurkan 1 bidak kecil musuh (prajurit, kuda, resi) di pola L tanpa berpindah.",
    bishop: "Menembak diagonal maks. 3 kotak. Menghancurkan bidak kecil musuh pertama di jalur.",
    rook: "Kebal selama 2 giliran lawan. Kekebalan hilang jika benteng bergerak.",
    queen: "Menghancurkan semua bidak kecil musuh di sekeliling patih (radius 1 kotak).",
    king: "1 bidak teman (bukan raja) kebal selama 1 giliran lawan. Hilang jika bidak itu bergerak.",
  } as Record<PieceType, string>,
  log: {
    start: () => "Pertempuran dimulai.",
    move: (m) => `${idOf(m.p, m.c)} bergerak.`,
    capture: (m) => `${idOf(m.p, m.c)} memakan ${idOf(m.p2, m.c2)}!`,
    enPassant: (m) => `En Passant! Prajurit ${ID_COLOR[m.c!]} memakan prajurit lawan!`,
    castle: (m) => `Raja ${ID_COLOR[m.c!]} melakukan Rokade!`,
    fortress: (m) => `Lembu Sekilan! Benteng ${ID_COLOR[m.c!]} kebal 2 giliran lawan.`,
    fury: (m) => `Amuk! Menghancurkan ${m.n} bidak kecil musuh.`,
    charge: () => "Serbu! Prajurit maju 2 kotak.",
    blessing: (m) => `Restu Raja! ${idOf(m.p2, m.c2)} diberkati kekebalan.`,
    destroy: (m) => `${m.s} menghancurkan ${idOf(m.p2, m.c2)}!`,
    insufficient: () => "SERI! Bidak tidak cukup untuk skakmat.",
    checkmate: (m) => `SKAKMAT! ${ID_COLOR[m.c!]} Menang!`,
    stalemate: () => "STALEMATE! Permainan berakhir seri.",
    repetition: () => "SERI! Posisi yang sama terulang 3 kali.",
    fifty: () => "SERI! 50 langkah tanpa makan atau gerak pion.",
    check: (m) => `SKAK! Raja ${ID_COLOR[m.c!]} dalam bahaya.`,
    promote: (m) => `Prajurit naik pangkat menjadi ${ID_PIECE[m.p!]}!`,
    resign: (m) => `${ID_COLOR[m.c!]} Menyerah!`,
    drawAgreed: () => "Permainan disepakati Seri!",
    undoAgreed: (m) => `Undo disetujui: ${ID_COLOR[m.c!]} mengulang langkahnya.`,
    waitReq: (m) => `Menunggu persetujuan lawan untuk ${ID_REQ[m.r!]}.`,
    youDeclined: (m) => `Kamu menolak ajakan ${ID_REQ[m.r!]}.`,
    theyDeclined: (m) => `Lawan menolak ajakan ${ID_REQ[m.r!]}.`,
    oppBack: () => "Lawan tersambung lagi.",
    meBack: () => "Tersambung lagi dengan lawan.",
  } as Record<LogKey, (m: LogMsg) => string>,
  immunityLost: " (kekebalan hilang)",
  onlineError: { lost: "Lawan terputus.", notFound: "Room tidak ditemukan.", failed: "Koneksi gagal. Coba lagi." },

  // Menu awal
  tagline: "Catur penuh, ditambah satu skill untuk tiap bidak.",
  modeNote: {
    local: "Dua pemain bergantian di perangkat ini.",
    bot: "Pilih warnamu dan tingkat kesulitan bot.",
    online: "Main dengan teman lewat kode room, pilih warnamu.",
  },
  resumeGame: "Lanjutkan laga",
  resumeLabel: (mode: string, n: number) => `${mode}, langkah ${n}`,
  orNewGame: "Atau mulai laga baru",
  chooseMode: "Pilih mode",
  minutes: (n: number) => `${n} menit`,
  noClock: "Tanpa jam",
  random: "Acak",
  yourColor: "Warnamu",
  difficulty: "Tingkat kesulitan",
  timePerPlayer: "Waktu tiap pemain",
  startGame: "Mulai laga",
  back: "Kembali",
  cancelBack: "Batalkan & kembali",
  playOnline: "Main Online",
  shareCode: "Bagikan kode ini ke temanmu, lalu tunggu dia bergabung.",
  youPlayAs: "Kamu bermain sebagai",
  drawnAtRandom: " (hasil undian)",
  creatingRoom: "Membuat room...",
  connectedSetup: "Terhubung, menyiapkan laga...",
  connectingRoom: "Menghubungkan ke room...",
  colorNewRoom: "Warnamu di room baru",
  createRoom: "Buat Room",
  orJoin: "atau gabung ke room teman (warnamu mengikuti pilihan pembuat room)",
  roomCode: "Kode room",
  join: "Gabung",
  language: "Bahasa",
  sfx: "Efek suara",
  music: "Musik gamelan",

  // Cara main
  howTo: "Cara main",
  howToRules: [
    "Semua aturan catur berlaku: skak, skakmat, rokade, en passant, promosi.",
    "Prajurit = pion, Resi = gajah, Patih = ratu (menteri). Raja, Kuda dan Benteng tetap.",
    "Tiap pemain mulai dengan 3 energi, dapat +1 di awal gilirannya, maksimal 10.",
    "Dalam satu giliran kamu menjalankan satu langkah atau satu skill.",
    "Pilih bidakmu, lalu tekan tombol skill di panel. Setelah dipakai, skill bidak itu menunggu cooldown.",
    "Skill penghancur hanya bisa mengenai bidak kecil (prajurit, kuda, resi). Raja tidak bisa dihancurkan skill.",
    "Bidak kebal tidak bisa dimakan atau dijadikan sasaran skill. Kebalnya hilang begitu bidak itu bergerak.",
    "Skill yang membuat rajamu sendiri terkena skak tidak boleh dipakai.",
    "Seri jika: tidak ada langkah sah (stalemate), bidak tidak cukup untuk skakmat, posisi yang sama terulang 3 kali, 50 langkah tanpa makan atau gerak pion, atau disepakati.",
    "Waktu habis berarti kalah, kecuali lawan tidak punya bidak yang cukup untuk skakmat (seri).",
  ],
  skillList: "Daftar skill",
  pieceH: "Bidak",
  skillH: "Skill",
  energyH: "Energi",
  cooldownH: "Jeda",

  // Panel skill
  skillsTitle: "Daftar Skill",
  selectPieceHint: "Pilih bidakmu untuk melihat dan memakai skill-nya.",
  notYourTurn: "Bukan giliranmu",
  cooldownLeft: (n: number) => `Jeda ${n} giliran lagi`,
  needEnergy: (cost: number, have: number) => `Butuh ${cost} energi, kamu punya ${have}`,
  turns: (n: number) => `${n} giliran`,
  tapTarget: "Ketuk target di papan",
  cancel: "Batal",
  useSkill: (s: string) => `Gunakan ${s}`,

  // Papan & bar pemain
  sqInvincible: ", kebal",
  sqTarget: ", bisa dituju",
  sqLast: ", langkah terakhir",
  promotionDialog: "Promosi prajurit",
  promoteTo: "Prajurit naik pangkat menjadi...",
  oppPromoting: "Lawan sedang memilih promosi...",
  energyMeter: "Energi",
  energyOf: (e: number, max: number) => `${e} dari ${max} energi`,
  playerLabel: (name: string, active: boolean) => `Pemain ${name}${active ? ", sedang jalan" : ""}`,
  toMove: "Sedang jalan",
  timeLeft: (t: string) => `Sisa waktu ${t}`,

  // Halaman laga
  rotateTitle: "Putar HP-mu ke posisi tegak",
  rotateBody: "Papan catur lebih nyaman dimainkan dalam posisi tegak. Laga tetap berjalan.",
  moveN: (n: number) => `Langkah ${n}`,
  menu: "Menu",
  gameMenu: "Menu laga",
  resume: "Lanjutkan main",
  askUndo: "Ajukan undo ke lawan",
  exitOnlineWarn: "Laga online berakhir dan room ditutup untuk kalian berdua.",
  yesLeave: "Ya, keluar",
  toMainMenu: "Keluar ke menu utama",
  gameSaved: " (laga tersimpan)",
  reconnecting: "Koneksi ke lawan terputus, menyambung lagi... Jam dihentikan sementara.",
  connLost: "Koneksi ke lawan terputus.",
  backToMenuNewRoom: " Kembali ke Menu untuk membuat room baru.",
  you: "Kamu",
  bot: "Bot",
  opponent: "Lawan",
  wins: (c: string) => `${c} menang`,
  drawn: "Laga seri",
  yourTurn: "Giliranmu",
  botThinking: "Bot sedang berpikir",
  waitingOpp: "Menunggu lawan",
  turnOf: (c: string) => `Giliran ${c}`,
  result: { checkmate: "Skakmat", timeout: "Waktu habis", resign: "Menyerah", draw: "Seri" },
  winsDot: (c: string) => `${c} menang.`,
  noWinner: "Tidak ada pemenang.",
  undo: "Undo",
  askRematch: "Ajak main lagi",
  playAgain: "Main lagi",
  oppProposes: (r: string) => `Lawan mengajak ${r}.`,
  waitingAnswer: (r: string) => `Menunggu jawaban lawan untuk ajakan ${r}...`,
  accept: "Setuju",
  decline: "Tolak",
  check: "Skak",
  resignConfirm: "Yakin menyerah? Lawan langsung menang.",
  yesResign: "Ya, menyerah",
  history: "Riwayat",
  offerDraw: "Ajak seri",
  draw: "Seri",
  resignBtn: "Menyerah",
  historyPos: (i: number, n: number) => `Riwayat: posisi ${i} dari ${n}`,
  prevPos: "Posisi sebelumnya",
  nextPos: "Posisi berikutnya",
  backToGame: "Kembali ke laga",
  gameLog: "Catatan Laga",
  noMoves: "Belum ada langkah.",
};
export type Dict = typeof id;

const en: Dict = {
  color: EN_COLOR,
  piece: EN_PIECE,
  pieceOf: (p, c) => enOf(p, c),
  req: EN_REQ,
  mode: { local: "Two players", bot: "vs Bot", online: "Online" },
  level: { easy: "Easy", normal: "Normal", hard: "Hard" },
  skillDesc: {
    pawn: "Instantly advance 2 squares forward.",
    knight: "Destroy 1 enemy minor piece (pawn, knight, bishop) in an L pattern without moving.",
    bishop: "Fire diagonally up to 3 squares, destroying the first enemy minor piece in the path.",
    rook: "Invincible for 2 enemy turns. The immunity ends if the rook moves.",
    queen: "Destroy every enemy minor piece around the queen (1-square radius).",
    king: "Make 1 allied piece (not the king) invincible for 1 enemy turn. It ends if that piece moves.",
  },
  log: {
    start: () => "The battle begins.",
    move: (m) => `${enOf(m.p, m.c)} moves.`,
    capture: (m) => `${enOf(m.p, m.c)} captures ${enOf(m.p2, m.c2).toLowerCase()}!`,
    enPassant: (m) => `En passant! ${EN_COLOR[m.c!]} pawn captures a pawn!`,
    castle: (m) => `${EN_COLOR[m.c!]} king castles!`,
    fortress: (m) => `Lembu Sekilan! ${EN_COLOR[m.c!]} rook is invincible for 2 enemy turns.`,
    fury: (m) => `Amuk! Destroys ${m.n} enemy minor pieces.`,
    charge: () => "Serbu! Pawn advances 2 squares.",
    blessing: (m) => `Restu Raja! ${enOf(m.p2, m.c2)} is granted immunity.`,
    destroy: (m) => `${m.s} destroys ${enOf(m.p2, m.c2).toLowerCase()}!`,
    insufficient: () => "DRAW! Not enough material to checkmate.",
    checkmate: (m) => `CHECKMATE! ${EN_COLOR[m.c!]} wins!`,
    stalemate: () => "STALEMATE! The game is drawn.",
    repetition: () => "DRAW! The same position occurred 3 times.",
    fifty: () => "DRAW! 50 moves without a capture or pawn move.",
    check: (m) => `CHECK! ${EN_COLOR[m.c!]} king is in danger.`,
    promote: (m) => `Pawn promoted to ${EN_PIECE[m.p!]}!`,
    resign: (m) => `${EN_COLOR[m.c!]} resigns!`,
    drawAgreed: () => "Draw agreed!",
    undoAgreed: (m) => `Undo accepted: ${EN_COLOR[m.c!]} takes back their move.`,
    waitReq: (m) => `Waiting for your opponent to accept ${EN_REQ[m.r!]}.`,
    youDeclined: (m) => `You declined ${EN_REQ[m.r!]}.`,
    theyDeclined: (m) => `Your opponent declined ${EN_REQ[m.r!]}.`,
    oppBack: () => "Your opponent reconnected.",
    meBack: () => "Reconnected to your opponent.",
  },
  immunityLost: " (immunity lost)",
  onlineError: { lost: "Your opponent disconnected.", notFound: "Room not found.", failed: "Connection failed. Try again." },

  tagline: "Full chess, plus one skill for every piece.",
  modeNote: {
    local: "Two players take turns on this device.",
    bot: "Pick your colour and the bot's difficulty.",
    online: "Play a friend with a room code and pick your colour.",
  },
  resumeGame: "Resume game",
  resumeLabel: (mode, n) => `${mode}, move ${n}`,
  orNewGame: "Or start a new game",
  chooseMode: "Choose a mode",
  minutes: (n) => `${n} min`,
  noClock: "No clock",
  random: "Random",
  yourColor: "Your colour",
  difficulty: "Difficulty",
  timePerPlayer: "Time per player",
  startGame: "Start game",
  back: "Back",
  cancelBack: "Cancel & go back",
  playOnline: "Play Online",
  shareCode: "Share this code with your friend, then wait for them to join.",
  youPlayAs: "You play as",
  drawnAtRandom: " (drawn at random)",
  creatingRoom: "Creating room...",
  connectedSetup: "Connected, setting up the game...",
  connectingRoom: "Connecting to room...",
  colorNewRoom: "Your colour in the new room",
  createRoom: "Create Room",
  orJoin: "or join a friend's room (your colour follows the room creator's choice)",
  roomCode: "Room code",
  join: "Join",
  language: "Language",
  sfx: "Sound effects",
  music: "Gamelan music",

  howTo: "How to play",
  howToRules: [
    "All chess rules apply: check, checkmate, castling, en passant, promotion.",
    "Skill names are Javanese court words: Serbu (charge), Terjang (pounce), Sinar Pusaka (heirloom ray), Lembu Sekilan (a legendary invulnerability spell), Amuk (rampage), Restu Raja (the king's blessing).",
    "Each player starts with 3 energy, gains +1 at the start of their turn, up to 10.",
    "On your turn you make one move or use one skill.",
    "Select a piece, then press the skill button in the panel. After use, that piece's skill goes on cooldown.",
    "Destroying skills only hit minor pieces (pawn, knight, bishop). A skill can never destroy a king.",
    "Invincible pieces can't be captured or targeted by skills. The immunity ends as soon as the piece moves.",
    "A skill that leaves your own king in check is not allowed.",
    "Draw by stalemate, insufficient material, the same position 3 times, 50 moves without a capture or pawn move, or agreement.",
    "Running out of time loses, unless your opponent lacks the material to checkmate (draw).",
  ],
  skillList: "Skill list",
  pieceH: "Piece",
  skillH: "Skill",
  energyH: "Energy",
  cooldownH: "Cooldown",

  skillsTitle: "Skills",
  selectPieceHint: "Select one of your pieces to see and use its skill.",
  notYourTurn: "Not your turn",
  cooldownLeft: (n) => `Cooldown: ${n} more turn${n === 1 ? "" : "s"}`,
  needEnergy: (cost, have) => `Needs ${cost} energy, you have ${have}`,
  turns: (n) => `${n} turn${n === 1 ? "" : "s"}`,
  tapTarget: "Tap a target on the board",
  cancel: "Cancel",
  useSkill: (s) => `Use ${s}`,

  sqInvincible: ", invincible",
  sqTarget: ", available",
  sqLast: ", last move",
  promotionDialog: "Pawn promotion",
  promoteTo: "Promote pawn to...",
  oppPromoting: "Your opponent is choosing a promotion...",
  energyMeter: "Energy",
  energyOf: (e, max) => `${e} of ${max} energy`,
  playerLabel: (name, active) => `${name} player${active ? ", to move" : ""}`,
  toMove: "To move",
  timeLeft: (t) => `Time left ${t}`,

  rotateTitle: "Turn your phone upright",
  rotateBody: "The board is easier to play in portrait. The game keeps running.",
  moveN: (n) => `Move ${n}`,
  menu: "Menu",
  gameMenu: "Game menu",
  resume: "Resume",
  askUndo: "Ask opponent for an undo",
  exitOnlineWarn: "The online game ends and the room closes for both of you.",
  yesLeave: "Yes, leave",
  toMainMenu: "Back to main menu",
  gameSaved: " (game saved)",
  reconnecting: "Connection to your opponent lost, reconnecting... Clocks are paused.",
  connLost: "Connection to your opponent lost.",
  backToMenuNewRoom: " Go back to the menu to create a new room.",
  you: "You",
  bot: "Bot",
  opponent: "Opponent",
  wins: (c) => `${c} wins`,
  drawn: "Draw",
  yourTurn: "Your turn",
  botThinking: "Bot is thinking",
  waitingOpp: "Waiting for opponent",
  turnOf: (c) => `${c} to move`,
  result: { checkmate: "Checkmate", timeout: "Time's up", resign: "Resigned", draw: "Draw" },
  winsDot: (c) => `${c} wins.`,
  noWinner: "No winner.",
  undo: "Undo",
  askRematch: "Ask for a rematch",
  playAgain: "Play again",
  oppProposes: (r) => `Your opponent proposes ${r}.`,
  waitingAnswer: (r) => `Waiting for your opponent to answer ${r}...`,
  accept: "Accept",
  decline: "Decline",
  check: "Check",
  resignConfirm: "Resign? Your opponent wins immediately.",
  yesResign: "Yes, resign",
  history: "History",
  offerDraw: "Offer draw",
  draw: "Draw",
  resignBtn: "Resign",
  historyPos: (i, n) => `History: position ${i} of ${n}`,
  prevPos: "Previous position",
  nextPos: "Next position",
  backToGame: "Back to game",
  gameLog: "Game Log",
  noMoves: "No moves yet.",
};

export const DICTS: Record<Lang, Dict> = { id, en };
const KEY = "skillChessLang";
let lang: Lang | null = null;
const listeners = new Set<() => void>();

const getLang = (): Lang => {
  if (lang) return lang;
  if (typeof window === "undefined") return "id";
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "id" || saved === "en") return (lang = saved);
  } catch {
    /* penyimpanan diblokir: ikuti browser */
  }
  return (lang = navigator.language.toLowerCase().startsWith("id") ? "id" : "en");
};

export const setLang = (l: Lang) => {
  lang = l;
  try {
    localStorage.setItem(KEY, l);
  } catch {
    /* penyimpanan diblokir: berlaku sampai halaman ditutup */
  }
  listeners.forEach((f) => f());
};

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
};

/** Bahasa aktif + kamusnya. HTML statis dibuat dalam bahasa Indonesia, lalu berganti setelah hidrasi. */
export const useLang = () => {
  const l = useSyncExternalStore(subscribe, getLang, () => "id" as Lang);
  useEffect(() => {
    document.documentElement.lang = l;
  }, [l]);
  return { lang: l, t: DICTS[l], setLang };
};

/** Teks catatan laga; catatan dari save lama berupa teks biasa ditampilkan apa adanya. */
export const logText = (t: Dict, m: string | LogMsg) =>
  typeof m === "string" ? m : t.log[m.k](m) + (m.i ? t.immunityLost : "");
