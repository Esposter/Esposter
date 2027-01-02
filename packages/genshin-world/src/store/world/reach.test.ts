import { STANDING_REACH, STANDING_RECHECK_DISTANCE } from "#src/services/world/constants";
import { useWorldFrameStore } from "#src/store/session/frame";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldReachStore } from "#src/store/world/reach";
import { createIdleInputState } from "genshin-engine";
import { describe, expect, test } from "vitest";

describe(useWorldReachStore, () => {
  const FRAME = { delta: 0, elapsed: 0 };

  test("what stands in reach follows the player once they have gone a stretch", () => {
    expect.hasAssertions();

    startTestWorldSession();
    const worldFrameStore = useWorldFrameStore();
    const { stepFrame } = worldFrameStore;
    worldFrameStore.start(createIdleInputState, () => false);
    const worldReachStore = useWorldReachStore();
    const { checkIsInReach, start } = worldReachStore;
    const bodyPosition = { x: 0, z: 0 };
    start(() => bodyPosition);
    const checkIsEdgeInReach = () => checkIsInReach({ x: STANDING_REACH + STANDING_RECHECK_DISTANCE, z: 0 });
    bodyPosition.x = STANDING_RECHECK_DISTANCE;
    stepFrame(FRAME);
    const isInReachBefore = checkIsEdgeInReach();
    bodyPosition.x += 1;
    stepFrame(FRAME);

    expect(isInReachBefore).toBe(false);
    expect(checkIsEdgeInReach()).toBe(true);
  });
});
