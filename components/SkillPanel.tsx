import { Piece, PieceType, PlayerState } from "@/types";
import { SKILLS } from "@/lib/constants";
import { PieceIcon } from "./PieceIcon";
import { useLang } from "@/lib/i18n";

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
  const { t } = useLang();
  if (!selectedPiece)
    return (
      <section aria-labelledby="skill-title" className="bg-teak-2 border-2 border-bronze p-4 sm:p-5">
        <h2 id="skill-title" className="font-display text-2xl text-prada-pale">{t.skillsTitle}</h2>
        <p className="text-sm text-ivory-2 mt-1 mb-3">{t.selectPieceHint}</p>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-ivory-2 border-b border-teak-3">
              <th className="font-semibold py-1.5" scope="col">{t.pieceH}</th>
              <th className="font-semibold py-1.5" scope="col">{t.skillH}</th>
              <th className="font-semibold py-1.5 text-right" scope="col">{t.energyH}</th>
              <th className="font-semibold py-1.5 text-right" scope="col">{t.cooldownH}</th>
            </tr>
          </thead>
          <tbody>
            {ORDER.map((p) => (
              <tr key={p} className="border-b border-teak-3 last:border-0">
                <td className="py-1.5">
                  <span className="flex items-center gap-2">
                    <PieceIcon type={p} color="white" className="size-6" />
                    {t.piece[p]}
                  </span>
                </td>
                <td className="py-1.5 font-semibold text-ivory">{SKILLS[p].name}</td>
                <td className="py-1.5 text-right tabular-nums">{SKILLS[p].cost}</td>
                <td className="py-1.5 text-right tabular-nums">{SKILLS[p].cooldown}</td>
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
    ? t.notYourTurn
    : isCooldown
      ? t.cooldownLeft(selectedPiece.cooldown)
      : noEnergy
        ? t.needEnergy(skill.cost, playerState.energy)
        : null;

  return (
    <section aria-labelledby="skill-title" className="bg-teak-2 border-2 border-bronze p-3.5 sm:p-5 flex flex-col gap-2 sm:gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="skill-title" className="font-display text-2xl sm:text-3xl text-prada-pale leading-tight">{skill.name}</h2>
        <span className="text-sm text-ivory-2 shrink-0">
          {t.pieceOf(selectedPiece.type, selectedPiece.color)}
        </span>
      </div>

      <dl className="flex gap-5 text-sm">
        <div className="flex items-baseline gap-1.5 sm:block">
          <dt className="text-ivory-2">{t.energyH}</dt>
          <dd className="font-bold text-ivory tabular-nums sm:text-lg">{skill.cost}</dd>
        </div>
        <div className="flex items-baseline gap-1.5 sm:block">
          <dt className="text-ivory-2">{t.cooldownH}</dt>
          <dd className="font-bold text-ivory tabular-nums sm:text-lg">{t.turns(skill.cooldown)}</dd>
        </div>
      </dl>

      <p className="text-base leading-relaxed text-ivory max-w-[60ch]">{t.skillDesc[selectedPiece.type]}</p>

      {activeSkillMode ? (
        <div className="flex gap-2">
          <p className="flex-1 min-h-12 flex items-center justify-center px-3 border-2 border-dashed border-prada text-prada-pale font-bold text-center" role="status">
            {t.tapTarget}
          </p>
          <button
            type="button"
            onClick={onCancelSkill}
            className="min-h-12 px-4 border-2 border-bronze text-ivory font-bold hover:bg-teak-3"
          >
            {t.cancel}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onActivateSkill}
          disabled={isDisabled}
          className="min-h-12 w-full font-bold text-base tracking-wide bg-prada text-teak hover:bg-prada-2 active:translate-y-px disabled:bg-teak-3 disabled:text-ivory-2 disabled:cursor-not-allowed disabled:active:translate-y-0"
        >
          {reason ?? t.useSkill(skill.name)}
        </button>
      )}
    </section>
  );
};
