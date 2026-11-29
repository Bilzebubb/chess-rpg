import { useCallback } from "react";

import type { SoundType } from "@/utils/actions";

// Nama file di /public/sounds untuk tiap jenis suara
const FILES: Record<SoundType, string> = {
  move: "move",
  capture: "attack",
  skill: "skill",
  error: "error",
  buff: "levelup",
};

export const useSound = () => {
  const playSound = useCallback((type: SoundType) => {
    try {
      let fileName = FILES[type];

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
