import type { PhaserEvents } from "#src/models/phaser/PhaserEvents";

export interface PhaserSubscriptions {
  subscribe: <TEvent extends keyof PhaserEvents>(
    event: TEvent,
    listener: (...args: Parameters<PhaserEvents[TEvent]>) => Promise<void> | void,
  ) => void;
  unsubscribeAll: () => void;
}
