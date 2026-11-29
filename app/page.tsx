"use client";
import { useEffect, useRef } from "react";
import { useChessEngine } from "@/hooks/useChessEngine";
import { SkillPanel } from "@/components/SkillPanel";
import { PlayerEnergy } from "@/components/PlayerEnergy";
import { ChessBoard } from "@/components/ChessBoard";
import { StartMenu } from "@/components/StartMenu";
import { Flag, RotateCcw, Handshake, Undo2, Menu } from "lucide-react";
import type { PlayerColor } from "@/types";

const name = (c: PlayerColor) => (c === "white" ? "Putih" : "Hitam");
const MODE_LABEL = { local: "Berdua", bot: "Lawan Bot", online: "Online" } as const;

export default function Home() {
  const g = useChessEngine();
  const selectedPiece = g.selectedPos ? g.board[g.selectedPos.row][g.selectedPos.col] : null;
  const playing = g.gameStatus === "playing";
  // Sudut pandang: online, warnamu selalu di bawah. Berdua/Bot: Putih di bawah.
  const bottom: PlayerColor = g.mode === "online" ? g.myColor : "white";
  const top: PlayerColor = bottom === "white" ? "black" : "white";
  const resultRef = useRef<HTMLDivElement>(null);

  // Ponsel: hasil laga bisa berada di atas layar; gulirkan ke sana saat laga selesai
  useEffect(() => {
    if (playing) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultRef.current?.scrollIntoView({ block: "center", behavior: smooth ? "smooth" : "auto" });
  }, [playing]);

  if (g.screen === "menu")
    return (
      <StartMenu
        canResume={g.canResume}
        resumeLabel={`${MODE_LABEL[g.mode]}, langkah ${g.turnCount}`}
        onResume={g.resumeGame}
        onStart={g.startGame}
        online={g.online}
      />
    );

  const tag = (c: PlayerColor) =>
    g.mode === "bot" ? (c === "black" ? "Bot" : "Kamu") : g.mode === "online" ? (c === g.myColor ? "Kamu" : "Lawan") : undefined;

  const turnLabel = !playing
    ? g.winner ? `${name(g.winner)} menang` : "Laga seri"
    : g.mode === "bot"
      ? g.isMyTurn ? "Giliranmu" : "Bot sedang berpikir"
      : g.mode === "online"
        ? g.isMyTurn ? "Giliranmu" : "Menunggu lawan"
        : `Giliran ${name(g.turn)}`;

  const resultTitle =
    g.gameStatus === "checkmate" ? "Skakmat" : g.gameStatus === "timeout" ? "Waktu habis" : g.gameStatus === "resign" ? "Menyerah" : "Seri";

  const actionBtn =
    "min-h-11 px-3 flex items-center gap-2 border-2 border-teak-3 bg-teak text-ivory text-sm font-semibold hover:border-bronze disabled:opacity-100 disabled:text-ivory-2/60 disabled:border-teak-3 disabled:cursor-not-allowed";

  return (
    <main className="min-h-screen bg-pendopo px-3 py-3 sm:px-6 sm:py-6">
      {/* Urutan DOM = urutan baca di semua ukuran: judul, papan, skill, giliran, mode, catatan.
          Desktop memindahkan papan ke kolom kiri lewat penempatan grid, bukan `order`. */}
      <div className="mx-auto max-w-[76rem] grid grid-cols-1 lg:grid-cols-[minmax(0,44rem)_minmax(20rem,1fr)] lg:grid-rows-[auto_auto_auto_1fr] gap-3 sm:gap-4 lg:gap-x-8 items-start">
        <header className="lg:col-start-2 lg:row-start-1 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-3 min-w-0">
              <h1 className="font-display text-2xl sm:text-3xl text-ivory">Chess RPG</h1>
              <span className="text-sm text-ivory-2 tabular-nums truncate">
                {MODE_LABEL[g.mode]} · Langkah {g.turnCount}
              </span>
            </div>
            <button type="button" onClick={g.openMenu} className={actionBtn}>
              <Menu size={18} aria-hidden /> Menu
            </button>
          </div>
          {g.mode === "online" && g.online.status !== "connected" && (
            <p role="alert" className="text-sm font-semibold text-danger">
              {g.online.error ?? "Koneksi ke lawan terputus."} Kembali ke Menu untuk membuat room baru.
            </p>
          )}
        </header>

        {/* Papan dan dua belahan pemain: Hitam di atas, Putih di bawah */}
        <div className="lg:col-start-1 lg:row-start-1 lg:row-span-4 flex flex-col items-center gap-2.5 w-full">
          <PlayerEnergy color={top} energy={g.players[top].energy} time={g.timers[top]} active={playing && g.turn === top} tag={tag(top)} />

          <div className="relative w-full flex justify-center">
            <ChessBoard
              board={g.board}
              selectedPos={g.selectedPos}
              validMoves={g.activeSkillMode ? [] : g.validMoves}
              skillTargets={g.skillTargets}
              isCheck={g.isCheck}
              turn={g.turn}
              promotionState={g.promotionState}
              canPromote={g.isMyTurn}
              flipped={bottom === "black"}
              onSquareClick={g.handleSquareClick}
              onSelectPromotion={g.resolvePromotion}
            />

            {!playing && (
              <div ref={resultRef} className="absolute inset-0 z-50 flex items-center justify-center bg-pendopo/85 p-4">
                <div role="alertdialog" aria-labelledby="result-title" className="bg-teak-2 frame-carved px-6 py-6 sm:px-10 sm:py-8 text-center max-w-sm w-full">
                  <h2 id="result-title" className="font-display text-5xl text-prada-pale">{resultTitle}</h2>
                  <p className="mt-2 mb-6 text-lg text-ivory">
                    {g.winner ? `${name(g.winner)} menang.` : "Tidak ada pemenang."}
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    {g.canUndo && (
                      <button type="button" onClick={g.undoMove} className={actionBtn}>
                        <Undo2 size={18} aria-hidden /> Undo
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={g.restartGame}
                      className="min-h-11 px-5 flex items-center gap-2 bg-prada text-teak font-bold hover:bg-prada-2"
                    >
                      <RotateCcw size={18} aria-hidden /> Main lagi
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <PlayerEnergy color={bottom} energy={g.players[bottom].energy} time={g.timers[bottom]} active={playing && g.turn === bottom} tag={tag(bottom)} />
        </div>

        <div className="lg:col-start-2 lg:row-start-2">
          <SkillPanel
          playerState={g.players[g.turn]}
          selectedPiece={selectedPiece}
          activeSkillMode={g.activeSkillMode}
          canAct={g.isMyTurn && playing}
          onActivateSkill={g.activateSkill}
          onCancelSkill={g.cancelSkill}
          />
        </div>

        <section className="lg:col-start-2 lg:row-start-3 bg-rancak frame-carved p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl sm:text-3xl text-ivory" aria-live="polite">
            {turnLabel}
            {playing && g.isCheck && <span className="ml-3 align-middle text-sm font-sans font-bold text-ebony bg-danger px-2 py-0.5">Skak</span>}
          </h2>
          <div className="flex gap-2">
            <button type="button" onClick={g.undoMove} disabled={!g.canUndo} className={actionBtn}>
              <Undo2 size={18} aria-hidden /> Undo
            </button>
            <button type="button" onClick={g.offerDraw} disabled={!playing} className={actionBtn}>
              <Handshake size={18} aria-hidden /> Seri
            </button>
            <button type="button" onClick={g.resignGame} disabled={!playing} className={actionBtn}>
              <Flag size={18} aria-hidden /> Menyerah
            </button>
          </div>
        </section>


        <section aria-labelledby="log-title" className="lg:col-start-2 lg:row-start-4 bg-teak border-2 border-teak-3 p-4">
          <h2 id="log-title" className="font-display text-xl text-prada mb-2">Catatan Laga</h2>
          <ol className="max-h-56 overflow-y-auto pr-2 space-y-1.5 text-sm">
            {g.logs.map((log, i) => (
              <li key={log.id} className={`flex gap-3 ${i === 0 ? "text-ivory font-semibold" : "text-ivory-2"}`}>
                <span className="w-7 shrink-0 text-right tabular-nums text-bronze">{log.turn}</span>
                <span>{log.message}</span>
              </li>
            ))}
            {g.logs.length === 0 && <li className="text-ivory-2">Belum ada langkah.</li>}
          </ol>
        </section>

      </div>
    </main>
  );
}
