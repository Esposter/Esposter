import { useWorldCampsStore } from "#src/store/encounters/camps";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { storeToRefs } from "pinia";
import { describe, expect, test } from "vitest";

describe(useWorldCampsStore, () => {
  test("keeps a camp cleared again once", () => {
    expect.hasAssertions();

    const { events } = startTestWorldSession();
    const worldCampsStore = useWorldCampsStore();
    const { start } = worldCampsStore;
    const { clearedCamps } = storeToRefs(worldCampsStore);
    start([]);
    const camp = { id: "id", position: { x: 1, z: 2 } };

    events.emit("clearCamp", camp);
    events.emit("clearCamp", camp);

    expect(clearedCamps.value).toStrictEqual([camp]);
  });
});
