import { useWorldTeleportPlacement } from "#src/composables/world/session/useWorldTeleportPlacement";
import { useWorldMapStore } from "#src/store/world/map";
import { createPinia, setActivePinia } from "pinia";
import { assert, describe, expect, onTestFinished, test } from "vitest";
import { effectScope, nextTick, shallowRef } from "vue";

describe(useWorldTeleportPlacement, () => {
  const pose = { heightOffset: 0, point: { x: 1, z: 2 }, yaw: 0 };

  // A trip already covered, placed and settled, its screen still mounted at full progress
  const createSettledTrip = async () => {
    setActivePinia(createPinia());
    const worldMapStore = useWorldMapStore();
    const scope = effectScope();
    onTestFinished(() => {
      scope.stop();
    });
    const placement = scope.run(() =>
      useWorldTeleportPlacement({ character: shallowRef<null>(null), windrise: shallowRef<null>(null) }),
    );
    assert.exists(placement);
    worldMapStore.jumpPose = pose;
    await nextTick();
    placement.placeTeleport();
    placement.liftTeleport();
    return { placement, worldMapStore };
  };

  test("a second trip starts at zero before the loading screen covers the view", async () => {
    expect.hasAssertions();

    const { placement, worldMapStore } = await createSettledTrip();

    expect(worldMapStore.jumpPose).toBeUndefined();
    expect(placement.teleportProgress.value).toBe(1);

    worldMapStore.jumpPose = pose;

    expect(placement.teleportProgress.value).toBe(0);
  });

  test("another trip starts before the screen leaves", async () => {
    expect.hasAssertions();

    const { placement, worldMapStore } = await createSettledTrip();
    worldMapStore.jumpPose = pose;
    // The screen is still mounted and will not enter a second time, so the next frame places the character
    placement.liftTeleport();

    expect(worldMapStore.jumpPose).toStrictEqual(pose);
    expect(placement.teleportProgress.value).toBe(0);

    placement.liftTeleport();

    expect(worldMapStore.jumpPose).toBeUndefined();
    expect(placement.teleportProgress.value).toBe(1);
  });

  test("a trip starts after the loading screen has begun to leave", async () => {
    expect.hasAssertions();

    const { placement, worldMapStore } = await createSettledTrip();
    placement.leaveTeleport();
    worldMapStore.jumpPose = pose;
    placement.liftTeleport();
    placement.liftTeleport();

    expect(worldMapStore.jumpPose).toStrictEqual(pose);
    expect(placement.teleportProgress.value).toBe(0);

    placement.placeTeleport();
    placement.liftTeleport();

    expect(worldMapStore.jumpPose).toBeUndefined();
  });
});
