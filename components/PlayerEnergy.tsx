import { MAX_ENERGY } from "@/lib/constants";
import type { PlayerColor } from "@/types";
import { useLang } from "@/lib/i18n";

interface Props {
  color: PlayerColor;
  energy: number;
  time: number | null; // null = laga tanpa jam
  active: boolean;
  tag?: string; // mis. "Kamu", "Bot", "Lawan"
}

const formatTime = (secs: number) =>
  `${Math.floor(secs / 60).toString().padStart(2, "0")}:${(secs % 60).toString().padStart(2, "0")}`;

export const PlayerEnergy = ({ color, energy, time, active, tag }: Props) => {
  const { t } = useLang();
  const isLowTime = time !== null && time <= 60;
  const name = t.color[color];

  const kettles = (
    <div
      className="flex-1 grid grid-cols-10 gap-1.5 w-full sm:max-w-80"
      role="meter"
      aria-label={t.energyMeter}
      aria-valuemin={0}
      aria-valuemax={MAX_ENERGY}
      aria-valuenow={energy}
      aria-valuetext={t.energyOf(energy, MAX_ENERGY)}
    >
      {Array.from({ length: MAX_ENERGY }, (_, i) => (
        <span
          key={i}
          className="pencon"
          data-lit={i < energy}
          // pencon padam berurutan dari kanan saat energi dipakai
          style={{ transitionDelay: i < energy ? "0ms" : `${(MAX_ENERGY - 1 - i) * 45}ms` }}
        />
      ))}
    </div>
  );

  return (
    <section
      aria-label={t.playerLabel(name, active)}
      className={`relative w-full frame-carved px-3 sm:px-4 py-2.5 ${active ? "bg-rancak-2 outline-[3px] outline-offset-2 outline-ivory" : "bg-rancak"}`}
    >
      {/* Dipasang ulang tiap kali giliran berpindah ke pemain ini: riak gong */}
      {active && (
        <span className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
          <span className="gong-ripple left-4 top-1/2 -mt-6" />
        </span>
      )}

      <div className="relative flex items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-2 shrink-0 sm:w-32">
          <span
            aria-hidden
            className={`size-4 shrink-0 rounded-full border-2 border-prada ${color === "white" ? "bg-ivory" : "bg-ebony"}`}
          />
          <div>
            <p className="font-display text-xl sm:text-2xl leading-none text-ivory">{name}</p>
            <p className="text-xs text-ivory-2 mt-1 h-4">{active ? t.toMove : tag}</p>
          </div>
        </div>

        <div className="hidden sm:flex flex-1">{kettles}</div>

        {time !== null && (
        <div
          className={`ml-auto shrink-0 font-bold text-xl sm:text-2xl tabular-nums px-2.5 py-1 border-2 bg-teak ${isLowTime ? "border-danger text-danger" : "border-bronze text-ivory"}`}
          aria-label={t.timeLeft(formatTime(time))}
        >
          {formatTime(time)}
        </div>
        )}
      </div>

      {/* Ponsel: deretan bonang di barisnya sendiri agar tiap pencon tetap besar */}
      <div className="relative flex sm:hidden mt-2">{kettles}</div>
    </section>
  );
};
