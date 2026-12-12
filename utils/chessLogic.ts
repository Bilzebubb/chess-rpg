// Tambahkan LastMove pada baris import ini
import { Piece, Position, PlayerColor, LastMove } from "@/types";
import { isPathClear } from "./skillValidation";

type BoardState = (Piece | null)[][];

export const checkStandardChessMove = (
  // Ubah tipe lastMove dari any menjadi LastMove | null
  board: BoardState,
  start: Position,
  end: Position,
  isAttackCheck: boolean = false,
  lastMove: LastMove | null = null,
): boolean => {
  const piece = board[start.row][start.col];
  const targetPiece = board[end.row][end.col];

  if (!piece) return false;
  if (!isAttackCheck && targetPiece && targetPiece.color === piece.color)
    return false;

  const dr = Math.abs(end.row - start.row);
  const dc = Math.abs(end.col - start.col);
  const dir = piece.color === "white" ? -1 : 1;

  switch (piece.type) {
    case "pawn":
      if (isAttackCheck) return dc === 1 && end.row === start.row + dir;
      if (dc === 0 && end.row === start.row + dir && !targetPiece) return true;
      if (
        dc === 0 &&
        !piece.hasMoved &&
        end.row === start.row + dir * 2 &&
        !targetPiece &&
        isPathClear(board, start, end)
      )
        return true;
      if (
        dc === 1 &&
        end.row === start.row + dir &&
        targetPiece &&
        targetPiece.color !== piece.color
      )
        return true;

      if (dc === 1 && dr === 1 && !targetPiece && lastMove) {
        const { piece: lastPawn, start: lastStart, end: lastEnd } = lastMove;
        if (
          lastPawn.type === "pawn" &&
          lastPawn.color !== piece.color &&
          Math.abs(lastStart.row - lastEnd.row) === 2 &&
          lastEnd.row === start.row &&
          lastEnd.col === end.col
        ) {
          return true;
        }
      }
      return false;

    case "knight":
      return (dr === 2 && dc === 1) || (dr === 1 && dc === 2);
    case "bishop":
      return dr === dc && isPathClear(board, start, end);
    case "rook":
      return (dr === 0 || dc === 0) && isPathClear(board, start, end);
    case "queen":
      return (
        (dr === dc || dr === 0 || dc === 0) && isPathClear(board, start, end)
      );
    case "king":
      if (dr <= 1 && dc <= 1) return true;
      if (!isAttackCheck && dr === 0 && dc === 2 && !piece.hasMoved) {
        if (
          isSquareUnderAttack(
            board,
            start.row,
            start.col,
            piece.color,
            lastMove,
          )
        )
          return false;
        const isKingside = end.col > start.col;
        const rookCol = isKingside ? 7 : 0;
        const rook = board[start.row][rookCol];
        if (
          rook &&
          rook.type === "rook" &&
          !rook.hasMoved &&
          rook.color === piece.color
        ) {
          if (!isPathClear(board, start, { row: start.row, col: rookCol }))
            return false;
          const step = isKingside ? 1 : -1;
          if (
            isSquareUnderAttack(
              board,
              start.row,
              start.col + step,
              piece.color,
              lastMove,
            )
          )
            return false;
          if (
            isSquareUnderAttack(
              board,
              start.row,
              start.col + 2 * step,
              piece.color,
              lastMove,
            )
          )
            return false;
          return true;
        }
      }
      return false;
    default:
      return false;
  }
};

// Ubah tipe lastMove dari any menjadi LastMove | null
export const isSquareUnderAttack = (
  board: BoardState,
  row: number,
  col: number,
  defenderColor: PlayerColor,
  lastMove: LastMove | null = null,
): boolean => {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const attacker = board[r][c];
      if (attacker && attacker.color !== defenderColor) {
        if (
          checkStandardChessMove(
            board,
            { row: r, col: c },
            { row, col },
            true,
            lastMove,
          )
        )
          return true;
      }
    }
  }
  return false;
};

// Ubah tipe lastMove dari any menjadi LastMove | null
export const isKingInCheck = (
  board: BoardState,
  color: PlayerColor,
  lastMove: LastMove | null = null,
): boolean => {
  let kingPos: Position | null = null;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.type === "king" && p.color === color) {
        kingPos = { row: r, col: c };
        break;
      }
    }
  }
  if (!kingPos) return false;
  return isSquareUnderAttack(board, kingPos.row, kingPos.col, color, lastMove);
};

// Ubah tipe lastMove dari any menjadi LastMove | null
export const getStrictValidMoves = (
  board: BoardState,
  start: Position,
  lastMove: LastMove | null = null,
): Position[] => {
  const piece = board[start.row][start.col];
  if (!piece) return [];
  const validMoves: Position[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const end = { row: r, col: c };
      if (checkStandardChessMove(board, start, end, false, lastMove)) {
        const clonedBoard = board.map((row) => [...row]);
        const isEnPassant =
          piece.type === "pawn" &&
          end.col !== start.col &&
          clonedBoard[end.row][end.col] === null;
        // Bidak kebal (Lembu Sekilan/Restu Raja) tidak bisa dimakan
        const captured = isEnPassant
          ? clonedBoard[start.row][end.col]
          : clonedBoard[end.row][end.col];
        if (captured?.buffs.some((b) => b.type === "invincible")) continue;
        if (isEnPassant) clonedBoard[start.row][end.col] = null;
        clonedBoard[end.row][end.col] = clonedBoard[start.row][start.col];
        clonedBoard[start.row][start.col] = null;
        if (!isKingInCheck(clonedBoard, piece.color, lastMove)) {
          validMoves.push(end);
        }
      }
    }
  }
  return validMoves;
};
