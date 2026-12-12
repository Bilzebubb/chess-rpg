// Self-check aturan inti. Jalankan: npx tsx scripts/selfcheck.ts
import assert from "node:assert/strict";
import { BoardState, Piece, PieceType, PlayerColor } from "@/types";
import { applyAction, cannotMate, drawByRule, insufficientMaterial, positionKey } from "@/utils/actions";
import { getStrictValidMoves } from "@/utils/chessLogic";
import { chooseBotAction } from "@/utils/bot";
import { getInitialBoard } from "@/lib/constants";
import { DICTS, logText, type LogKey } from "@/lib/i18n";

const empty = (): BoardState => Array.from({ length: 8 }, () => Array(8).fill(null));
const pc = (type: PieceType, color: PlayerColor, extra: Partial<Piece> = {}): Piece => ({
  id: Math.random().toString(),
  type,
  color,
  hasMoved: true,
  cooldown: 0,
  buffs: [],
  ...extra,
});

// 1. Terjang tidak boleh menghancurkan Raja
{
  const b = empty();
  b[7][4] = pc("king", "white");
  b[4][4] = pc("knight", "white");
  b[2][5] = pc("king", "black");
  assert.equal(applyAction(b, { t: "skill", from: { row: 4, col: 4 }, target: { row: 2, col: 5 } }, "white", 10, null), null);
}

// 2. Bidak kebal tidak bisa dimakan gerakan biasa
{
  const b = empty();
  b[7][0] = pc("king", "white");
  b[0][7] = pc("king", "black");
  b[4][4] = pc("rook", "white");
  b[4][7] = pc("knight", "black", { buffs: [{ type: "invincible", duration: 1 }] });
  assert.ok(!getStrictValidMoves(b, { row: 4, col: 4 }).some((m) => m.row === 4 && m.col === 7));
}

// 3. Skill yang membiarkan Raja sendiri skak ditolak (pion terpaku diagonal di-Serbu)
{
  const b2 = empty();
  b2[7][4] = pc("king", "white");
  b2[6][5] = pc("pawn", "white");
  b2[4][7] = pc("bishop", "black");
  b2[0][0] = pc("king", "black");
  assert.equal(applyAction(b2, { t: "skill", from: { row: 6, col: 5 }, target: { row: 4, col: 5 } }, "white", 10, null), null);
}

// 4. Bot memilih aksi sah dari posisi awal
{
  const b = getInitialBoard() as BoardState;
  const a = chooseBotAction(b, "black", 3, null);
  assert.ok(a);
  assert.ok(applyAction(b, a, "black", 3, null));
}

// 5. Bot memakan ratu yang tidak dijaga
{
  const b = empty();
  b[0][4] = pc("king", "black");
  b[7][4] = pc("king", "white");
  b[3][3] = pc("rook", "black");
  b[3][6] = pc("queen", "white");
  const a = chooseBotAction(b, "black", 0, null);
  assert.deepEqual(a && a.t === "move" && a.to, { row: 3, col: 6 });
}

// 6. Skill penghancur tidak bisa mengenai Ratu, dan Sinar Pusaka maks 3 kotak
{
  const b = empty();
  b[7][1] = pc("king", "white");
  b[0][7] = pc("king", "black");
  b[4][4] = pc("knight", "white");
  b[2][5] = pc("queen", "black");
  b[2][3] = pc("bishop", "black");
  assert.equal(applyAction(b, { t: "skill", from: { row: 4, col: 4 }, target: { row: 2, col: 5 } }, "white", 10, null), null);
  assert.ok(applyAction(b, { t: "skill", from: { row: 4, col: 4 }, target: { row: 2, col: 3 } }, "white", 10, null));

  const near = empty();
  near[7][0] = pc("king", "white");
  near[0][0] = pc("king", "black");
  near[7][2] = pc("bishop", "white");
  near[4][5] = pc("pawn", "black"); // 3 kotak
  assert.ok(applyAction(near, { t: "skill", from: { row: 7, col: 2 }, target: { row: 4, col: 5 } }, "white", 10, null));
  const far = empty();
  far[7][0] = pc("king", "white");
  far[0][0] = pc("king", "black");
  far[7][2] = pc("bishop", "white");
  far[3][6] = pc("pawn", "black"); // 4 kotak
  assert.equal(applyAction(far, { t: "skill", from: { row: 7, col: 2 }, target: { row: 3, col: 6 } }, "white", 10, null), null);
}

// 7. Kekebalan hilang saat bidak bergerak
{
  const b = empty();
  b[7][0] = pc("king", "white");
  b[0][7] = pc("king", "black");
  b[4][4] = pc("rook", "white", { buffs: [{ type: "invincible", duration: 3 }] });
  const res = applyAction(b, { t: "move", from: { row: 4, col: 4 }, to: { row: 4, col: 0 } }, "white", 0, null);
  assert.equal(res!.board[4][0]!.buffs.length, 0);
}

// 8. Kunci posisi: sama untuk posisi yang sama, beda jika energi atau giliran beda
{
  const b = getInitialBoard() as BoardState;
  const e = { white: 3, black: 3 };
  assert.equal(positionKey(b, "white", e, null), positionKey(getInitialBoard() as BoardState, "white", { ...e }, null));
  assert.notEqual(positionKey(b, "white", e, null), positionKey(b, "black", e, null));
  assert.notEqual(positionKey(b, "white", e, null), positionKey(b, "white", { white: 4, black: 3 }, null));
}

// 9. Tidak bisa skakmat: raja sendiri atau raja + satu bidak ringan
{
  const b = empty();
  b[7][0] = pc("king", "white");
  b[0][7] = pc("king", "black");
  b[5][5] = pc("knight", "black");
  assert.ok(cannotMate(b, "white"));
  assert.ok(cannotMate(b, "black"));
  b[5][6] = pc("pawn", "black");
  assert.ok(!cannotMate(b, "black"));
}

// 10. Bot Sulit memakan ratu yang tidak dijaga dan berpikir cukup cepat dari posisi awal
{
  const b = empty();
  b[0][4] = pc("king", "black");
  b[7][4] = pc("king", "white");
  b[3][3] = pc("rook", "black");
  b[3][6] = pc("queen", "white");
  const a = chooseBotAction(b, "black", 0, null, "hard", 0);
  assert.deepEqual(a && a.t === "move" && a.to, { row: 3, col: 6 });
  const t = Date.now();
  assert.ok(chooseBotAction(getInitialBoard() as BoardState, "black", 10, null, "hard", 10));
  console.log(`bot Sulit dari posisi awal: ${Date.now() - t} ms`);
}

// 12. Seri karena aturan: pengulangan 3 kali dan 50 langkah
assert.equal(drawByRule(["a", "b", "a", "b", "a"], 4), "repetition");
assert.equal(drawByRule(["a", "b", "a", "b"], 3), null);
assert.equal(drawByRule(["a"], 100), "fifty");
assert.equal(drawByRule(["a"], 99), null);

// 13. Hitungan seri mulai lagi hanya saat makan (termasuk lewat skill) atau gerak pion
{
  const b = empty();
  b[7][0] = pc("king", "white");
  b[0][7] = pc("king", "black");
  b[4][4] = pc("knight", "white");
  b[6][1] = pc("pawn", "white");
  b[2][5] = pc("pawn", "black");
  assert.equal(applyAction(b, { t: "move", from: { row: 4, col: 4 }, to: { row: 5, col: 6 } }, "white", 0, null)!.irreversible, false);
  assert.equal(applyAction(b, { t: "move", from: { row: 6, col: 1 }, to: { row: 5, col: 1 } }, "white", 0, null)!.irreversible, true);
  assert.equal(applyAction(b, { t: "move", from: { row: 4, col: 4 }, to: { row: 2, col: 5 } }, "white", 0, null)!.irreversible, true);
  assert.equal(applyAction(b, { t: "skill", from: { row: 4, col: 4 }, target: { row: 2, col: 5 } }, "white", 10, null)!.irreversible, true);
}

// 14. Bidak tidak cukup: K vs K + kuda seri, K vs K + benteng tidak
{
  const b = empty();
  b[7][0] = pc("king", "white");
  b[0][7] = pc("king", "black");
  b[3][3] = pc("knight", "black");
  assert.ok(insufficientMaterial(b));
  b[3][3] = pc("rook", "black");
  assert.ok(!insufficientMaterial(b));
}

// 11. Semua catatan laga punya teks di kedua bahasa
for (const d of Object.values(DICTS))
  for (const k of Object.keys(d.log) as LogKey[]) {
    const text = logText(d, { k, c: "white", p: "knight", c2: "black", p2: "pawn", n: 2, s: "Sinar Pusaka", r: "draw", i: true });
    assert.ok(!text.includes("undefined"), text);
  }
assert.deepEqual(Object.keys(DICTS.id.log).sort(), Object.keys(DICTS.en.log).sort());

console.log("selfcheck OK");
