// Suara sintetis Web Audio bernuansa gamelan: efek dan musik latar dibuat langsung di browser, tanpa file.
import type { SoundType } from "@/utils/actions";

export type AudioSettings = { sfx: boolean; music: boolean };
const KEY = "skillChessAudio";
const DEFAULTS: AudioSettings = { sfx: true, music: true };
let settings = DEFAULTS;
let loaded = false;
const listeners = new Set<() => void>();

export const getAudioSettings = () => {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    try {
      settings = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
    } catch {
      /* setelan rusak atau penyimpanan diblokir: pakai bawaan */
    }
  }
  return settings;
};
export const getServerAudioSettings = () => DEFAULTS;
export const subscribeAudio = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export const setAudioSettings = (patch: Partial<AudioSettings>) => {
  settings = { ...getAudioSettings(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* penyimpanan diblokir: setelan berlaku sampai halaman ditutup */
  }
  listeners.forEach((l) => l());
  if (settings.music) {
    ensureContext();
    startMusic();
  } else stopMusic();
};

let ctx: AudioContext | null = null;
let sfxBus: GainNode;
let musicBus: GainNode;
let noiseBuf: AudioBuffer;
const MUSIC_VOL = 0.32;

const ensureContext = () => {
  if (!ctx) {
    ctx = new AudioContext();
    const master = ctx.createDynamicsCompressor();
    master.connect(ctx.destination);
    // Gema pendek agar terdengar seperti di pendopo, bukan di ruang hampa
    const delay = ctx.createDelay();
    delay.delayTime.value = 0.13;
    const fb = ctx.createGain();
    fb.gain.value = 0.28;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    delay.connect(fb).connect(delay);
    delay.connect(wet).connect(master);
    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.7;
    musicBus = ctx.createGain();
    musicBus.gain.value = 0;
    for (const bus of [sfxBus, musicBus]) {
      bus.connect(master);
      bus.connect(delay);
    }
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
};

// Bilah logam: parsial tak harmonis yang meluruh lebih cepat di nada tinggi, ditambah
// pasangan nada yang sedikit selisih (ombak) agar berdenyut seperti gamelan sungguhan.
const strike = (
  out: AudioNode,
  freq: number,
  t: number,
  { dur = 1.2, vol = 0.3, partials = [1, 2.76, 5.4], beat = 2.5 } = {},
) => {
  const c = ctx!;
  partials.forEach((ratio, i) => {
    const g = c.createGain();
    const amp = vol / (i + 1) ** 1.6;
    const end = t + dur / (1 + i * 0.9);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    g.connect(out);
    for (const detune of beat ? [0, beat] : [0]) {
      const o = c.createOscillator();
      o.frequency.value = freq * ratio + detune;
      o.connect(g);
      o.start(t);
      o.stop(end + 0.05);
    }
  });
};

// Ketukan kayu/kulit: nada turun cepat + desis pendek (kendang, kentongan)
const knock = (out: AudioNode, freq: number, t: number, vol = 0.35, dur = 0.12, drop = 0.6) => {
  const c = ctx!;
  const o = c.createOscillator();
  o.type = "triangle";
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * drop, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);

  const n = c.createBufferSource();
  n.buffer = noiseBuf;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = freq * 3;
  f.Q.value = 2;
  const ng = c.createGain();
  ng.gain.setValueAtTime(vol * 0.5, t);
  ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
  n.connect(f).connect(ng).connect(out);
  n.start(t);
  n.stop(t + 0.05);
};

const gong = (out: AudioNode, t: number, vol = 0.5, freq = 62) =>
  strike(out, freq, t, { dur: 5.5, vol, partials: [1, 2.02, 2.92, 4.1], beat: 1.6 });

// Laras slendro, mendekati lima nada sama jarak per oktaf
const BASE = 277;
const SLENDRO: Record<number, number> = { 1: 0, 2: 1, 3: 2, 5: 3, 6: 4 };
const tone = (n: number, oct = 0) => BASE * 2 ** (SLENDRO[n] / 5 + oct);

export const playSound = (type: SoundType) => {
  if (!getAudioSettings().sfx || typeof window === "undefined") return;
  try {
    const c = ensureContext();
    const t = c.currentTime + 0.01;
    const out = sfxBus;
    switch (type) {
      case "move":
        knock(out, [520, 590, 660, 740][Math.floor(Math.random() * 4)], t);
        break;
      case "capture":
        knock(out, 150, t, 0.6, 0.22, 0.45);
        strike(out, tone(2, -1), t + 0.01, { dur: 0.9, vol: 0.35, partials: [1, 2.4, 4.2] });
        break;
      case "skill":
        [2, 3, 5, 6].forEach((n, i) => strike(out, tone(n, 1), t + i * 0.06, { dur: 0.9, vol: 0.18 }));
        break;
      case "buff":
        [1, 3, 5].forEach((n, i) => strike(out, tone(n, 1), t + i * 0.09, { dur: 1.4, vol: 0.18 }));
        strike(out, tone(1, 2), t + 0.3, { dur: 2, vol: 0.12, beat: 4 });
        break;
      case "check":
        strike(out, tone(6, -1), t, { dur: 1.8, vol: 0.4, partials: [1, 2.1, 3.3], beat: 3 });
        strike(out, tone(6, -1), t + 0.18, { dur: 1.2, vol: 0.25, partials: [1, 2.1], beat: 3 });
        break;
      case "gong":
        gong(out, t, 0.7);
        break;
      case "error":
        knock(out, 210, t, 0.3, 0.16, 0.8);
        knock(out, 198, t + 0.09, 0.25, 0.16, 0.8);
        break;
    }
  } catch {
    /* Web Audio tidak tersedia: game tetap jalan tanpa suara */
  }
};

// MUSIK LATAR: gending pendek generatif. Satu gongan = 16 ketukan balungan,
// dihiasi peking (dua kali lebih rapat, oktaf atas), kenong, kempul, dan gong di akhir.
const GONGAN = [
  [3, 5, 3, 2, 6, 5, 3, 2, 5, 3, 2, 1, 3, 2, 1, 6],
  [2, 1, 2, 6, 2, 1, 2, 6, 3, 3, 0, 0, 6, 5, 3, 2],
  [5, 6, 5, 3, 2, 3, 5, 6, 6, 5, 3, 2, 1, 2, 3, 5],
  [1, 1, 0, 0, 3, 2, 1, 6, 0, 6, 5, 3, 2, 3, 2, 1],
];
const BEAT = 0.85; // detik per ketukan balungan
let musicTimer: number | null = null;
let nextBeat = 0;
let beat = 0;
let gongan = GONGAN[0];

// Nada terakhir yang dibunyikan (untuk ketukan diam)
const sounding = (i: number) => {
  for (let k = i; k >= 0; k--) if (gongan[k]) return gongan[k];
  return gongan[15];
};

const playBeat = (i: number, t: number) => {
  const out = musicBus;
  const n = gongan[i];
  if (n) strike(out, tone(n), t, { dur: 1.6, vol: 0.2, partials: [1, 2.76, 5.4] });
  // Peking: nada ketukan ini lalu ketukan berikutnya, dua kali per ketukan
  const nxt = gongan[(i + 1) % 16] || sounding(i);
  strike(out, tone(sounding(i), 1), t, { dur: 0.5, vol: 0.06 });
  strike(out, tone(nxt, 1), t + BEAT / 2, { dur: 0.5, vol: 0.06 });
  if (i % 4 === 3) strike(out, tone(sounding(i), -1), t, { dur: 2.6, vol: 0.14, partials: [1, 2.3], beat: 1.2 }); // kenong
  if (i === 5 || i === 9 || i === 13) strike(out, tone(sounding(i), -1) * 0.75, t, { dur: 2, vol: 0.1, partials: [1, 2.2], beat: 1 }); // kempul
  if (i === 15) gong(out, t, 0.45);
  if (i % 2 === 1) knock(out, 180, t + BEAT / 2, 0.08, 0.1, 0.7); // kendang ringan
};

const tick = () => {
  const c = ctx!;
  // Tab sempat tidur: jangan jadwalkan tumpukan nada yang tertinggal
  if (nextBeat < c.currentTime - 0.1) nextBeat = c.currentTime + 0.05;
  while (nextBeat < c.currentTime + 0.4) {
    playBeat(beat, nextBeat);
    nextBeat += BEAT;
    beat = (beat + 1) % 16;
    if (beat === 0) gongan = GONGAN[Math.floor(Math.random() * GONGAN.length)];
  }
};

const startMusic = () => {
  if (!ctx || musicTimer !== null || !getAudioSettings().music) return;
  musicBus.gain.cancelScheduledValues(ctx.currentTime);
  musicBus.gain.setTargetAtTime(MUSIC_VOL, ctx.currentTime, 0.8);
  nextBeat = ctx.currentTime + 0.1;
  beat = 0;
  musicTimer = window.setInterval(tick, 120);
  tick();
};

const stopMusic = () => {
  if (musicTimer !== null) clearInterval(musicTimer);
  musicTimer = null;
  if (ctx) musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
};

let initialized = false;
/** Pasang sekali di sisi klien: browser baru mengizinkan suara setelah interaksi pertama. */
export const initAudio = () => {
  if (initialized) return;
  initialized = true;
  const unlock = () => {
    if (!getAudioSettings().music && !getAudioSettings().sfx) return;
    ensureContext();
    startMusic();
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };
  window.addEventListener("pointerdown", unlock);
  window.addEventListener("keydown", unlock);
  // Musik berhenti saat tab disembunyikan
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else ctx.resume().catch(() => {});
  });
};
