import { Music, Volume2, VolumeX } from "lucide-react";
import { useAudioSettings } from "@/hooks/useSound";
import { useLang } from "@/lib/i18n";

const btn =
  "min-h-11 px-3 flex items-center gap-2 border-2 text-sm font-semibold aria-pressed:border-prada aria-pressed:text-ivory border-teak-3 bg-teak text-ivory-2 hover:border-bronze";

export const AudioToggles = () => {
  const { sfx, music, setAudio } = useAudioSettings();
  const { t } = useLang();
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" aria-pressed={sfx} onClick={() => setAudio({ sfx: !sfx })} className={btn}>
        {sfx ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />} {t.sfx}
      </button>
      <button type="button" aria-pressed={music} onClick={() => setAudio({ music: !music })} className={btn}>
        <Music size={18} aria-hidden /> {t.music}
      </button>
    </div>
  );
};
