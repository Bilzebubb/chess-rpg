import { Piece, Position, PlayerColor, PromotionState } from "@/types";
import { PIECE_UNICODE } from "@/lib/constants";

interface ChessBoardProps {
  board: (Piece | null)[][];
  selectedPos: Position | null;
  validMoves: Position[];
  isCheck: boolean;
  turn: PlayerColor;
  promotionState: PromotionState | null; // Prop Baru
  onSquareClick: (row: number, col: number) => void;
  onSelectPromotion: (type: "queen" | "rook" | "knight" | "bishop") => void; // Fungsi Baru
}

export const ChessBoard = ({
  board,
  selectedPos,
  validMoves,
  isCheck,
  turn,
  promotionState,
  onSquareClick,
  onSelectPromotion,
}: ChessBoardProps) => {
  return (
    <div className="grid grid-cols-8 grid-rows-8 border-4 border-slate-700/50 rounded-xl overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.5)] backdrop-blur-sm relative">
      {isCheck && (
        <div className="absolute inset-0 border-4 border-red-500/50 pointer-events-none z-30 animate-pulse" />
      )}

      {/* MENU MODAL PROMOSI PION */}
      {promotionState && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-900/80 backdrop-blur-md">
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-600 text-center shadow-2xl">
            <h3 className="text-white font-bold mb-4">Pilih Promosi Pion</h3>
            <div className="flex gap-4">
              {(["queen", "knight", "rook", "bishop"] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => onSelectPromotion(type)}
                  className="w-16 h-16 bg-slate-700 hover:bg-blue-600 rounded-xl text-4xl flex items-center justify-center transition-colors shadow-lg hover:-translate-y-1"
                >
                  <span
                    className={
                      promotionState.color === "white"
                        ? "text-white"
                        : "text-zinc-900 drop-shadow-[0_2px_2px_rgba(255,255,255,0.4)]"
                    }
                  >
                    {PIECE_UNICODE[promotionState.color][type]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ... [Render kotak papan catur persis sama seperti sebelumnya] ... */}
      {board.map((row, rowIndex) =>
        row.map((piece, colIndex) => {
          const isDarkSquare = (rowIndex + colIndex) % 2 === 1;
          const isSelected =
            selectedPos?.row === rowIndex && selectedPos?.col === colIndex;
          const hasInvincibleBuff = piece?.buffs.some(
            (b) => b.type === "invincible",
          );
          const isTargetMove = validMoves.some(
            (m) => m.row === rowIndex && m.col === colIndex,
          );
          const isKingInDanger =
            isCheck && piece?.type === "king" && piece.color === turn;

          return (
            <div
              key={`${rowIndex}-${colIndex}`}
              onClick={() => onSquareClick(rowIndex, colIndex)}
              className={`
                w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 flex items-center justify-center relative cursor-pointer
                transition-all duration-200 
                ${isDarkSquare ? "bg-zinc-800" : "bg-slate-200"}
                ${isSelected ? "ring-4 ring-blue-500 ring-inset bg-blue-500/30" : "hover:brightness-110"}
                ${hasInvincibleBuff ? "ring-4 ring-yellow-400 ring-inset shadow-[0_0_15px_rgba(250,204,21,0.6)] z-10" : ""}
                ${isKingInDanger ? "bg-red-500/50 shadow-[inset_0_0_20px_rgba(239,68,68,0.8)]" : ""}
              `}
            >
              {isTargetMove && (
                <div
                  className={`absolute z-20 rounded-full ${piece ? "w-full h-full border-4 border-rose-500/50" : "w-4 h-4 bg-emerald-400/60"}`}
                />
              )}
              {piece && (
                <div className="relative w-full h-full flex items-center justify-center animate-in fade-in zoom-in duration-300 z-10">
                  <span
                    className={`text-4xl sm:text-5xl md:text-6xl select-none ${piece.color === "white" ? "text-white drop-shadow-[0_3px_3px_rgba(0,0,0,0.8)]" : "text-zinc-950 drop-shadow-[0_2px_2px_rgba(255,255,255,0.4)]"}`}
                  >
                    {PIECE_UNICODE[piece.color][piece.type]}
                  </span>
                  {piece.cooldown > 0 && (
                    <div className="absolute top-1 right-1 bg-rose-600 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold shadow-md z-20">
                      {piece.cooldown}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        }),
      )}
    </div>
  );
};
