// @vitest-environment nuxt
import type { GridEngine } from "grid-engine-headless";

import { NpcId } from "#shared/generated/tiled/propertyTypes/enum/NpcId";
import { MovementPattern } from "#src/models/dungeons/npc/MovementPattern";
import { CharacterId } from "#src/models/dungeons/scene/world/CharacterId";
import { Npc } from "#src/models/dungeons/scene/world/Npc";
import { moveNpcs } from "#src/services/dungeons/scene/world/moveNpcs";
import { useNpcStore } from "#src/store/dungeons/world/npc";
import { ID_SEPARATOR } from "@esposter/shared";
import { GridEngineErrorKind } from "grid-engine-headless";
import { err, ok } from "neverthrow";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, test, vi } from "vitest";

const getGridEngine = (checkIsMoveAccepted: () => boolean) =>
  ({
    checkHasCharacter: () => true,
    checkIsBlocked: () => false,
    move: (id: string) =>
      checkIsMoveAccepted() ? ok(undefined) : err({ id, kind: GridEngineErrorKind.UnknownCharacter }),
  }) as unknown as GridEngine;

describe(moveNpcs, () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    const npcStore = useNpcStore();
    const { getSlice } = npcStore;
    const npc = new Npc({
      id: `${CharacterId.Npc}${ID_SEPARATOR}${NpcId.John}`,
      movementPattern: MovementPattern.Clockwise,
      name: NpcId.John,
      path: { 0: { x: 2, y: 2 }, 1: { x: 3, y: 2 } },
    });
    getSlice().initializeCursorPaginationData({ items: [npc], nextCursor: "" });
  });

  test("a patrol advances once the engine takes the step", () => {
    expect.hasAssertions();

    const npcStore = useNpcStore();
    const { items } = storeToRefs(npcStore);
    moveNpcs(getGridEngine(() => true));

    expect(items.value.map(({ pathIndex }) => pathIndex)).toStrictEqual([1]);
  });

  test("a step the engine refuses is reported and tried again, so the patrol never skips a tile", () => {
    expect.hasAssertions();

    const consoleError = vi.spyOn(console, "error").mockReturnValue(undefined);
    const npcStore = useNpcStore();
    const { items } = storeToRefs(npcStore);
    let isMoveAccepted = false;
    const gridEngine = getGridEngine(() => isMoveAccepted);
    moveNpcs(gridEngine);

    expect(items.value.map(({ pathIndex }) => pathIndex)).toStrictEqual([0]);
    expect(consoleError).toHaveBeenCalledTimes(1);

    isMoveAccepted = true;
    moveNpcs(gridEngine);

    expect(items.value.map(({ pathIndex }) => pathIndex)).toStrictEqual([1]);
  });
});
