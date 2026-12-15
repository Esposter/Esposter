import type { GadgetRow } from "#src/models/gadget/GadgetRow";
import type { PuzzlePlace } from "#src/models/puzzle/PuzzlePlace";

import { useWorldGadgets } from "#src/composables/world/session/useWorldGadgets";
import { GadgetKind } from "#src/models/gadget/GadgetKind";
import { PuzzleKind } from "#src/models/puzzle/PuzzleKind";
import { RegionId } from "#src/models/shared/RegionId";
import { QUICK_SWAP_HOLD_SECONDS } from "#src/services/gadget/constants";
import { readGadgetRows } from "#src/services/gadget/readGadgetRows";
import { EMPTY_INVENTORY, EMPTY_WALLET } from "#src/services/inventory/constants";
import { flushReads } from "#src/services/shared/flushReads.test";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { createIdleInputState } from "genshin-engine";
import { Object3D } from "three";
import { describe, expect, test, vi } from "vitest";
import { shallowRef } from "vue";

vi.mock(import("#src/services/gadget/readGadgetRows"));

describe(useWorldGadgets, () => {
  const epoch = Temporal.Instant.fromEpochMilliseconds(0);
  const GADGET: GadgetRow = {
    cooldownGroup: 3,
    cooldownOnFailSeconds: 5,
    cooldownSeconds: 30,
    gatherItemId: 0,
    id: 1001,
    isEquipable: true,
    kind: GadgetKind.Detector,
    maxCountByPlayer: 0,
    maxCountInScene: 0,
    maxPoints: 0,
    region: "",
  };
  const position = { x: 0, z: 0 };
  // A press shorter than the quick swap's hold, held for one frame and released on the next
  const tap = (stepQuickUse: ReturnType<typeof useWorldGadgets>["stepQuickUse"]) => {
    const seconds = QUICK_SWAP_HOLD_SECONDS / 2;
    stepQuickUse({ isActive: true, isHeld: true, now: epoch, position, seconds });
    return stepQuickUse({ isActive: true, isHeld: false, now: epoch, position, seconds });
  };

  test("z reports the equipped gadget as used once, and nothing while its cooldown runs", async () => {
    expect.hasAssertions();

    vi.mocked(readGadgetRows).mockResolvedValue([GADGET]);
    startTestWorldSession(
      {},
      { inventory: { ...EMPTY_INVENTORY, equippedGadgetItemId: GADGET.id }, wallet: { ...EMPTY_WALLET } },
    );
    const { stepQuickUse } = useWorldGadgets({
      characterBody: new Object3D(),
      getRegionChestPlaces: () => [],
      getRegionIdAt: () => "",
      getRegionPuzzlePlaces: () => [],
      inputState: createIdleInputState(),
      openedChestIds: shallowRef(new Set()),
      placeUsedGadget: () => {},
      settledSeelieIds: shallowRef(new Set()),
    });
    await flushReads();

    expect(tap(stepQuickUse)).toStrictEqual(GADGET);
    expect(tap(stepQuickUse)).toBeUndefined();
  });

  test("a Seelie detector points to the nearest unsettled Seelie of the region the player stands in", async () => {
    expect.hasAssertions();

    const seelie: PuzzlePlace = { id: "id", kind: PuzzleKind.Seelie, position: { x: 10, z: 10 } };
    vi.mocked(readGadgetRows).mockResolvedValue([GADGET]);
    startTestWorldSession(
      {},
      { inventory: { ...EMPTY_INVENTORY, equippedGadgetItemId: GADGET.id }, wallet: { ...EMPTY_WALLET } },
    );
    const { detectorTarget, stepQuickUse } = useWorldGadgets({
      characterBody: new Object3D(),
      getRegionChestPlaces: () => [],
      getRegionIdAt: () => RegionId.Mondstadt,
      getRegionPuzzlePlaces: (regionId) => (regionId === RegionId.Mondstadt ? [seelie] : []),
      inputState: createIdleInputState(),
      openedChestIds: shallowRef(new Set()),
      placeUsedGadget: () => {},
      settledSeelieIds: shallowRef(new Set()),
    });
    await flushReads();

    tap(stepQuickUse);

    expect(detectorTarget.value).toBe(seelie);
  });
});
