import { Piece, PieceType, PlayerState } from "@/types";
import { SKILLS } from "@/lib/constants";
import { PieceIcon } from "./PieceIcon";
import { PIECE_NAME_ID } from "@/utils/actions";

interface SkillPanelProps {
  playerState: PlayerState;
  selectedPiece: Piece | null;
  activeSkillMode: boolean;
  canAct: boolean;
  onActivateSkill: () => void;
  onCancelSkill: () => void;
}

const ORDER: PieceType[] = ["pawn", "knight", "bishop", "rook", "queen", "king"];

export const SkillPanel = ({
  playerState,
  selectedPiece,
  activeSkillMode,
  canAct,
  onActivateSkill,
  onCancelSkill,
}: SkillPanelProps) => {
  if (!selectedPiece)
    return (
      <section aria-labelledby="skill-title" className="bg-teak-2 border-2 border-bronze p-4 sm:p-5">
        <h2 id="skill-title" className="font-display text-2xl text-prada-pale">Daftar Skill</h2>
        <p className="text-sm text-ivory-2 mt-1 mb-3">Pilih bidakmu untuk melihat dan memakai skill-nya.</p>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-ivory-2 border-b border-teak-3">
              <th className="font-semibold py-1.5" scope="col">Bidak</th>
              <th className="font-semibold py-1.5" scope="col">Skill</th>
              <th className="font-semibold py-1.5 text-right" scope="col">Energi</th>
              <th className="font-semibold py-1.5 text-right" scope="col">Jeda</th>
            </tr>
          </thead>
          <tbody>
            {ORDER.map((t) => (
              <tr key={t} className="border-b border-teak-3 last:border-0">
                <td className="py-1.5">
                  <span className="flex items-center gap-2">
                    <PieceIcon type={t} color="white" className="size-6" />
                    {PIECE_NAME_ID[t]}
                  </span>
                </td>
                <td className="py-1.5 font-semibold text-ivory">{SKILLS[t].name}</td>
                <td className="py-1.5 text-right tabular-nums">{SKILLS[t].cost}</td>
                <td className="py-1.5 text-right tabular-nums">{SKILLS[t].cooldown}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    );

  const skill = SKILLS[selectedPiece.type];
  const isCooldown = selectedPiece.cooldown > 0;
  const noEnergy = playerState.energy < skill.cost;
  const isDisabled = !canAct || isCooldown || noEnergy;
  const reason = !canAct
    ? "Bukan giliranmu"
    : isCooldown
      ? `Jeda ${selectedPiece.cooldown} giliran lagi`
      : noEnergy
        ? `Butuh ${skill.cost} energi, kamu punya ${playerState.energy}`
        : null;

  return (
    <section aria-labelledby="skill-title" className="bg-teak-2 border-2 border-bronze p-3.5 sm:p-5 flex flex-col gap-2 sm:gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="skill-title" className="font-display text-2xl sm:text-3xl text-prada-pale leading-tight">{skill.name}</h2>
        <span className="text-sm text-ivory-2 shrink-0">
          {PIECE_NAME_ID[selectedPiece.type]} {selectedPiece.color === "white" ? "Putih" : "Hitam"}
        </span>
      </div>

      <dl className="flex gap-5 text-sm">
        <div className="flex items-baseline gap-1.5 sm:block">
          <dt className="text-ivory-2">Energi</dt>
          <dd className="font-bold text-ivory tabular-nums sm:text-lg">{skill.cost}</dd>
        </div>
        <div className="flex items-baseline gap-1.5 sm:block">
          <dt className="text-ivory-2">Jeda</dt>
          <dd className="font-bold text-ivory tabular-nums sm:text-lg">{skill.cooldown} giliran</dd>
        </div>
      </dl>

      <p className="text-base leading-relaxed text-ivory max-w-[60ch]">{skill.description}</p>

      {activeSkillMode ? (
        <div className="flex gap-2">
          <p className="flex-1 min-h-12 flex items-center justify-center px-3 border-2 border-dashed border-prada text-prada-pale font-bold text-center" role="status">
            Ketuk target di papan
          </p>
          <button
            type="button"
            onClick={onCancelSkill}
            className="min-h-12 px-4 border-2 border-bronze text-ivory font-bold hover:bg-teak-3"
          >
            Batal
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onActivateSkill}
          disabled={isDisabled}
          className="min-h-12 w-full font-bold text-base tracking-wide bg-prada text-teak hover:bg-prada-2 active:translate-y-px disabled:bg-teak-3 disabled:text-ivory-2 disabled:cursor-not-allowed disabled:active:translate-y-0"
        >
          {reason ?? `Gunakan ${skill.name}`}
        </button>
      )}
    </section>
  );
};
