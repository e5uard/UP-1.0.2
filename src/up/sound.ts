let ctx: AudioContext | null = null;

function tone(freq: number, t: number, dur: number, gain = 0.03) {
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

export function arm() {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
}

export function play(kind: "act" | "take" | "read") {
  arm();
  if (kind === "act") tone(740, 0, 0.06, 0.035);
  if (kind === "take") {
    tone(523, 0, 0.07);
    tone(784, 0.08, 0.1, 0.028);
  }
  if (kind === "read") tone(494, 0, 0.05, 0.02);
  navigator.vibrate?.(8);
}
