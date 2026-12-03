import type { PhaserCommands } from "#src/models/phaser/PhaserCommands";
import type { PhaserEvents } from "#src/models/phaser/PhaserEvents";

import { phaserEventEmitter } from "#src/services/phaser/phaserEventEmitter";
import { NotInitializedError } from "@esposter/shared";

// A command to a game object that must be mounted: an emit with no handler returns false and nothing else, so a
// Command that finds none is thrown rather than lost
export const sendPhaserCommand = <TEvent extends keyof PhaserCommands>(
  event: TEvent,
  ...args: Parameters<PhaserEvents[TEvent]>
) => {
  if (!phaserEventEmitter.emit(event, ...args)) throw new NotInitializedError(`The handler of ${event}`);
};
