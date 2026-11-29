import { Piece, Position, PlayerColor, PromotionState } from "@/types";
import { PieceIcon } from "./PieceIcon";
import { PIECE_NAME_ID } from "@/utils/actions";

interface ChessBoardProps {
  board: (Piece | null)[][];
  selectedPos: Position | null;
  validMoves: Position[];
  skillTargets: Position[];
  isCheck: boolean;
  turn: PlayerColor;
  promotionState: PromotionState | null;
  canPromote: boolean; // false saat lawan online yang memilih promosi
  flipped: boolean; // true: Hitam di bawah (pemain online yang memegang Hitam)
  onSquareClick: (row: number, col: number) => void;
  onSelectPromotion: (type: "queen" | "rook" | "knight" | "bishop") => void;
}

const FILES = "abcdefgh";
export const ChessBoard = ({
  board,
  selectedPos,
  validMoves,
  skillTargets,
  isCheck,
  turn,
  promotionState,
  canPromote,
  flipped,
  onSquareClick,
  onSelectPromotion,
}: ChessBoardProps) => {
  const has = (list: Position[], r: number, c: number) => list.some((m) => m.row === r && m.col === c);
  // Indeks baris/kolom papan dalam urutan tampil; data papan sendiri tidak pernah dibalik
  const order = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="w-full max-w-[min(100%,44rem)] bg-teak frame-carved p-2 sm:p-3">
      <div className="grid grid-cols-[1rem_1fr] grid-rows-[1fr_1rem] gap-1">
        {/* Koordinat 8–1 di sisi kiri bingkai */}
        <div className="grid grid-rows-8 text-[0.7rem] font-bold text-prada" aria-hidden>
          {order.map((r) => 8 - r).map((n) => (
            <span key={n} className="flex items-center justify-center">{n}</span>
          ))}
        </div>

        <div className="relative grid grid-cols-8 grid-rows-8 aspect-square border-2 border-bronze">
          {order.map((r) =>
            order.map((c) => {
              const piece = board[r][c];
              const isDark = (r + c) % 2 === 1;
              const isSelected = selectedPos?.row === r && selectedPos?.col === c;
              const invincible = piece?.buffs.some((b) => b.type === "invincible");
              const isMove = has(validMoves, r, c);
              const isSkillTarget = has(skillTargets, r, c);
              const kingInDanger = isCheck && piece?.type === "king" && piece.color === turn;

              return (
                <button
                  type="button"
                  key={`${r}-${c}`}
                  onClick={() => onSquareClick(r, c)}
                  aria-label={`${FILES[c]}${8 - r}${piece ? `, ${PIECE_NAME_ID[piece.type].toLowerCase()} ${piece.color === "white" ? "putih" : "hitam"}` : ""}${invincible ? ", kebal" : ""}${isMove || isSkillTarget ? ", bisa dituju" : ""}`}
                  aria-pressed={isSelected}
                  className={`relative flex items-center justify-center aspect-square cursor-pointer focus-visible:z-30 focus-visible:outline-offset-[-3px]
                    ${kingInDanger ? "bg-danger" : isDark ? "bg-sq-dark" : "bg-sq-light"}
                    ${isSelected ? "shadow-[inset_0_0_0_4px_var(--color-prada-pale)]" : "hover:brightness-110"}`}
                >
                  {/* Kebal: bingkai emas ganda */}
                  {invincible && (
                    <span aria-hidden className="absolute inset-1 border-2 border-prada-pale outline-2 outline-offset-2 outline-prada" />
                  )}

                  {piece && (
                    <span key={piece.id + piece.type} className="piece-land relative z-10 size-full flex items-center justify-center">
                      <PieceIcon type={piece.type} color={piece.color} className="size-[86%] drop-shadow-[0_2px_1.5px_rgb(26_15_10/0.45)]" />
                    </span>
                  )}

                  {/* Cooldown: takik perunggu berisi sisa turn */}
                  {piece && piece.cooldown > 0 && (
                    <span
                      aria-hidden
                      className="absolute top-0 right-0 z-20 min-w-[1.1rem] px-0.5 bg-teak text-prada-pale text-[0.7rem] font-bold tabular-nums leading-[1.1rem] text-center border-b-2 border-l-2 border-bronze"
                    >
                      {piece.cooldown}
                    </span>
                  )}

                  {isMove && !piece && <span aria-hidden className="absolute z-20 size-[28%] rounded-full bg-prada shadow-[0_1px_2px_rgb(26_15_10/0.5)]" />}
                  {isMove && piece && (
                    <span aria-hidden className="absolute inset-[5%] z-20 rounded-full border-[5px] border-prada" />
                  )}
                  {isSkillTarget && (
                    <span aria-hidden className="absolute inset-[18%] z-20 rounded-full border-[3px] border-dashed border-rancak-2 bg-prada-pale/25" />
                  )}
                </button>
              );
            }),
          )}

          {promotionState && (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-pendopo/80">
              <div role="dialog" aria-label="Promosi pion" className="bg-teak-2 frame-carved p-4 sm:p-6 text-center">
                <h3 className="font-display text-2xl text-ivory mb-4">
                  {canPromote ? "Pion naik pangkat menjadi..." : "Lawan sedang memilih promosi..."}
                </h3>
                {canPromote && (
                  <div className="flex gap-2 sm:gap-3">
                    {(["queen", "rook", "bishop", "knight"] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => onSelectPromotion(type)}
                        className="flex flex-col items-center gap-1 w-16 sm:w-20 py-2 bg-sq-light hover:bg-prada-pale border-2 border-bronze"
                      >
                        <PieceIcon type={type} color={promotionState.color} className="size-12" />
                        <span className="text-xs font-bold text-teak">{PIECE_NAME_ID[type]}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <span aria-hidden />
        {/* Koordinat a–h di bawah bingkai */}
        <div className="grid grid-cols-8 text-[0.7rem] font-bold text-prada" aria-hidden>
          {order.map((c) => FILES[c]).map((f) => (
            <span key={f} className="flex items-center justify-center">{f}</span>
          ))}
        </div>
      </div>
    </div>
  );
};
