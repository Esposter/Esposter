import type { GameObjects } from "phaser";

export interface VirtualJoystickOptions {
  base: GameObjects.Components.Transform;
  // How far the thumb moves from the centre before a direction is pressed, so a resting finger presses nothing
  deadZone: number;
  radius: number;
  thumb: GameObjects.Components.Transform;
}
