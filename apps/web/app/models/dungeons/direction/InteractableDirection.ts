import { Direction } from "grid-engine-headless";

export const InteractableDirection = {
  Down: Direction.Down,
  Left: Direction.Left,
  Right: Direction.Right,
  Up: Direction.Up,
} as const;
export type InteractableDirection = (typeof InteractableDirection)[keyof typeof InteractableDirection];
