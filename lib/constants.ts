import { PieceType, SkillDef, PlayerColor } from "@/types";

export const MAX_ENERGY = 10;

export const generateInitialBoard = () => {
  const boardLayout = [
    ["rook", "knight", "bishop", "queen", "king", "bishop", "knight", "rook"],
    ["pawn", "pawn", "pawn", "pawn", "pawn", "pawn", "pawn", "pawn"],
    Array(8).fill(null),
    Array(8).fill(null),
    Array(8).fill(null),
    Array(8).fill(null),
    ["pawn", "pawn", "pawn", "pawn", "pawn", "pawn", "pawn", "pawn"],
    ["rook", "knight", "bishop", "queen", "king", "bishop", "knight", "rook"],
  ];

  return boardLayout.map((row, rowIndex) =>
    row.map((type, colIndex) => {
      if (type) {
        const color = rowIndex < 2 ? "black" : "white";
        return {
          id: `${color}-${type}-${rowIndex}-${colIndex}-${Math.random().toString(36).substring(2, 9)}`, // ID lebih aman pakai string acak
          type: type as PieceType,
          color: color as PlayerColor,
          hasMoved: false,
          cooldown: 0,
          buffs: [],
        };
      }
      return null;
    }),
  );
};

// Ekspor fungsinya, bukan variabel statisnya
export const getInitialBoard = () => generateInitialBoard();

export const SKILLS: Record<PieceType, SkillDef> = {
  pawn: {
    name: "Charge",
    cost: 2,
    cooldown: 3,
    targetType: "empty",
    description: "Maju 2 kotak ke depan secara instan.",
  },
  knight: {
    name: "Leap Strike",
    cost: 4,
    cooldown: 5,
    targetType: "enemy",
    description: "Menghilangkan 1 musuh di pola L tanpa berpindah.",
  },
  bishop: {
    name: "Holy Beam",
    cost: 5,
    cooldown: 5,
    targetType: "enemy",
    description: "Menembak diagonal. Menghancurkan musuh pertama di jalur.",
  },
  rook: {
    name: "Fortress",
    cost: 5,
    cooldown: 6,
    targetType: "instant",
    description: "Kebal dari serangan selama 2 turn.",
  },
  queen: {
    name: "Royal Fury",
    cost: 8,
    cooldown: 8,
    targetType: "instant",
    description: "Menghancurkan semua musuh di radius 1 kotak.",
  },
  king: {
    name: "Blessing",
    cost: 4,
    cooldown: 6,
    targetType: "ally",
    description: "Memberikan kekebalan pada 1 bidak teman selama 1 turn.",
  },
};

export const PIECE_UNICODE: Record<PlayerColor, Record<PieceType, string>> = {
  white: {
    king: "♔",
    queen: "♕",
    rook: "♖",
    bishop: "♗",
    knight: "♘",
    pawn: "♙",
  },
  black: {
    king: "♚",
    queen: "♛",
    rook: "♜",
    bishop: "♝",
    knight: "♞",
    pawn: "♟",
  },
};
