let ctx: AudioContext | null = null;
let armed = false;

function tone(freq: number, t: number, dur: number, gain = 0.035) {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "triangle";
  o.frequency.value = freq;
  g.gain.setValueAtTime(gain, ctx.currentTime + t);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + dur);
  o.connect(g);
  g.connect(ctx.destination);
  o.start(ctx.currentTime + t);
  o.stop(ctx.currentTime + t + dur);
}

const patterns = {
  depth: () => {
    tone(523, 0, 0.08);
    tone(659, 0.07, 0.12, 0.028);
  },
  open: () => {
    tone(494, 0, 0.05, 0.022);
    tone(659, 0.06, 0.09, 0.018);
  },
  mark: () => tone(740, 0, 0.06, 0.04),
  pin: () => {
    tone(880, 0, 0.06);
    tone(660, 0.08, 0.1);
  },
  drop: () => {
    tone(392, 0, 0.07, 0.03);
    tone(294, 0.06, 0.12, 0.02);
  },
  branch: () => tone(392, 0, 0.1, 0.04),
  keep: () => tone(988, 0, 0.05, 0.02),
};

export function feel(kind: keyof typeof patterns) {
  try {
    if (!ctx) ctx = new AudioContext();
    const play = () => patterns[kind]();
    if (ctx.state === "suspended") void ctx.resume().then(play);
    else play();
  } catch {
    /* autoplay */
  }
  const vibe = kind === "pin" ? [8, 36, 10] : kind === "drop" ? [6, 20, 8] : kind === "open" ? 10 : kind === "depth" ? 14 : kind === "mark" ? 12 : 8;
  navigator.vibrate?.(vibe);
}

export function arm() {
  if (armed) return;
  armed = true;
  window.addEventListener("pointerdown", () => {
    if (!ctx) ctx = new AudioContext();
    void ctx.resume();
  });
}
