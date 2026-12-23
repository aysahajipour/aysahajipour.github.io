/** Interface sounds, synthesised with Web Audio: no files to download. The visitor's choice is kept in localStorage. */
const KEY = "site-sound";
let audio: AudioContext | null = null;

export function soundEnabled() {
  try { return localStorage.getItem(KEY) !== "off"; } catch { return true; }
}
export function setSoundEnabled(on: boolean) {
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch {}
}

function blip(from: number, to: number, at: number, length: number, volume: number) {
  if (!audio) return;
  const start = audio.currentTime + at;
  const tone = audio.createOscillator();
  const gain = audio.createGain();
  tone.type = "triangle";
  tone.frequency.setValueAtTime(from, start);
  tone.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(.0001, start + length);
  tone.connect(gain).connect(audio.destination);
  tone.start(start);
  tone.stop(start + length);
}

/** Call from a click handler: browsers only allow sound after the visitor has interacted with the page. */
export function playClick(kind: "tick" | "switch") {
  try {
    audio ??= new AudioContext();
    void audio.resume();
    if (kind === "tick") blip(1900, 700, 0, .035, .05);
    else { blip(900, 700, 0, .03, .045); blip(1500, 1200, .045, .035, .045); }
  } catch {}
}
