import { SKILLS } from "@/lib/constants";
import { useLang } from "@/lib/i18n";
import type { PieceType } from "@/types";

/** Panduan singkat aturan, dibungkus <details> agar bisa dibuka-tutup. */
export const HowToPlay = () => {
  const { t } = useLang();
  return (
    <details className="bg-teak border-2 border-teak-3 open:border-bronze">
      <summary className="min-h-11 px-4 flex items-center cursor-pointer font-bold text-ivory">{t.howTo}</summary>
      <div className="px-4 pb-4 text-sm text-ivory-2 space-y-3">
        <ul className="list-disc pl-5 space-y-1">
          {t.howToRules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <table className="w-full text-left">
          <caption className="sr-only">{t.skillList}</caption>
          <thead className="text-ivory">
            <tr>
              <th className="py-1 pr-2">{t.pieceH}</th>
              <th className="py-1 pr-2">{t.skillH}</th>
              <th className="py-1 pr-2 tabular-nums">
                {t.energyH} / {t.cooldownH}
              </th>
            </tr>
          </thead>
          <tbody>
            {(Object.keys(SKILLS) as PieceType[]).map((p) => (
              <tr key={p} className="border-t border-teak-3 align-top">
                <td className="py-1.5 pr-2 text-ivory">{t.piece[p]}</td>
                <td className="py-1.5 pr-2">
                  <span className="font-semibold text-prada">{SKILLS[p].name}</span>
                  <span className="block">{t.skillDesc[p]}</span>
                </td>
                <td className="py-1.5 pr-2 tabular-nums whitespace-nowrap">
                  {SKILLS[p].cost} / {SKILLS[p].cooldown}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
};
