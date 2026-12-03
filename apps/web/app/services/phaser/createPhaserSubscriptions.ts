import type { PhaserEvents } from "#src/models/phaser/PhaserEvents";
import type { PhaserSubscriptions } from "#src/models/phaser/PhaserSubscriptions";

import { phaserEventEmitter } from "#src/services/phaser/phaserEventEmitter";
import { getResultAsync, getSynchronizedFunction, noop } from "@esposter/shared";

export const createPhaserSubscriptions = (): PhaserSubscriptions => {
  let unsubscribes: (() => void)[] = [];
  return {
    subscribe: <TEvent extends keyof PhaserEvents>(
      event: TEvent,
      listener: (...args: Parameters<PhaserEvents[TEvent]>) => Promise<void> | void,
    ) => {
      // The emitter drops what a listener returns, so a listener that rejects ends its chain here, logged, rather
      // Than as an unhandled rejection nobody reads
      /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: the emitter takes the event's own
         signature over a generic TEvent, which a function over the same parameters cannot be narrowed to */
      const terminatedListener = getSynchronizedFunction((...args: Parameters<PhaserEvents[TEvent]>) =>
        getResultAsync(async () => {
          await listener(...args);
        }).match(noop, console.error),
      ) as PhaserEvents[TEvent];
      phaserEventEmitter.on(event, terminatedListener);
      unsubscribes.push(() => {
        phaserEventEmitter.off(event, terminatedListener);
      });
    },
    unsubscribeAll: () => {
      for (const unsubscribe of unsubscribes) unsubscribe();
      unsubscribes = [];
    },
  };
};
