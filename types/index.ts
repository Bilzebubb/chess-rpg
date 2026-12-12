import type { LogMsg } from "@/lib/i18n";

export type PieceType =
  | "pawn"
  | "knight"
  | "bishop"
  | "rook"
  | "queen"
  | "king";
export type PlayerColor = "white" | "black";
export type BuffType = "invincible"; // Untuk Lembu Sekilan dan Restu Raja
export type SkillTargetType = "instant" | "enemy" | "ally" | "empty";
export type GameStatus =
  | "playing"
  | "checkmate"
  | "stalemate"
  | "timeout"
  | "resign"
  | "draw";

export interface Buff {
  type: BuffType;
  duration: number; // Berkurang setiap turn
}

export interface Piece {
  id: string;
  type: PieceType;
  color: PlayerColor;
  hasMoved: boolean;
  cooldown: number; // 0 berarti skill siap
  buffs: Buff[];
}

export interface SkillDef {
  name: string;
  cost: number;
  cooldown: number;
  targetType: SkillTargetType; // deskripsi ada di lib/i18n.ts (skillDesc)
}

export interface Position {
  row: number;
  col: number;
}

export interface PlayerState {
  energy: number;
}

export interface LogEntry {
  id: string;
  message: string | LogMsg; // teks biasa hanya dari save lama
  turn: number;
}

export type BoardState = (Piece | null)[][];

export interface LastMove {
  piece: Piece;
  start: Position;
  end: Position;
}

export interface PromotionState {
  row: number;
  col: number;
  color: PlayerColor;
}
