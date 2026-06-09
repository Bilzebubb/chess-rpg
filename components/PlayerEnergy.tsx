import { MAX_ENERGY } from "@/lib/constants";
import { Zap, Clock } from "lucide-react";

interface Props {
  color: "white" | "black";
  energy: number;
  time: number; // Prop Timer baru
}

export const PlayerEnergy = ({ color, energy, time }: Props) => {
  // Format MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const isLowTime = time <= 60; // Merah jika sisa 1 menit

  return (
    <div className="flex flex-col gap-3 p-4 rounded-2xl bg-slate-800/40 border border-slate-600/50 backdrop-blur-sm shadow-lg w-full max-w-2xl">
      <div className="flex justify-between items-center">
        <span className="text-sm font-bold uppercase tracking-widest text-slate-300 flex items-center gap-2">
          {color === "white" ? "⚪ Putih" : "⚫ Hitam"}
        </span>

        {/* UI TIMER JAM CATUR */}
        <div
          className={`flex items-center gap-2 font-mono font-black text-xl bg-slate-900/60 px-4 py-1 rounded-lg border ${isLowTime ? "border-rose-500 text-rose-500 animate-pulse" : "border-slate-600/50 text-slate-200"}`}
        >
          <Clock size={16} /> {formatTime(time)}
        </div>
      </div>

      {/* UI Energy tetap */}
      <div className="flex justify-between items-center">
        <span className="font-mono font-bold text-blue-400 flex items-center gap-1 text-xs">
          {energy}/{MAX_ENERGY} <Zap size={12} />
        </span>
        <div className="flex gap-1 h-2 w-[80%]">
          {Array.from({ length: MAX_ENERGY }).map((_, i) => (
            <div
              key={i}
              className={`flex-1 rounded-full transition-all duration-300 ${
                i < energy
                  ? "bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.8)]"
                  : "bg-slate-700/50"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
