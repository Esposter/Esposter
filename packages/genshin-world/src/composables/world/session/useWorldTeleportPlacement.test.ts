import { useWorldTeleportPlacement } from "#src/composables/world/session/useWorldTeleportPlacement";
import { useWorldMapStore } from "#src/store/world/map";
import { createPinia, setActivePinia } from "pinia";
import { describe, expect, onTestFinished, test } from "vitest";
import { effectScope, nextTick, shallowRef } from "vue";

describe(useWorldTeleportPlacement, () => {
  test("a second trip starts at zero before the loading screen covers the view", async () => {
    expect.hasAssertions();

    setActivePinia(createPinia());
    const worldMapStore = useWorldMapStore();
    const scope = effectScope();
    onTestFinished(() => {
      scope.stop();
    });
    const placement = scope.run(() =>
      useWorldTeleportPlacement({ character: shallowRef<null>(null), windrise: shallowRef<null>(null) }),
    );
    const pose = { heightOffset: 0, point: { x: 1, z: 2 }, yaw: 0 };
    worldMapStore.jumpPose = pose;
    await nextTick();
    placement?.placeTeleport();
    placement?.liftTeleport();

    expect(worldMapStore.jumpPose).toBeUndefined();
    expect(placement?.teleportProgress.value).toBe(1);

    worldMapStore.jumpPose = pose;
    await nextTick();

    expect(placement?.teleportProgress.value).toBe(0);

    // Vue batched the two changes. The loading screen is still mounted and will not enter a second time.
    placement?.liftTeleport();

    expect(worldMapStore.jumpPose).toStrictEqual(pose);
    expect(placement?.teleportProgress.value).toBe(0);

    placement?.liftTeleport();

    expect(worldMapStore.jumpPose).toBeUndefined();
    expect(placement?.teleportProgress.value).toBe(1);

    // Once a leave has started, a later trip must wait for the next cover before consuming a frame's progress.
    placement?.leaveTeleport();
    worldMapStore.jumpPose = pose;
    await nextTick();
    placement?.liftTeleport();
    placement?.liftTeleport();

    expect(worldMapStore.jumpPose).toStrictEqual(pose);
    expect(placement?.teleportProgress.value).toBe(0);

    placement?.placeTeleport();
    placement?.liftTeleport();

    expect(worldMapStore.jumpPose).toBeUndefined();
  });
});
