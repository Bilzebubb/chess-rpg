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
    name: "Serbu",
    cost: 2,
    cooldown: 3,
    targetType: "empty",
  },
  knight: {
    name: "Terjang",
    cost: 4,
    cooldown: 5,
    targetType: "enemy",
  },
  bishop: {
    name: "Sinar Pusaka",
    cost: 4,
    cooldown: 5,
    targetType: "enemy",
  },
  rook: {
    name: "Lembu Sekilan",
    cost: 4,
    cooldown: 5,
    targetType: "instant",
  },
  queen: {
    name: "Amuk",
    cost: 7,
    cooldown: 8,
    targetType: "instant",
  },
  king: {
    name: "Restu Raja",
    cost: 3,
    cooldown: 5,
    targetType: "ally",
  },
};
