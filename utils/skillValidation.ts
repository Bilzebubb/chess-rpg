import { Piece, Position } from "@/types";

type BoardState = (Piece | null)[][];

// Skill penghancur hanya bisa mengenai bidak kecil, agar tidak ada skill yang menghapus benteng/ratu tanpa risiko
export const isMinorPiece = (p: Piece | null) =>
  !!p && (p.type === "pawn" || p.type === "knight" || p.type === "bishop");
const isInvincible = (p: Piece | null) =>
  !!p?.buffs.some((b) => b.type === "invincible");

export const isPathClear = (
  board: BoardState,
  start: Position,
  end: Position,
): boolean => {
  const rowStep = end.row > start.row ? 1 : end.row < start.row ? -1 : 0;
  const colStep = end.col > start.col ? 1 : end.col < start.col ? -1 : 0;

  let r = start.row + rowStep;
  let c = start.col + colStep;

  while (r !== end.row || c !== end.col) {
    if (board[r][c] !== null) return false;
    r += rowStep;
    c += colStep;
  }
  return true;
};

export const validateSkillTarget = (
  board: BoardState,
  attackerPos: Position,
  targetPos: Position,
  piece: Piece,
): boolean => {
  const targetPiece = board[targetPos.row][targetPos.col];
  const dr = Math.abs(targetPos.row - attackerPos.row);
  const dc = Math.abs(targetPos.col - attackerPos.col);

  switch (piece.type) {
    case "pawn":
      // Charge: Maju 2 kotak, tidak boleh ada bidak di tujuan atau menghalangi
      const dir = piece.color === "white" ? -1 : 1;
      return (
        targetPiece === null &&
        targetPos.col === attackerPos.col &&
        targetPos.row === attackerPos.row + dir * 2 &&
        isPathClear(board, attackerPos, targetPos)
      );

    case "knight":
      // Leap Strike: Target musuh di posisi L
      return (
        isMinorPiece(targetPiece) &&
        targetPiece!.color !== piece.color &&
        !isInvincible(targetPiece) &&
        ((dr === 2 && dc === 1) || (dr === 1 && dc === 2))
      );

    case "bishop":
      // Holy Beam: Target musuh di diagonal, harus musuh PERTAMA di jalur
      return (
        isMinorPiece(targetPiece) &&
        targetPiece!.color !== piece.color &&
        !isInvincible(targetPiece) &&
        dr === dc &&
        dr <= 3 &&
        isPathClear(board, attackerPos, targetPos)
      );

    case "king":
      // Blessing: Target teman
      return (
        targetPiece !== null &&
        targetPiece.color === piece.color &&
        targetPiece.type !== "king" &&
        !isInvincible(targetPiece)
      );

    default:
      return false;
  }
};
