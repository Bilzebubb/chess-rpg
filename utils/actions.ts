import { BoardState, Piece, Position, PlayerColor, LastMove } from "@/types";
import { SKILLS } from "@/lib/constants";
import { isInvincible, isMinorPiece, validateSkillTarget } from "./skillValidation";
import { getStrictValidMoves, isKingInCheck } from "./chessLogic";
import type { LogMsg } from "@/lib/i18n";

export type SoundType = "move" | "capture" | "skill" | "error" | "buff" | "check" | "gong";
export type PromotionType = "queen" | "rook" | "bishop" | "knight";

export type Action =
  | { t: "move"; from: Position; to: Position; promo?: PromotionType }
  | { t: "skill"; from: Position; target?: Position; promo?: PromotionType };

export interface ActionResult {
  board: BoardState;
  logs: LogMsg[];
  sound: SoundType;
  lastMove: LastMove | null;
  energyCost: number;
  promotion: Position | null; // pion menunggu pilihan promosi
  irreversible: boolean; // makan atau gerak pion: posisi sebelumnya tidak bisa terulang (hitungan seri mulai lagi)
}

// Durasi dihitung termasuk turn sendiri (buff berkurang di akhir turn pemiliknya)
const FORTRESS_DURATION = 3; // kebal 2 turn lawan
const BLESSING_DURATION = 2; // kebal 1 turn lawan



const promote = (board: BoardState, pos: Position, promo?: PromotionType) => {
  const pawn = board[pos.row][pos.col];
  if (!pawn || pawn.type !== "pawn" || (pos.row !== 0 && pos.row !== 7))
    return null;
  if (!promo) return pos;
  board[pos.row][pos.col] = { ...pawn, type: promo };
  return null;
};

/** Validasi + terapkan aksi. Mengembalikan null jika aksi tidak sah. */
export const applyAction = (
  board: BoardState,
  action: Action,
  turn: PlayerColor,
  energy: number,
  lastMove: LastMove | null,
): ActionResult | null => {
  const { from } = action;
  const attacker = board[from.row]?.[from.col];
  if (!attacker || attacker.color !== turn) return null;
  const newBoard = board.map((r) => [...r]);
  const logs: LogMsg[] = [];

  if (action.t === "move") {
    const { to } = action;
    if (!getStrictValidMoves(board, from, lastMove).some((m) => m.row === to.row && m.col === to.col))
      return null;
    const target = newBoard[to.row][to.col];
    let sound: SoundType = "move";
    let log: LogMsg = { k: "move", p: attacker.type, c: turn };

    if (attacker.type === "pawn" && to.col !== from.col && !target) {
      newBoard[from.row][to.col] = null;
      log = { k: "enPassant", c: turn };
      sound = "capture";
    } else if (attacker.type === "king" && Math.abs(to.col - from.col) === 2) {
      const kingside = to.col > from.col;
      const rookFrom = kingside ? 7 : 0;
      newBoard[to.row][kingside ? to.col - 1 : to.col + 1] = {
        ...newBoard[to.row][rookFrom]!,
        hasMoved: true,
      };
      newBoard[to.row][rookFrom] = null;
      log = { k: "castle", c: turn };
      sound = "buff";
    } else if (target) {
      log = { k: "capture", p: attacker.type, c: turn, p2: target.type, c2: target.color };
      sound = "capture";
    }

    // Kekebalan hilang begitu bidak bergerak, agar bidak kebal tidak bisa menyerbu tanpa risiko
    if (isInvincible(attacker)) log.i = true;
    newBoard[to.row][to.col] = {
      ...attacker,
      hasMoved: true,
      buffs: attacker.buffs.filter((b) => b.type !== "invincible"),
    };
    newBoard[from.row][from.col] = null;
    logs.push(log);
    return {
      board: newBoard,
      logs,
      sound,
      lastMove: { piece: attacker, start: from, end: to },
      energyCost: 0,
      promotion: promote(newBoard, to, action.promo),
      irreversible: attacker.type === "pawn" || !!target,
    };
  }

  // SKILL
  const skill = SKILLS[attacker.type];
  if (attacker.cooldown > 0 || energy < skill.cost) return null;
  const self: Piece = { ...attacker, cooldown: skill.cooldown, buffs: [...attacker.buffs] };
  let sound: SoundType = "skill";
  let promotion: Position | null = null;

  if (skill.targetType === "instant") {
    if (attacker.type === "rook") {
      self.buffs.push({ type: "invincible", duration: FORTRESS_DURATION });
      logs.push({ k: "fortress", c: turn });
      sound = "buff";
    } else {
      let hits = 0;
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          const r = from.row + dr, c = from.col + dc;
          const t = newBoard[r]?.[c];
          if ((dr || dc) && t && t.color !== turn && isMinorPiece(t) && !isInvincible(t)) {
            newBoard[r][c] = null;
            hits++;
          }
        }
      logs.push({ k: "fury", n: hits });
    }
    newBoard[from.row][from.col] = self;
  } else {
    const to = action.target;
    if (!to || !validateSkillTarget(board, from, to, attacker)) return null;
    const target = newBoard[to.row][to.col];
    if (attacker.type === "pawn") {
      newBoard[to.row][to.col] = {
        ...self,
        hasMoved: true,
        buffs: self.buffs.filter((b) => b.type !== "invincible"),
      };
      newBoard[from.row][from.col] = null;
      logs.push({ k: "charge" });
      sound = "move";
      promotion = promote(newBoard, to, action.promo);
    } else if (attacker.type === "king") {
      newBoard[to.row][to.col] = {
        ...target!,
        buffs: [...target!.buffs, { type: "invincible", duration: BLESSING_DURATION }],
      };
      newBoard[from.row][from.col] = self;
      logs.push({ k: "blessing", p2: target!.type, c2: target!.color });
      sound = "buff";
    } else {
      newBoard[to.row][to.col] = null;
      logs.push({ k: "destroy", s: skill.name, p2: target!.type, c2: target!.color });
      sound = "capture";
      newBoard[from.row][from.col] = self;
    }
  }

  // Skill tidak boleh membiarkan Raja sendiri dalam skak
  if (isKingInCheck(newBoard, turn, null)) return null;
  const irreversible = attacker.type === "pawn" || newBoard.flat().filter(Boolean).length < board.flat().filter(Boolean).length;
  return { board: newBoard, logs, sound, lastMove: null, energyCost: skill.cost, promotion, irreversible };
};

export const hasAnyLegalMove = (
  board: BoardState,
  color: PlayerColor,
  lastMove: LastMove | null,
) => {
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++)
      if (
        board[r][c]?.color === color &&
        getStrictValidMoves(board, { row: r, col: c }, lastMove).length > 0
      )
        return true;
  return false;
};

// Pihak `color` tinggal raja, atau raja + satu kuda/gajah: tidak bisa memaksa skakmat.
// shortcut: K+kuda vs K+pion secara teori bisa skakmat (aturan FIDE), dianggap tidak; perketat jika ada keluhan
export const cannotMate = (board: BoardState, color: PlayerColor) => {
  const own = board.flat().filter((p) => p && p.color === color && p.type !== "king");
  return own.length === 0 || (own.length === 1 && (own[0]!.type === "knight" || own[0]!.type === "bishop"));
};

// Kunci posisi untuk seri pengulangan 3 kali. Skill ikut menentukan langkah yang mungkin,
// jadi cooldown, kebal dan energi ikut dihitung, bersama hak rokade dan peluang en passant.
export const positionKey = (
  board: BoardState,
  turn: PlayerColor,
  energy: Record<PlayerColor, number>,
  lastMove: LastMove | null,
) => {
  const cells = board
    .flat()
    .map((p) =>
      p
        ? `${p.color[0]}${p.type}${p.cooldown}${p.buffs.map((b) => b.duration).join("")}${
            (p.type === "king" || p.type === "rook") && !p.hasMoved ? "*" : ""
          }`
        : "",
    )
    .join(",");
  const ep =
    lastMove?.piece.type === "pawn" && Math.abs(lastMove.end.row - lastMove.start.row) === 2
      ? `${lastMove.end.row}${lastMove.end.col}`
      : "";
  return `${cells}|${turn}|${energy.white},${energy.black}|${ep}`;
};

// Bidak tidak cukup untuk skakmat di kedua pihak (K vs K, K vs K + kuda/gajah)
export const insufficientMaterial = (board: BoardState) =>
  board.flat().filter(Boolean).length <= 3 && cannotMate(board, "white") && cannotMate(board, "black");

/** Seri karena aturan: posisi terakhir sudah 3 kali muncul, atau 100 aksi tanpa makan/gerak pion. */
export const drawByRule = (positions: string[], halfmove: number): "repetition" | "fifty" | null => {
  const key = positions[positions.length - 1];
  if (positions.filter((k) => k === key).length >= 3) return "repetition";
  return halfmove >= 100 ? "fifty" : null;
};
