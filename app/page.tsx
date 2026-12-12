"use client";
import { useEffect, useRef, useState } from "react";
import { useChessEngine } from "@/hooks/useChessEngine";
import { SkillPanel } from "@/components/SkillPanel";
import { PlayerEnergy } from "@/components/PlayerEnergy";
import { ChessBoard } from "@/components/ChessBoard";
import { StartMenu } from "@/components/StartMenu";
import { AudioToggles } from "@/components/AudioToggles";
import { HowToPlay } from "@/components/HowToPlay";
import { LangToggle } from "@/components/LangToggle";
import { APP_NAME, logText, useLang } from "@/lib/i18n";
import { Flag, RotateCcw, Handshake, Undo2, Menu, History, ChevronLeft, ChevronRight, Smartphone } from "lucide-react";
import type { PlayerColor } from "@/types";


export default function Home() {
  const g = useChessEngine();
  const { t } = useLang();
  const name = (c: PlayerColor) => t.color[c];
  const selectedPiece = g.selectedPos ? g.board[g.selectedPos.row][g.selectedPos.col] : null;
  const playing = g.gameStatus === "playing";
  // Sudut pandang: bot & online, warnamu selalu di bawah. Berdua: Putih di bawah.
  const bottom: PlayerColor = g.mode === "local" ? "white" : g.myColor;
  const modeLabel = g.mode === "bot" ? `${t.mode.bot} (${t.level[g.botLevel]})` : t.mode[g.mode];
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
        resumeLabel={t.resumeLabel(modeLabel, g.turnCount)}
        onResume={g.resumeGame}
        onStart={g.startGame}
        online={g.online}
      />
    );

  const tag = (c: PlayerColor) =>
    g.mode === "bot" ? (c === g.myColor ? t.you : t.bot) : g.mode === "online" ? (c === g.myColor ? t.you : t.opponent) : undefined;

  const turnLabel = !playing
    ? g.winner ? t.wins(name(g.winner)) : t.drawn
    : g.mode === "bot"
      ? g.isMyTurn ? t.yourTurn : t.botThinking
      : g.mode === "online"
        ? g.isMyTurn ? t.yourTurn : t.waitingOpp
        : t.turnOf(name(g.turn));

  const resultTitle =
    g.gameStatus === "checkmate" || g.gameStatus === "timeout" || g.gameStatus === "resign" ? t.result[g.gameStatus] : t.result.draw;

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
          <p className="flex-1 min-w-40 font-semibold text-ivory">{t.oppProposes(t.req[g.request.kind])}</p>
          <button type="button" onClick={() => g.answerRequest(true)} className={goldBtn}>{t.accept}</button>
          <button type="button" onClick={() => g.answerRequest(false)} className={actionBtn}>{t.decline}</button>
        </>
      ) : (
        <p className="text-ivory-2">{t.waitingAnswer(t.req[g.request.kind])}</p>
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
        <p className="font-display text-3xl text-ivory">{t.rotateTitle}</p>
        <p className="text-ivory-2">{t.rotateBody}</p>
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
              <h1 className="font-display text-2xl sm:text-3xl text-ivory">{APP_NAME}</h1>
              <span className="text-sm text-ivory-2 tabular-nums truncate">
                {modeLabel} · {t.moveN(g.turnCount)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
              aria-expanded={menuOpen}
              aria-controls="game-menu"
              className={actionBtn}
            >
              <Menu size={18} aria-hidden /> {t.menu}
            </button>
          </div>
          {menuOpen && (
            <nav id="game-menu" aria-label={t.gameMenu} className="bg-teak-2 border-2 border-bronze p-3 flex flex-col gap-2">
              <button type="button" onClick={closeMenu} className={actionBtn}>{t.resume}</button>
              <LangToggle />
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
                  <Undo2 size={18} aria-hidden /> {t.askUndo}
                </button>
              )}
              {g.mode === "online" && confirmExit ? (
                <div role="alert" className="flex flex-wrap items-center gap-2 border-2 border-danger p-2">
                  <p className="flex-1 min-w-40 text-sm text-ivory">{t.exitOnlineWarn}</p>
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      g.openMenu();
                    }}
                    className="min-h-11 px-4 bg-danger text-ebony font-bold"
                  >
                    {t.yesLeave}
                  </button>
                  <button type="button" onClick={() => setConfirmExit(false)} className={actionBtn}>{t.cancel}</button>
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
                  {t.toMainMenu}{g.mode !== "online" && t.gameSaved}
                </button>
              )}
            </nav>
          )}
          {g.mode === "online" && g.online.status === "reconnecting" && (
            <p role="status" className="text-sm font-semibold text-prada-pale">
              {t.reconnecting}
            </p>
          )}
          {g.mode === "online" && g.online.status !== "connected" && g.online.status !== "reconnecting" && (
            <p role="alert" className="text-sm font-semibold text-danger">
              {g.online.error ? t.onlineError[g.online.error] : t.connLost}{t.backToMenuNewRoom}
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
              isCheck={!viewing && g.isCheck}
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
                    {g.winner ? t.winsDot(name(g.winner)) : t.noWinner}
                  </p>
                  {g.mode === "online" && g.request?.kind === "restart" ? (
                    <div className="flex flex-wrap justify-center gap-3">{requestPrompt}</div>
                  ) : (
                  <div className="flex flex-wrap justify-center gap-3">
                    {g.canUndo && (
                      <button type="button" onClick={g.undoMove} className={actionBtn}>
                        <Undo2 size={18} aria-hidden /> {t.undo}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={g.restartGame}
                      className="min-h-11 px-5 flex items-center gap-2 bg-prada text-teak font-bold hover:bg-prada-2"
                    >
                      <RotateCcw size={18} aria-hidden /> {g.mode === "online" ? t.askRematch : t.playAgain}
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
            {playing && g.isCheck && <span className="ml-3 align-middle text-sm font-sans font-bold text-ebony bg-danger px-2 py-0.5">{t.check}</span>}
          </h2>
          {confirmResign ? (
            <div role="alert" className="basis-full flex flex-wrap items-center gap-2 bg-teak border-2 border-danger px-3 py-2">
              <p className="flex-1 min-w-40 font-semibold text-ivory">{t.resignConfirm}</p>
              <button
                type="button"
                onClick={() => {
                  setConfirmResign(false);
                  g.resignGame();
                }}
                className="min-h-11 px-4 bg-danger text-ebony font-bold"
              >
                {t.yesResign}
              </button>
              <button type="button" onClick={() => setConfirmResign(false)} className={actionBtn}>{t.cancel}</button>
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
                  <History size={18} aria-hidden /> {t.history}
                </button>
              ) : (
                <button type="button" onClick={g.undoMove} disabled={!g.canUndo} className={actionBtn}>
                  <Undo2 size={18} aria-hidden /> {t.undo}
                </button>
              )}
              <button type="button" onClick={g.offerDraw} disabled={!playing || !!g.request} className={actionBtn}>
                <Handshake size={18} aria-hidden /> {g.mode === "online" ? t.offerDraw : t.draw}
              </button>
              <button type="button" onClick={() => setConfirmResign(true)} disabled={!playing} className={actionBtn}>
                <Flag size={18} aria-hidden /> {t.resignBtn}
              </button>
            </div>
          )}

          {viewing && (
            <div className="basis-full flex flex-wrap items-center gap-2 bg-teak border-2 border-bronze px-3 py-2">
              <p className="flex-1 min-w-40 text-ivory tabular-nums" aria-live="polite">
                {t.historyPos(g.viewIndex! + 1, g.historyLength)}
              </p>
              <button type="button" aria-label={t.prevPos} onClick={() => g.viewHistory(g.viewIndex! - 1)} disabled={g.viewIndex === 0} className={actionBtn}>
                <ChevronLeft size={18} aria-hidden />
              </button>
              <button type="button" aria-label={t.nextPos} onClick={() => g.viewHistory(g.viewIndex! + 1)} className={actionBtn}>
                <ChevronRight size={18} aria-hidden />
              </button>
              <button type="button" onClick={() => g.viewHistory(null)} className={`${actionBtn} border-prada`}>{t.backToGame}</button>
            </div>
          )}

          {playing && requestPrompt}
        </section>


        <section aria-labelledby="log-title" className="sm:col-span-2 lg:col-span-1 lg:col-start-2 lg:row-start-4 bg-teak border-2 border-teak-3 p-4">
          <h2 id="log-title" className="font-display text-xl text-prada mb-2">{t.gameLog}</h2>
          <ol className="max-h-56 overflow-y-auto pr-2 space-y-1.5 text-sm">
            {g.logs.map((log, i) => (
              <li key={log.id} className={`flex gap-3 ${i === 0 ? "text-ivory font-semibold" : "text-ivory-2"}`}>
                <span className="w-7 shrink-0 text-right tabular-nums text-bronze">{log.turn}</span>
                <span>{logText(t, log.message)}</span>
              </li>
            ))}
            {g.logs.length === 0 && <li className="text-ivory-2">{t.noMoves}</li>}
          </ol>
        </section>

      </div>
    </main>
  );
}
