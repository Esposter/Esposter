import type { Monster } from "#shared/models/dungeons/monster/Monster";
import type { Direction, Position } from "grid-engine-headless";

// What is sent to a game object that is mounted when it is sent: an emit nothing hears is a bug, so these go through
// `sendPhaserCommand`, which refuses to lose one
export interface PhaserCommands {
  levelUp: (monster: Monster, onComplete: () => void) => void;
  levelUpComplete: () => void;
  playerTeleport: (position: Position, direction?: Direction) => void;
}
