import { Piece, PlayerState } from "@/types";
import { SKILLS } from "@/lib/constants";
import { Zap } from "lucide-react";

interface SkillPanelProps {
  playerState: PlayerState;
  selectedPiece: Piece | null;
  activeSkillMode: boolean;
  onActivateSkill: () => void;
}

export const SkillPanel = ({
  playerState,
  selectedPiece,
  activeSkillMode,
  onActivateSkill,
}: SkillPanelProps) => {
  if (!selectedPiece)
    return (
      <div className="bg-slate-800/40 backdrop-blur-md border border-slate-600/50 p-6 rounded-2xl shadow-xl text-slate-400 text-center text-sm font-medium h-48 flex items-center justify-center">
        <p className="italic">Pilih bidak untuk melihat Skill dan Deskripsi.</p>
      </div>
    );

  const skill = SKILLS[selectedPiece.type];
  const isCooldown = selectedPiece.cooldown > 0;
  const noEnergy = playerState.energy < skill.cost;
  const isDisabled =
    isCooldown || noEnergy || playerState.skillUsedThisTurn || activeSkillMode;

  return (
    <div className="flex flex-col gap-4 bg-slate-800/40 backdrop-blur-md border border-slate-600/50 p-6 rounded-2xl shadow-xl text-slate-100">
      <div className="flex justify-between items-start border-b border-slate-600/50 pb-4">
        <div>
          <h3 className="text-xl font-bold bg-linear-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            {skill.name}
          </h3>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {selectedPiece.color} {selectedPiece.type}
          </p>
        </div>
        <div className="bg-blue-900/50 border border-blue-500/30 text-blue-300 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-[0_0_10px_rgba(59,130,246,0.2)]">
          <Zap size={14} /> {skill.cost} Cost
        </div>
      </div>

      <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
        {skill.description}
      </p>

      <button
        onClick={onActivateSkill}
        disabled={isDisabled}
        className={`
          w-full py-3 rounded-xl font-bold text-sm tracking-wide transition-all duration-300 flex items-center justify-center gap-2
          ${activeSkillMode ? "bg-amber-600 text-white animate-pulse shadow-[0_0_15px_rgba(217,119,6,0.6)]" : ""}
          ${!activeSkillMode && !isDisabled ? "bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white hover:shadow-[0_0_20px_rgba(79,70,229,0.5)] hover:-translate-y-0.5" : ""}
          ${!activeSkillMode && isDisabled ? "bg-slate-700/50 text-slate-500 cursor-not-allowed border border-slate-600/30" : ""}
        `}
      >
        {activeSkillMode
          ? "Pilih Target di Papan..."
          : playerState.skillUsedThisTurn
            ? "Ultimate Rule: Limit Tercapai"
            : isCooldown
              ? `Cooldown (${selectedPiece.cooldown} Turn)`
              : noEnergy
                ? "Energy Tidak Cukup"
                : "Gunakan Skill"}
      </button>
    </div>
  );
};
