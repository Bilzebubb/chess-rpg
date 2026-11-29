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
    description: "Menghancurkan 1 bidak kecil musuh (pion, kuda, gajah) di pola L tanpa berpindah.",
  },
  bishop: {
    name: "Holy Beam",
    cost: 4,
    cooldown: 5,
    targetType: "enemy",
    description: "Menembak diagonal maks. 3 kotak. Menghancurkan bidak kecil musuh pertama di jalur.",
  },
  rook: {
    name: "Fortress",
    cost: 4,
    cooldown: 5,
    targetType: "instant",
    description: "Kebal selama 2 giliran lawan. Kekebalan hilang jika benteng bergerak.",
  },
  queen: {
    name: "Royal Fury",
    cost: 7,
    cooldown: 8,
    targetType: "instant",
    description: "Menghancurkan semua bidak kecil musuh di sekeliling ratu (radius 1 kotak).",
  },
  king: {
    name: "Blessing",
    cost: 3,
    cooldown: 5,
    targetType: "ally",
    description: "1 bidak teman (bukan raja) kebal selama 1 giliran lawan. Hilang jika bidak itu bergerak.",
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
