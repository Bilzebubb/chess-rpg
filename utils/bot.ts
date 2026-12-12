import { PlayerColor, LastMove, PieceType, Position } from "@/types";
import { SKILLS, MAX_ENERGY } from "@/lib/constants";
import { Action, BoardState, applyAction, hasAnyLegalMove, isInvincible } from "./actions";
import { getStrictValidMoves, checkStandardChessMove, isKingInCheck, isSquareUnderAttack } from "./chessLogic";

const VALUE: Record<PieceType, number> = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9, king: 0 };

const material = (board: BoardState, color: PlayerColor) => {
  let score = 0;
  for (const row of board)
    for (const p of row) if (p) score += p.color === color ? VALUE[p.type] : -VALUE[p.type];
  return score;
};

// Kerugian terbesar jika lawan memakan salah satu bidak `color` di langkah berikutnya (pseudo-legal: cukup untuk bot sederhana)
const worstHanging = (board: BoardState, color: PlayerColor) => {
  const enemy: PlayerColor = color === "white" ? "black" : "white";
  let worst = 0;
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const victim = board[r][c];
      if (!victim || victim.color !== color || victim.type === "king" || isInvincible(victim)) continue;
      const defended = isSquareUnderAttack(board, r, c, enemy);
      for (let ar = 0; ar < 8; ar++)
        for (let ac = 0; ac < 8; ac++) {
          const a = board[ar][ac];
          if (a?.color !== enemy || !checkStandardChessMove(board, { row: ar, col: ac }, { row: r, col: c })) continue;
          const loss = defended ? VALUE[victim.type] - VALUE[a.type] : VALUE[victim.type];
          worst = Math.max(worst, loss);
        }
    }
  return worst;
};

export type BotLevel = "easy" | "normal" | "hard";
export const BOT_LEVEL_LABEL: Record<BotLevel, string> = { easy: "Mudah", normal: "Normal", hard: "Sulit" };

const legalActions = (board: BoardState, color: PlayerColor, energy: number, lastMove: LastMove | null) => {
  const actions: Action[] = [];
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p?.color !== color) continue;
      const from: Position = { row: r, col: c };
      for (const to of getStrictValidMoves(board, from, lastMove)) actions.push({ t: "move", from, to, promo: "queen" });
      if (p.cooldown === 0 && energy >= SKILLS[p.type].cost) {
        if (SKILLS[p.type].targetType === "instant") actions.push({ t: "skill", from });
        else
          for (let tr = 0; tr < 8; tr++)
            for (let tc = 0; tc < 8; tc++) actions.push({ t: "skill", from, target: { row: tr, col: tc }, promo: "queen" });
      }
    }
  return actions;
};

// Sulit: anggap lawan membalas dengan aksi terbaiknya (langkah atau skill), lalu hitung peluang kita memakan balik
const afterBestReply = (board: BoardState, color: PlayerColor, enemyEnergy: number, lastMove: LastMove | null) => {
  const enemy: PlayerColor = color === "white" ? "black" : "white";
  let worst = Infinity;
  for (const a of legalActions(board, enemy, enemyEnergy, lastMove)) {
    const res = applyAction(board, a, enemy, enemyEnergy, lastMove);
    if (!res) continue;
    let s = material(res.board, color) + worstHanging(res.board, enemy) * 0.8;
    if (isKingInCheck(res.board, color, res.lastMove) && !hasAnyLegalMove(res.board, color, res.lastMove)) s -= 1000;
    worst = Math.min(worst, s);
  }
  return worst === Infinity ? material(board, color) : worst;
};

export const chooseBotAction = (
  board: BoardState,
  color: PlayerColor,
  energy: number,
  lastMove: LastMove | null,
  level: BotLevel = "normal",
  enemyEnergy = 0,
): Action | null => {
  const enemy: PlayerColor = color === "white" ? "black" : "white";
  const nextEnemyEnergy = Math.min(MAX_ENERGY, enemyEnergy + 1);

  let best: Action | null = null;
  let bestScore = -Infinity;
  for (const action of legalActions(board, color, energy, lastMove)) {
    const res = applyAction(board, action, color, energy, lastMove);
    if (!res) continue;
    let score =
      level === "hard"
        ? afterBestReply(res.board, color, nextEnemyEnergy, res.lastMove)
        : material(res.board, color) - (level === "easy" ? 0 : worstHanging(res.board, color));
    if (res.energyCost) score -= res.energyCost * 0.25; // energi itu sumber daya
    if (action.t === "skill" && board[action.from.row][action.from.col]?.type === "rook") {
      // Fortress hanya berguna jika benteng sedang terancam
      score += worstHanging(board, color) >= 5 ? 2 : -1;
    }
    if (isKingInCheck(res.board, enemy, res.lastMove)) {
      score += 0.5;
      if (!hasAnyLegalMove(res.board, enemy, res.lastMove)) score += 1000;
    }
    score += Math.random() * (level === "easy" ? 2.5 : 0.3); // variasi; Mudah sengaja sering salah langkah
    if (score > bestScore) {
      bestScore = score;
      best = action;
    }
  }
  return best;
};
