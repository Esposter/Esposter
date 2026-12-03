import type { PhaserEvents } from "#src/models/phaser/PhaserEvents";
import type { PhaserNotifications } from "#src/models/phaser/PhaserNotifications";

import { phaserEventEmitter } from "#src/services/phaser/phaserEventEmitter";

// A notification to whoever is waiting for it, which may be no one: that the emit is allowed to go unheard is what this
// Name says at the call site
export const notifyPhaser = <TEvent extends keyof PhaserNotifications>(
  event: TEvent,
  ...args: Parameters<PhaserEvents[TEvent]>
) => {
  phaserEventEmitter.emit(event, ...args);
};
