import type { ArrivalQueue } from "#src/models/world/ArrivalQueue";
import type { ArrivalWork } from "#src/models/world/ArrivalWork";
import type { Ref } from "vue";

import { ARRIVAL_FRAME_MS } from "#src/services/constants";
import { runArrivalWork } from "#src/services/world/runArrivalWork";
import { ref } from "vue";
import { useSceneFrame } from "vue-threejs-headless";

// The work arriving regions bring, done in the order it came, one piece a frame, so a region comes in without holding a
// Frame up. Until the world is shown nothing moves to be held up, so each is done whole as it comes
export const useArrivalQueue = (isWorldReady: Readonly<Ref<boolean>>) => {
  const works: ArrivalWork[] = [];
  // Whether all that arrived is built, true only from a frame that began with nothing left to do, so what a work gives
  // Vue to act on has been queued by then as well
  const isArrivalSettled = ref(true);
  // The frame after a work's last piece does none, since it is the first to draw what the work brought
  let isResting = false;
  useSceneFrame(() => {
    if (isResting) {
      isResting = false;
      return;
    }
    // Taken off before it is done, so one that throws is dropped rather than holding up the rest
    const work = works.shift();
    if (!work) isArrivalSettled.value = true;
    else if (work(performance.now() + ARRIVAL_FRAME_MS)) works.unshift(work);
    else isResting = true;
  });
  const arrivalQueue: ArrivalQueue = {
    add: (work) => {
      if (!isWorldReady.value) {
        runArrivalWork(work);
        return;
      }
      works.push(work);
      isArrivalSettled.value = false;
    },
  };
  return { arrivalQueue, isArrivalSettled };
};
