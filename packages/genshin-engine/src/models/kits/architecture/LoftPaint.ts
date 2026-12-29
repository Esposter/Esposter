import type { LoftShine } from "#src/models/kits/architecture/LoftShine";

// What a loft is drawn in: its colour, and that of its faces that look up where it holds one of its own, as snow lies
// On a ledge. A window or a lamp gives off its `glow`, in linear light, while the lamps are lit, and a crystal its
// `shine` at every hour
export interface LoftPaint {
  color: number;
  glow?: [red: number, green: number, blue: number] | undefined;
  shine?: LoftShine | undefined;
  upColor?: number | undefined;
}
