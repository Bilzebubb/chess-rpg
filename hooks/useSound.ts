import { useCallback } from "react";

// Tipe disesuaikan dengan mekanik Skill Chess
type SoundType = "move" | "capture" | "skill" | "error" | "buff";

export const useSound = () => {
  const playSound = useCallback((type: SoundType) => {
    try {
      let fileName: string = type;

      // Logika variasi suara langkah (Sangat bagus!)
      if (type === "move") {
        const randomNum = Math.floor(Math.random() * 4) + 1;
        fileName = `move${randomNum}`;
      }

      const audio = new Audio(`/sounds/${fileName}.mp3`);
      audio.volume = 0.6;

      audio.play().catch(() => {});
    } catch {
      console.warn("Audio system not ready");
    }
  }, []);

  return { playSound };
};
