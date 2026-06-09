import { Piece, Position } from "@/types";

type BoardState = (Piece | null)[][];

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
        targetPiece !== null &&
        targetPiece.color !== piece.color &&
        ((dr === 2 && dc === 1) || (dr === 1 && dc === 2))
      );

    case "bishop":
      // Holy Beam: Target musuh di diagonal, harus musuh PERTAMA di jalur
      return (
        targetPiece !== null &&
        targetPiece.color !== piece.color &&
        dr === dc &&
        isPathClear(board, attackerPos, targetPos)
      );

    case "king":
      // Blessing: Target teman
      return targetPiece !== null && targetPiece.color === piece.color;

    default:
      return false;
  }
};
