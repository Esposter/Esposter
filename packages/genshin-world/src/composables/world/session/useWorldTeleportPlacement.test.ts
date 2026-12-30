import type WorldCharacter from "#src/components/World/Character/Index.vue";
import type WorldWindrise from "#src/components/World/Windrise/Index.vue";

import { useWorldTeleportPlacement } from "#src/composables/world/session/useWorldTeleportPlacement";
import { useWorldMapStore } from "#src/store/world/map";
import { createPinia, setActivePinia } from "pinia";
import { assert, describe, expect, onTestFinished, test, vi } from "vitest";
import { effectScope, nextTick, shallowReactive, shallowRef } from "vue";

describe(useWorldTeleportPlacement, () => {
  const pose = { heightOffset: 0, point: { x: 1, z: 2 }, yaw: 0 };

  // A trip already covered, placed and settled, its screen still mounted at full progress
  const createSettledTrip = async (
    character: null | Pick<InstanceType<typeof WorldCharacter>, "place"> = null,
    windrise: null | Pick<InstanceType<typeof WorldWindrise>, "isArrivalSettled" | "regionDataProgress"> = null,
  ) => {
    setActivePinia(createPinia());
    const worldMapStore = useWorldMapStore();
    const scope = effectScope();
    onTestFinished(() => {
      scope.stop();
    });
    const placement = scope.run(() =>
      useWorldTeleportPlacement({ character: shallowRef(character), windrise: shallowRef(windrise) }),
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

  test("the character is placed on the land it jumped to only once all that arrived there is built", async () => {
    expect.hasAssertions();

    const place = vi.fn<InstanceType<typeof WorldCharacter>["place"]>();
    const windrise = shallowReactive({ isArrivalSettled: false, regionDataProgress: 1 });
    const { placement, worldMapStore } = await createSettledTrip({ place }, windrise);
    const placedCount = place.mock.calls.length;
    const heldPose = worldMapStore.jumpPose;
    windrise.isArrivalSettled = true;
    placement.liftTeleport();

    expect({ heldPose, placedCount }).toStrictEqual({ heldPose: pose, placedCount: 1 });
    expect(place).toHaveBeenCalledTimes(2);
    expect(worldMapStore.jumpPose).toBeUndefined();
  });
});
