import { useEffect, useSyncExternalStore } from "react";
import { getAudioSettings, getServerAudioSettings, initAudio, playSound, setAudioSettings, subscribeAudio } from "@/lib/audio";

export const useSound = () => {
  useEffect(() => initAudio(), []);
  return { playSound };
};

export const useAudioSettings = () => {
  const settings = useSyncExternalStore(subscribeAudio, getAudioSettings, getServerAudioSettings);
  return { ...settings, setAudio: setAudioSettings };
};
