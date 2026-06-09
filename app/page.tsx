"use client";
import { useChessEngine } from "@/hooks/useChessEngine";
import { SkillPanel } from "@/components/SkillPanel";
import { PlayerEnergy } from "@/components/PlayerEnergy";
import { ChessBoard } from "@/components/ChessBoard";
import { SKILLS } from "@/lib/constants";
// Tambahkan ikon Undo2 dari lucide-react
import { Flag, RotateCcw, Handshake, Undo2 } from "lucide-react";

export default function Home() {
  const {
    board,
    turn,
    players,
    selectedPos,
    activeSkillMode,
    setActiveSkillMode,
    logs,
    executeSkill,
    handleSquareClick,
    validMoves,
    isCheck,
    gameStatus,
    restartGame,
    resignGame,
    offerDraw,
    timers,
    promotionState,
    resolvePromotion,
    undoMove,
    canUndo, // <== Ambil fungsi undo dari hook
  } = useChessEngine();

  const selectedPiece = selectedPos
    ? board[selectedPos.row][selectedPos.col]
    : null;

  return (
    <main className="min-h-screen p-4 md:p-8 flex items-center justify-center relative overflow-hidden font-sans text-slate-100 bg-[#0f172a]">
      {/* Background Ornaments */}
      <div className="absolute top-[-10%] left-[-10%] w-125 h-125 bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-125 h-125 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="z-10 max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Kolom Kiri: Papan Catur */}
        <div className="lg:col-span-8 flex flex-col items-center gap-6">
          <PlayerEnergy
            color="black"
            energy={players.black.energy}
            time={timers.black}
          />

          <div className="flex justify-center w-full animate-in zoom-in-95 duration-500 relative">
            <ChessBoard
              board={board}
              selectedPos={selectedPos}
              validMoves={validMoves}
              isCheck={isCheck}
              turn={turn}
              promotionState={promotionState}
              onSquareClick={handleSquareClick}
              onSelectPromotion={resolvePromotion}
            />

            {gameStatus !== "playing" && (
              <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/90 backdrop-blur-md rounded-xl border-2 border-slate-500 animate-in fade-in zoom-in duration-500">
                <h2
                  className={`text-5xl font-black drop-shadow-lg mb-2 uppercase ${gameStatus === "checkmate" ? "text-green-500" : gameStatus === "timeout" ? "text-red-500" : "text-slate-300"}`}
                >
                  {gameStatus === "checkmate"
                    ? "CHECKMATE!"
                    : gameStatus === "timeout"
                      ? "TIME OUT!"
                      : "DRAW!"}
                </h2>
                <p className="text-slate-300 mb-6 font-medium">
                  {gameStatus === "timeout"
                    ? `${turn === "white" ? "Putih" : "Hitam"} kehabisan waktu.`
                    : ""}
                </p>
                <div className="flex gap-4">
                  {/* Tambahkan tombol Undo di menu Game Over jika game sudah selesai dan pemain menyesal */}
                  {canUndo && (
                    <button
                      onClick={undoMove}
                      className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-bold transition-all flex items-center gap-2"
                    >
                      <Undo2 size={20} /> Undo
                    </button>
                  )}
                  <button
                    onClick={restartGame}
                    className="px-8 py-3 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold transition-all flex items-center gap-2"
                  >
                    <RotateCcw size={20} /> Main Lagi
                  </button>
                </div>
              </div>
            )}
          </div>

          <PlayerEnergy
            color="white"
            energy={players.white.energy}
            time={timers.white}
          />
        </div>

        {/* Kolom Kanan: UI & Log */}
        <div className="lg:col-span-4 flex flex-col gap-6 w-full max-w-md mx-auto">
          <div className="bg-slate-800/40 backdrop-blur-md border border-slate-600/50 p-6 rounded-2xl shadow-xl flex justify-between items-center">
            <h2 className="text-2xl font-black text-slate-200 tracking-tight">
              Turn:{" "}
              <span className="capitalize bg-linear-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                {turn}
              </span>
            </h2>
            <div className="flex gap-2">
              {/* TOMBOL UNDO */}
              <button
                onClick={undoMove}
                disabled={!canUndo}
                title="Undo Langkah Terakhir"
                className={`p-2 rounded-lg transition-colors ${canUndo ? "bg-amber-500/20 text-amber-400 hover:bg-amber-500/40 hover:text-amber-300" : "bg-slate-800/50 text-slate-600 cursor-not-allowed"}`}
              >
                <Undo2 size={20} />
              </button>

              <button
                onClick={offerDraw}
                disabled={gameStatus !== "playing"}
                title="Tawarkan Seri"
                className="p-2 bg-slate-700/50 text-slate-300 hover:bg-slate-600 hover:text-white rounded-lg transition-colors"
              >
                <Handshake size={20} />
              </button>
              <button
                onClick={resignGame}
                disabled={gameStatus !== "playing"}
                title="Menyerah"
                className="p-2 bg-rose-500/20 text-rose-400 hover:bg-rose-500/40 hover:text-rose-300 rounded-lg transition-colors"
              >
                <Flag size={20} />
              </button>
            </div>
          </div>

          <SkillPanel
            playerState={players[turn]}
            selectedPiece={selectedPiece}
            activeSkillMode={activeSkillMode}
            onActivateSkill={() => {
              if (!selectedPiece) return;
              const targetType = SKILLS[selectedPiece.type].targetType;
              if (targetType === "instant") {
                executeSkill();
              } else {
                setActiveSkillMode(true);
              }
            }}
          />

          <div className="flex-1 bg-slate-900/60 backdrop-blur-md border border-slate-600/50 p-4 rounded-2xl overflow-y-auto h-48 shadow-inner custom-scrollbar">
            <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 sticky top-0 bg-slate-900/90 pb-2 z-10">
              Battle Log
            </h4>
            <div className="space-y-2 flex flex-col-reverse">
              {logs
                .slice()
                .reverse()
                .map((log, i) => (
                  <p
                    key={log.id}
                    className={`text-sm ${i === 0 ? "text-slate-100 font-medium" : "text-slate-400"}`}
                  >
                    <span className="text-slate-600 mr-2">[{log.turn}]</span>
                    {log.message}
                  </p>
                ))}
              {logs.length === 0 && (
                <p className="text-sm text-slate-500 italic text-center mt-4">
                  Pertempuran belum dimulai.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
