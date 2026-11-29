import type { Types } from "phaser";

export interface SliderOptions {
  end: Types.Math.Vector2Like;
  // Called with the new value only when a drag changes it, never for a value set through the slider
  onValueChange: (value: number) => void;
  start: Types.Math.Vector2Like;
  value: number;
}
