"use client";
import { useEffect, useRef, useState } from "react";
import { useChessEngine, REQUEST_LABEL } from "@/hooks/useChessEngine";
import { SkillPanel } from "@/components/SkillPanel";
import { PlayerEnergy } from "@/components/PlayerEnergy";
import { ChessBoard } from "@/components/ChessBoard";
import { StartMenu } from "@/components/StartMenu";
import { AudioToggles } from "@/components/AudioToggles";
import { HowToPlay } from "@/components/HowToPlay";
import { BOT_LEVEL_LABEL } from "@/utils/bot";
import { Flag, RotateCcw, Handshake, Undo2, Menu, History, ChevronLeft, ChevronRight, Smartphone } from "lucide-react";
import type { PlayerColor } from "@/types";

const name = (c: PlayerColor) => (c === "white" ? "Putih" : "Hitam");
const MODE_LABEL = { local: "Berdua", bot: "Lawan Bot", online: "Online" } as const;

export default function Home() {
  const g = useChessEngine();
  const selectedPiece = g.selectedPos ? g.board[g.selectedPos.row][g.selectedPos.col] : null;
  const playing = g.gameStatus === "playing";
  // Sudut pandang: bot & online, warnamu selalu di bawah. Berdua: Putih di bawah.
  const bottom: PlayerColor = g.mode === "local" ? "white" : g.myColor;
  const modeLabel = g.mode === "bot" ? `${MODE_LABEL.bot} (${BOT_LEVEL_LABEL[g.botLevel]})` : MODE_LABEL[g.mode];
  const top: PlayerColor = bottom === "white" ? "black" : "white";
  const resultRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [confirmResign, setConfirmResign] = useState(false);
  const viewing = g.viewIndex !== null;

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
        resumeLabel={`${modeLabel}, langkah ${g.turnCount}`}
        onResume={g.resumeGame}
        onStart={g.startGame}
        online={g.online}
      />
    );

  const tag = (c: PlayerColor) =>
    g.mode === "bot" ? (c === g.myColor ? "Kamu" : "Bot") : g.mode === "online" ? (c === g.myColor ? "Kamu" : "Lawan") : undefined;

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
    "min-h-11 px-3 flex items-center gap-2 whitespace-nowrap border-2 border-teak-3 bg-teak text-ivory text-sm font-semibold hover:border-bronze disabled:opacity-100 disabled:text-ivory-2/60 disabled:border-teak-3 disabled:cursor-not-allowed";
  const goldBtn = "min-h-11 px-4 flex items-center gap-2 bg-prada text-teak font-bold hover:bg-prada-2";

  const closeMenu = () => {
    setMenuOpen(false);
    setConfirmExit(false);
  };

  // Ajakan online yang sedang menunggu: dari lawan (jawab) atau dariku (tunggu)
  const requestPrompt = g.request && (
    <div role="status" className="basis-full flex flex-wrap items-center gap-2 bg-teak border-2 border-prada px-3 py-2">
      {g.request.by === "them" ? (
        <>
          <p className="flex-1 min-w-40 font-semibold text-ivory">Lawan mengajak {REQUEST_LABEL[g.request.kind]}.</p>
          <button type="button" onClick={() => g.answerRequest(true)} className={goldBtn}>Setuju</button>
          <button type="button" onClick={() => g.answerRequest(false)} className={actionBtn}>Tolak</button>
        </>
      ) : (
        <p className="text-ivory-2">Menunggu jawaban lawan untuk ajakan {REQUEST_LABEL[g.request.kind]}...</p>
      )}
    </div>
  );

  return (
    <main className="min-h-screen bg-pendopo px-3 py-3 sm:px-6 sm:py-6">
      {/* HP miring: 64 kotak tidak muat dengan ukuran sentuh yang layak, jadi minta diputar */}
      <div
        role="status"
        className="hidden [@media(orientation:landscape)_and_(max-height:500px)_and_(pointer:coarse)]:flex fixed inset-0 z-[100] flex-col items-center justify-center gap-3 bg-pendopo text-center px-6"
      >
        <Smartphone size={40} className="text-prada" aria-hidden />
        <p className="font-display text-3xl text-ivory">Putar HP-mu ke posisi tegak</p>
        <p className="text-ivory-2">Papan catur lebih nyaman dimainkan dalam posisi tegak. Laga tetap berjalan.</p>
      </div>
      {/* Urutan DOM = urutan baca di semua ukuran: judul, papan, skill, giliran, mode, catatan.
          Desktop memindahkan papan ke kolom kiri lewat penempatan grid, bukan `order`. */}
      {/* Tata letak per perangkat:
          - HP (< 640px): satu kolom, papan selebar layar.
          - Tablet tegak (640–1023px): papan dibatasi tinggi layar agar panel skill tetap terlihat; skill & giliran bersebelahan.
          - Laptop/desktop (>= 1024px): papan + kedua bar pemain selalu muat satu layar, panel di kolom kanan. */}
      <div className="mx-auto max-w-[88rem] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[auto_minmax(20rem,1fr)] lg:grid-rows-[auto_auto_auto_1fr] gap-3 sm:gap-4 lg:gap-x-8 items-start">
        <header className="sm:col-span-2 lg:col-span-1 lg:col-start-2 lg:row-start-1 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-3 min-w-0">
              <h1 className="font-display text-2xl sm:text-3xl text-ivory">Chess RPG</h1>
              <span className="text-sm text-ivory-2 tabular-nums truncate">
                {modeLabel} · Langkah {g.turnCount}
              </span>
            </div>
            <button
              type="button"
              onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
              aria-expanded={menuOpen}
              aria-controls="game-menu"
              className={actionBtn}
            >
              <Menu size={18} aria-hidden /> Menu
            </button>
          </div>
          {menuOpen && (
            <nav id="game-menu" aria-label="Menu laga" className="bg-teak-2 border-2 border-bronze p-3 flex flex-col gap-2">
              <button type="button" onClick={closeMenu} className={actionBtn}>Lanjutkan main</button>
              <AudioToggles />
              <HowToPlay />
              {g.mode === "online" && (
                <button
                  type="button"
                  onClick={() => {
                    g.requestUndo();
                    closeMenu();
                  }}
                  disabled={!playing || !!g.request}
                  className={actionBtn}
                >
                  <Undo2 size={18} aria-hidden /> Ajukan undo ke lawan
                </button>
              )}
              {g.mode === "online" && confirmExit ? (
                <div role="alert" className="flex flex-wrap items-center gap-2 border-2 border-danger p-2">
                  <p className="flex-1 min-w-40 text-sm text-ivory">Laga online berakhir dan room ditutup untuk kalian berdua.</p>
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      g.openMenu();
                    }}
                    className="min-h-11 px-4 bg-danger text-ebony font-bold"
                  >
                    Ya, keluar
                  </button>
                  <button type="button" onClick={() => setConfirmExit(false)} className={actionBtn}>Batal</button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (g.mode === "online") return setConfirmExit(true);
                    closeMenu();
                    g.openMenu();
                  }}
                  className={actionBtn}
                >
                  Keluar ke menu utama{g.mode !== "online" && " (laga tersimpan)"}
                </button>
              )}
            </nav>
          )}
          {g.mode === "online" && g.online.status === "reconnecting" && (
            <p role="status" className="text-sm font-semibold text-prada-pale">
              Koneksi ke lawan terputus, menyambung lagi... Jam dihentikan sementara.
            </p>
          )}
          {g.mode === "online" && g.online.status !== "connected" && g.online.status !== "reconnecting" && (
            <p role="alert" className="text-sm font-semibold text-danger">
              {g.online.error ?? "Koneksi ke lawan terputus."} Kembali ke Menu untuk membuat room baru.
            </p>
          )}
        </header>

        {/* Papan dan dua belahan pemain: Hitam di atas, Putih di bawah */}
        <div className="sm:col-span-2 lg:col-span-1 lg:col-start-1 lg:row-start-1 lg:row-span-4 flex flex-col items-center gap-2.5 w-full mx-auto sm:max-w-[max(22rem,calc(100dvh-30rem))] lg:max-w-none lg:w-[clamp(26rem,calc(100dvh-12.5rem),56rem)]">
          <PlayerEnergy color={top} energy={g.players[top].energy} time={g.timeLimit ? g.timers[top] : null} active={playing && g.turn === top} tag={tag(top)} />

          <div className="relative w-full flex justify-center">
            <ChessBoard
              board={g.viewedBoard}
              selectedPos={viewing ? null : g.selectedPos}
              validMoves={g.activeSkillMode || viewing ? [] : g.validMoves}
              skillTargets={viewing ? [] : g.skillTargets}
              trail={viewing ? null : g.trail}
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
                  {g.mode === "online" && g.request?.kind === "restart" ? (
                    <div className="flex flex-wrap justify-center gap-3">{requestPrompt}</div>
                  ) : (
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
                      <RotateCcw size={18} aria-hidden /> {g.mode === "online" ? "Ajak main lagi" : "Main lagi"}
                    </button>
                  </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <PlayerEnergy color={bottom} energy={g.players[bottom].energy} time={g.timeLimit ? g.timers[bottom] : null} active={playing && g.turn === bottom} tag={tag(bottom)} />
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
          {confirmResign ? (
            <div role="alert" className="basis-full flex flex-wrap items-center gap-2 bg-teak border-2 border-danger px-3 py-2">
              <p className="flex-1 min-w-40 font-semibold text-ivory">Yakin menyerah? Lawan langsung menang.</p>
              <button
                type="button"
                onClick={() => {
                  setConfirmResign(false);
                  g.resignGame();
                }}
                className="min-h-11 px-4 bg-danger text-ebony font-bold"
              >
                Ya, menyerah
              </button>
              <button type="button" onClick={() => setConfirmResign(false)} className={actionBtn}>Batal</button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {g.mode === "online" ? (
                <button
                  type="button"
                  onClick={() => g.viewHistory(viewing ? null : g.historyLength - 1)}
                  disabled={g.historyLength === 0}
                  aria-pressed={viewing}
                  className={actionBtn}
                >
                  <History size={18} aria-hidden /> Riwayat
                </button>
              ) : (
                <button type="button" onClick={g.undoMove} disabled={!g.canUndo} className={actionBtn}>
                  <Undo2 size={18} aria-hidden /> Undo
                </button>
              )}
              <button type="button" onClick={g.offerDraw} disabled={!playing || !!g.request} className={actionBtn}>
                <Handshake size={18} aria-hidden /> {g.mode === "online" ? "Ajak seri" : "Seri"}
              </button>
              <button type="button" onClick={() => setConfirmResign(true)} disabled={!playing} className={actionBtn}>
                <Flag size={18} aria-hidden /> Menyerah
              </button>
            </div>
          )}

          {viewing && (
            <div className="basis-full flex flex-wrap items-center gap-2 bg-teak border-2 border-bronze px-3 py-2">
              <p className="flex-1 min-w-40 text-ivory tabular-nums" aria-live="polite">
                Riwayat: posisi {g.viewIndex! + 1} dari {g.historyLength}
              </p>
              <button type="button" aria-label="Posisi sebelumnya" onClick={() => g.viewHistory(g.viewIndex! - 1)} disabled={g.viewIndex === 0} className={actionBtn}>
                <ChevronLeft size={18} aria-hidden />
              </button>
              <button type="button" aria-label="Posisi berikutnya" onClick={() => g.viewHistory(g.viewIndex! + 1)} className={actionBtn}>
                <ChevronRight size={18} aria-hidden />
              </button>
              <button type="button" onClick={() => g.viewHistory(null)} className={`${actionBtn} border-prada`}>Kembali ke laga</button>
            </div>
          )}

          {playing && requestPrompt}
        </section>


        <section aria-labelledby="log-title" className="sm:col-span-2 lg:col-span-1 lg:col-start-2 lg:row-start-4 bg-teak border-2 border-teak-3 p-4">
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
