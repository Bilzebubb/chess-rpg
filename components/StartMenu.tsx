import { useState } from "react";
import { Users, Bot, Wifi, ChevronLeft, Play } from "lucide-react";
import { DEFAULT_TIME, type GameMode, type StartOptions } from "@/hooks/useChessEngine";
import type { BotLevel } from "@/utils/bot";
import { AudioToggles } from "./AudioToggles";
import { HowToPlay } from "./HowToPlay";
import { LangToggle } from "./LangToggle";
import { APP_NAME, APP_SUBTITLE, useLang } from "@/lib/i18n";
import type { OnlineError, OnlineStatus } from "@/hooks/useOnlineMatch";
import type { PlayerColor } from "@/types";
import { PieceIcon } from "./PieceIcon";

interface Props {
  canResume: boolean;
  resumeLabel: string;
  onResume: () => void;
  onStart: (m: "local" | "bot", opts: StartOptions) => void;
  online: {
    status: OnlineStatus;
    code: string | null;
    error: OnlineError | null;
    host: (color: PlayerColor, time: number | null) => void;
    join: (code: string) => void;
    leave: () => void;
  };
}

const MODES: { id: GameMode; Icon: typeof Users }[] = [
  { id: "local", Icon: Users },
  { id: "bot", Icon: Bot },
  { id: "online", Icon: Wifi },
];
const TIME_VALUES = ["180", "300", String(DEFAULT_TIME), "none"];

const pickColor = (c: PlayerColor | "random"): PlayerColor =>
  c === "random" ? (Math.random() < 0.5 ? "white" : "black") : c;

/** Grup pilihan radio bergaya tombol. */
const Choice = <T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: readonly { v: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) => (
  <fieldset>
    <legend className="text-sm font-semibold text-ivory-2 mb-2">{legend}</legend>
    <div className={`grid gap-2 ${options.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}>
      {options.map(({ v, label }) => (
        <label
          key={v}
          className={`min-h-12 flex items-center justify-center gap-2 border-2 cursor-pointer font-bold text-center has-focus-visible:outline-3 has-focus-visible:outline-prada-pale ${
            value === v ? "bg-rancak border-prada text-ivory" : "bg-teak border-teak-3 text-ivory-2 hover:border-bronze"
          }`}
        >
          <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} className="sr-only" />
          {(v === "white" || v === "black") && (
            <span aria-hidden className={`size-3.5 rounded-full border-2 border-prada ${v === "white" ? "bg-ivory" : "bg-ebony"}`} />
          )}
          {label}
        </label>
      ))}
    </div>
  </fieldset>
);

const modeBtn =
  "w-full min-h-16 flex items-center gap-4 px-4 py-3 text-left border-2 border-teak-3 bg-teak hover:border-prada hover:bg-teak-3/60";

export const StartMenu = ({ canResume, resumeLabel, onResume, onStart, online }: Props) => {
  const [showOnline, setShowOnline] = useState(false);
  const [setup, setSetup] = useState<"local" | "bot" | null>(null);
  const { t } = useLang();
  const [timeChoice, setTimeChoice] = useState(String(DEFAULT_TIME));
  const TIME_OPTIONS = TIME_VALUES.map((v) => ({ v, label: v === "none" ? t.noClock : t.minutes(Number(v) / 60) }));
  const COLOR_OPTIONS = [
    { v: "white", label: t.color.white },
    { v: "black", label: t.color.black },
    { v: "random", label: t.random },
  ] as const;
  const LEVEL_OPTIONS = (["easy", "normal", "hard"] as const).map((v) => ({ v, label: t.level[v] }));
  const [botColor, setBotColor] = useState<PlayerColor | "random">("white");
  const [level, setLevel] = useState<BotLevel>("normal");
  const time = timeChoice === "none" ? null : Number(timeChoice);
  const [joinCode, setJoinCode] = useState("");
  const [colorChoice, setColorChoice] = useState<PlayerColor | "random">("white");
  const [hostColor, setHostColor] = useState<PlayerColor>("white");

  const createRoom = () => {
    // Acak diundi di sini, agar kode room langsung bisa menyebut warnamu
    const c = pickColor(colorChoice);
    setHostColor(c);
    online.host(c, time);
  };

  const backFromOnline = () => {
    if (online.status !== "idle") online.leave();
    setShowOnline(false);
  };

  return (
    <main className="min-h-screen bg-pendopo flex items-center justify-center px-3 py-8 sm:px-6">
      <div className="w-full max-w-lg bg-teak-2 frame-carved p-5 sm:p-8">
        <div className="flex justify-center gap-1 mb-4" aria-hidden>
          <PieceIcon type="king" color="white" className="size-14" />
          <PieceIcon type="king" color="black" className="size-14" />
        </div>
        <h1 className="font-display text-5xl text-center text-ivory">{APP_NAME}</h1>
        <p className="text-center text-sm font-bold uppercase tracking-[0.3em] text-prada mt-1">{APP_SUBTITLE}</p>
        <p className="text-center text-ivory-2 mt-2 mb-4">{t.tagline}</p>
        <div className="flex flex-col items-center gap-2 mb-6">
          <LangToggle />
          <AudioToggles />
        </div>

        {setup ? (
          <section aria-labelledby="setup-title" className="flex flex-col gap-4">
            <h2 id="setup-title" className="font-display text-2xl text-ivory">{t.mode[setup]}</h2>
            {setup === "bot" && (
              <>
                <Choice legend={t.yourColor} name="bot-color" options={COLOR_OPTIONS} value={botColor} onChange={setBotColor} />
                <Choice legend={t.difficulty} name="bot-level" options={LEVEL_OPTIONS} value={level} onChange={setLevel} />
              </>
            )}
            <Choice legend={t.timePerPlayer} name="time" options={TIME_OPTIONS} value={timeChoice} onChange={setTimeChoice} />
            <button
              type="button"
              onClick={() => onStart(setup, { time, color: pickColor(botColor), level })}
              className="w-full min-h-14 flex items-center justify-center gap-2 bg-prada hover:bg-prada-2 text-teak font-bold text-lg"
            >
              <Play size={20} aria-hidden /> {t.startGame}
            </button>
            <button
              type="button"
              onClick={() => setSetup(null)}
              className="self-start min-h-11 flex items-center gap-1 text-ivory-2 hover:text-ivory font-semibold"
            >
              <ChevronLeft size={18} aria-hidden /> {t.back}
            </button>
          </section>
        ) : !showOnline ? (
          <div className="flex flex-col gap-3">
            {canResume && (
              <button
                type="button"
                onClick={onResume}
                className="w-full min-h-14 flex items-center justify-center gap-2 bg-prada hover:bg-prada-2 text-teak font-bold text-lg"
              >
                <Play size={20} aria-hidden /> {t.resumeGame}
                <span className="font-semibold text-base">({resumeLabel})</span>
              </button>
            )}

            <h2 className="font-display text-xl text-prada mt-2">{canResume ? t.orNewGame : t.chooseMode}</h2>
            <ul className="flex flex-col gap-2">
              {MODES.map(({ id, Icon }) => (
                <li key={id}>
                  <button
                    type="button"
                    className={modeBtn}
                    onClick={() => (id === "online" ? setShowOnline(true) : setSetup(id))}
                  >
                    <Icon size={24} className="shrink-0 text-prada" aria-hidden />
                    <span>
                      <span className="block font-bold text-lg text-ivory">{t.mode[id]}</span>
                      <span className="block text-sm text-ivory-2">{t.modeNote[id]}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <HowToPlay />
          </div>
        ) : (
          <section aria-labelledby="online-title" className="flex flex-col gap-3">
            <h2 id="online-title" className="font-display text-2xl text-ivory">{t.playOnline}</h2>

            {online.status === "waiting" ? (
              <div className="bg-teak border-2 border-teak-3 p-4 text-center" role="status">
                {online.code ? (
                  <>
                    <p className="text-ivory-2">{t.shareCode}</p>
                    <p className="mt-2 font-bold text-4xl text-prada-pale tracking-[0.25em] tabular-nums select-all">{online.code}</p>
                    <p className="mt-2 text-sm text-ivory-2">
                      {t.youPlayAs} <strong className="text-ivory">{t.color[hostColor]}</strong>
                      {colorChoice === "random" && t.drawnAtRandom}.
                    </p>
                  </>
                ) : (
                  <p className="text-ivory-2">{t.creatingRoom}</p>
                )}
              </div>
            ) : online.status === "connected" ? (
              <p className="bg-teak border-2 border-teak-3 p-4 text-center text-ivory-2" role="status">{t.connectedSetup}</p>
            ) : online.status === "connecting" ? (
              <p className="bg-teak border-2 border-teak-3 p-4 text-center text-ivory-2" role="status">{t.connectingRoom}</p>
            ) : (
              <>
                <Choice legend={t.colorNewRoom} name="host-color" options={COLOR_OPTIONS} value={colorChoice} onChange={setColorChoice} />
                <Choice legend={t.timePerPlayer} name="host-time" options={TIME_OPTIONS} value={timeChoice} onChange={setTimeChoice} />
                <button type="button" onClick={createRoom} className="w-full min-h-12 bg-prada hover:bg-prada-2 font-bold text-teak">
                  {t.createRoom}
                </button>
                <p className="text-center text-sm text-ivory-2">{t.orJoin}</p>
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (joinCode.trim()) online.join(joinCode);
                  }}
                >
                  <label htmlFor="join-code" className="sr-only">{t.roomCode}</label>
                  <input
                    id="join-code"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    placeholder={t.roomCode}
                    maxLength={6}
                    autoComplete="off"
                    className="flex-1 min-w-0 min-h-12 bg-teak border-2 border-teak-3 focus:border-prada px-3 font-bold tracking-[0.2em] text-ivory placeholder:text-ivory-2/70 placeholder:tracking-normal placeholder:font-normal"
                  />
                  <button type="submit" className="min-h-12 px-5 bg-rancak border-2 border-prada hover:bg-rancak-2 font-bold text-ivory">
                    {t.join}
                  </button>
                </form>
              </>
            )}

            {online.error && <p className="text-danger font-semibold" role="alert">{t.onlineError[online.error]}</p>}

            <button
              type="button"
              onClick={backFromOnline}
              className="self-start min-h-11 flex items-center gap-1 text-ivory-2 hover:text-ivory font-semibold"
            >
              <ChevronLeft size={18} aria-hidden /> {online.status === "idle" || online.status === "error" ? t.back : t.cancelBack}
            </button>
          </section>
        )}
      </div>
    </main>
  );
};
