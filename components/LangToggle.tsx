import { Languages } from "lucide-react";
import { useLang, type Lang } from "@/lib/i18n";

const btn =
  "min-h-11 px-3 border-2 text-sm font-bold aria-pressed:border-prada aria-pressed:bg-rancak aria-pressed:text-ivory border-teak-3 bg-teak text-ivory-2 hover:border-bronze";

export const LangToggle = () => {
  const { lang, t, setLang } = useLang();
  return (
    <div role="group" aria-label={t.language} className="flex items-center gap-1">
      <Languages size={18} className="text-prada mr-1" aria-hidden />
      {(["id", "en"] as Lang[]).map((l) => (
        <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => setLang(l)} className={btn}>
          {l === "id" ? "Indonesia" : "English"}
        </button>
      ))}
    </div>
  );
};
