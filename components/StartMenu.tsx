import { useState } from "react";
import { Users, Bot, Wifi, ChevronLeft, Play } from "lucide-react";
import { DEFAULT_TIME, type GameMode, type StartOptions } from "@/hooks/useChessEngine";
import type { BotLevel } from "@/utils/bot";
import { AudioToggles } from "./AudioToggles";
import { HowToPlay } from "./HowToPlay";
import type { OnlineStatus } from "@/hooks/useOnlineMatch";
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
    error: string | null;
    host: (color: PlayerColor, time: number | null) => void;
    join: (code: string) => void;
    leave: () => void;
  };
}

const MODES: { id: GameMode; label: string; note: string; Icon: typeof Users }[] = [
  { id: "local", label: "Berdua", note: "Dua pemain bergantian di perangkat ini.", Icon: Users },
  { id: "bot", label: "Lawan Bot", note: "Pilih warnamu dan tingkat kesulitan bot.", Icon: Bot },
  { id: "online", label: "Online", note: "Main dengan teman lewat kode room, pilih warnamu.", Icon: Wifi },
];

const TIME_OPTIONS = [
  { v: "180", label: "3 menit" },
  { v: "300", label: "5 menit" },
  { v: String(DEFAULT_TIME), label: "10 menit" },
  { v: "none", label: "Tanpa jam" },
] as const;
const COLOR_OPTIONS = [
  { v: "white", label: "Putih" },
  { v: "black", label: "Hitam" },
  { v: "random", label: "Acak" },
] as const;
const LEVEL_OPTIONS = [
  { v: "easy", label: "Mudah" },
  { v: "normal", label: "Normal" },
  { v: "hard", label: "Sulit" },
] as const;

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
  const [timeChoice, setTimeChoice] = useState<(typeof TIME_OPTIONS)[number]["v"]>(String(DEFAULT_TIME) as "600");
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
        <h1 className="font-display text-5xl text-center text-ivory">Chess RPG</h1>
        <p className="text-center text-ivory-2 mt-2 mb-4">Catur penuh, ditambah satu skill untuk tiap bidak.</p>
        <div className="flex justify-center mb-6">
          <AudioToggles />
        </div>

        {setup ? (
          <section aria-labelledby="setup-title" className="flex flex-col gap-4">
            <h2 id="setup-title" className="font-display text-2xl text-ivory">{setup === "bot" ? "Lawan Bot" : "Berdua"}</h2>
            {setup === "bot" && (
              <>
                <Choice legend="Warnamu" name="bot-color" options={COLOR_OPTIONS} value={botColor} onChange={setBotColor} />
                <Choice legend="Tingkat kesulitan" name="bot-level" options={LEVEL_OPTIONS} value={level} onChange={setLevel} />
              </>
            )}
            <Choice legend="Waktu tiap pemain" name="time" options={TIME_OPTIONS} value={timeChoice} onChange={setTimeChoice} />
            <button
              type="button"
              onClick={() => onStart(setup, { time, color: pickColor(botColor), level })}
              className="w-full min-h-14 flex items-center justify-center gap-2 bg-prada hover:bg-prada-2 text-teak font-bold text-lg"
            >
              <Play size={20} aria-hidden /> Mulai laga
            </button>
            <button
              type="button"
              onClick={() => setSetup(null)}
              className="self-start min-h-11 flex items-center gap-1 text-ivory-2 hover:text-ivory font-semibold"
            >
              <ChevronLeft size={18} aria-hidden /> Kembali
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
                <Play size={20} aria-hidden /> Lanjutkan laga
                <span className="font-semibold text-base">({resumeLabel})</span>
              </button>
            )}

            <h2 className="font-display text-xl text-prada mt-2">{canResume ? "Atau mulai laga baru" : "Pilih mode"}</h2>
            <ul className="flex flex-col gap-2">
              {MODES.map(({ id, label, note, Icon }) => (
                <li key={id}>
                  <button
                    type="button"
                    className={modeBtn}
                    onClick={() => (id === "online" ? setShowOnline(true) : setSetup(id))}
                  >
                    <Icon size={24} className="shrink-0 text-prada" aria-hidden />
                    <span>
                      <span className="block font-bold text-lg text-ivory">{label}</span>
                      <span className="block text-sm text-ivory-2">{note}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <HowToPlay />
          </div>
        ) : (
          <section aria-labelledby="online-title" className="flex flex-col gap-3">
            <h2 id="online-title" className="font-display text-2xl text-ivory">Main Online</h2>

            {online.status === "waiting" ? (
              <div className="bg-teak border-2 border-teak-3 p-4 text-center" role="status">
                {online.code ? (
                  <>
                    <p className="text-ivory-2">Bagikan kode ini ke temanmu, lalu tunggu dia bergabung.</p>
                    <p className="mt-2 font-bold text-4xl text-prada-pale tracking-[0.25em] tabular-nums select-all">{online.code}</p>
                    <p className="mt-2 text-sm text-ivory-2">
                      Kamu bermain sebagai <strong className="text-ivory">{hostColor === "white" ? "Putih" : "Hitam"}</strong>
                      {colorChoice === "random" && " (hasil undian)"}.
                    </p>
                  </>
                ) : (
                  <p className="text-ivory-2">Membuat room...</p>
                )}
              </div>
            ) : online.status === "connected" ? (
              <p className="bg-teak border-2 border-teak-3 p-4 text-center text-ivory-2" role="status">Terhubung, menyiapkan laga...</p>
            ) : online.status === "connecting" ? (
              <p className="bg-teak border-2 border-teak-3 p-4 text-center text-ivory-2" role="status">Menghubungkan ke room...</p>
            ) : (
              <>
                <Choice legend="Warnamu di room baru" name="host-color" options={COLOR_OPTIONS} value={colorChoice} onChange={setColorChoice} />
                <Choice legend="Waktu tiap pemain" name="host-time" options={TIME_OPTIONS} value={timeChoice} onChange={setTimeChoice} />
                <button type="button" onClick={createRoom} className="w-full min-h-12 bg-prada hover:bg-prada-2 font-bold text-teak">
                  Buat Room
                </button>
                <p className="text-center text-sm text-ivory-2">atau gabung ke room teman (warnamu mengikuti pilihan pembuat room)</p>
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (joinCode.trim()) online.join(joinCode);
                  }}
                >
                  <label htmlFor="join-code" className="sr-only">Kode room</label>
                  <input
                    id="join-code"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    placeholder="Kode room"
                    maxLength={6}
                    autoComplete="off"
                    className="flex-1 min-w-0 min-h-12 bg-teak border-2 border-teak-3 focus:border-prada px-3 font-bold tracking-[0.2em] text-ivory placeholder:text-ivory-2/70 placeholder:tracking-normal placeholder:font-normal"
                  />
                  <button type="submit" className="min-h-12 px-5 bg-rancak border-2 border-prada hover:bg-rancak-2 font-bold text-ivory">
                    Gabung
                  </button>
                </form>
              </>
            )}

            {online.error && <p className="text-danger font-semibold" role="alert">{online.error}</p>}

            <button
              type="button"
              onClick={backFromOnline}
              className="self-start min-h-11 flex items-center gap-1 text-ivory-2 hover:text-ivory font-semibold"
            >
              <ChevronLeft size={18} aria-hidden /> {online.status === "idle" || online.status === "error" ? "Kembali" : "Batalkan & kembali"}
            </button>
          </section>
        )}
      </div>
    </main>
  );
};
