import { useState } from "react";
import { Users, Bot, Wifi, ChevronLeft, Play } from "lucide-react";
import type { GameMode } from "@/hooks/useChessEngine";
import type { OnlineStatus } from "@/hooks/useOnlineMatch";
import { PieceIcon } from "./PieceIcon";

interface Props {
  canResume: boolean;
  resumeLabel: string;
  onResume: () => void;
  onStart: (m: "local" | "bot") => void;
  online: {
    status: OnlineStatus;
    code: string | null;
    error: string | null;
    host: () => void;
    join: (code: string) => void;
    leave: () => void;
  };
}

const MODES: { id: GameMode; label: string; note: string; Icon: typeof Users }[] = [
  { id: "local", label: "Berdua", note: "Dua pemain bergantian di perangkat ini.", Icon: Users },
  { id: "bot", label: "Lawan Bot", note: "Kamu Putih, Bot memegang Hitam.", Icon: Bot },
  { id: "online", label: "Online", note: "Main dengan teman lewat kode room.", Icon: Wifi },
];

const modeBtn =
  "w-full min-h-16 flex items-center gap-4 px-4 py-3 text-left border-2 border-teak-3 bg-teak hover:border-prada hover:bg-teak-3/60";

export const StartMenu = ({ canResume, resumeLabel, onResume, onStart, online }: Props) => {
  const [showOnline, setShowOnline] = useState(false);
  const [joinCode, setJoinCode] = useState("");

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
        <p className="text-center text-ivory-2 mt-2 mb-7">Catur penuh, ditambah satu skill untuk tiap bidak.</p>

        {!showOnline ? (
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
                    onClick={() => (id === "online" ? setShowOnline(true) : onStart(id))}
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
                    <p className="mt-2 text-sm text-ivory-2">Kamu akan bermain sebagai Putih.</p>
                  </>
                ) : (
                  <p className="text-ivory-2">Membuat room...</p>
                )}
              </div>
            ) : online.status === "connecting" ? (
              <p className="bg-teak border-2 border-teak-3 p-4 text-center text-ivory-2" role="status">Menghubungkan ke room...</p>
            ) : (
              <>
                <button type="button" onClick={online.host} className="w-full min-h-12 bg-prada hover:bg-prada-2 font-bold text-teak">
                  Buat Room
                </button>
                <p className="text-center text-sm text-ivory-2">atau gabung ke room teman</p>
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
