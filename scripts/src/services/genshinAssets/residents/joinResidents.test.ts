import { joinResidents } from "#src/services/genshinAssets/residents/joinResidents";
import { RegionId } from "genshin-world/definitions";
import { describe, expect, test } from "vitest";

describe(joinResidents, () => {
  const areaId = "a";
  const getAreaId = () => areaId;

  test("places each named, talking NPC once in a region, at the place of its first record there", () => {
    expect.hasAssertions();

    expect(
      joinResidents(
        [
          { npcId: 1002, position: { x: 1, z: 2 }, region: RegionId.Liyue, rotation: 0.5 },
          { npcId: 1002, position: { x: 9, z: 9 }, region: RegionId.Liyue, rotation: 0 },
          { npcId: 1005, position: { x: 3, z: 4 }, region: RegionId.Mondstadt, rotation: 0 },
        ],
        new Map([
          [1002, "101"],
          [1005, "102"],
        ]),
        new Map([[1002, 7]]),
        getAreaId,
        new Set(),
        new Map(),
      ),
    ).toStrictEqual({
      craftingBench: 0,
      noArea: 0,
      noName: 0,
      noTalk: 1,
      regions: new Map([
        [
          RegionId.Liyue,
          [{ areaId, day: { position: { x: 1, z: 2 }, rotation: 0.5 }, id: "1002", nameTextId: "101", talkId: "7" }],
        ],
      ]),
      repeated: 1,
    });
  });

  test("leaves out an NPC with no name", () => {
    expect.hasAssertions();

    expect(
      joinResidents(
        [{ npcId: 1002, position: { x: 1, z: 2 }, region: RegionId.Liyue, rotation: 0 }],
        new Map([[1002, ""]]),
        new Map([[1002, 7]]),
        getAreaId,
        new Set(),
        new Map(),
      ),
    ).toStrictEqual({ craftingBench: 0, noArea: 0, noName: 1, noTalk: 0, regions: new Map(), repeated: 0 });
  });

  test("leaves out an NPC no area is in reach of, and counts it", () => {
    expect.hasAssertions();

    expect(
      joinResidents(
        [{ npcId: 1002, position: { x: 1, z: 2 }, region: RegionId.Liyue, rotation: 0 }],
        new Map([[1002, "101"]]),
        new Map([[1002, 7]]),
        () => undefined,
        new Set(),
        new Map(),
      ),
    ).toStrictEqual({ craftingBench: 0, noArea: 1, noName: 0, noTalk: 0, regions: new Map(), repeated: 0 });
  });

  test("leaves out the NPC a crafting bench stands for, since a bench is an interaction point rather than a person", () => {
    expect.hasAssertions();

    expect(
      joinResidents(
        [
          { npcId: 1002, position: { x: 1, z: 2 }, region: RegionId.Liyue, rotation: 0 },
          { npcId: 1005, position: { x: 3, z: 4 }, region: RegionId.Liyue, rotation: 0.25 },
        ],
        new Map([
          [1002, "101"],
          [1005, "102"],
        ]),
        new Map([
          [1002, 7],
          [1005, 8],
        ]),
        getAreaId,
        new Set([1002]),
        new Map(),
      ),
    ).toStrictEqual({
      craftingBench: 1,
      noArea: 0,
      noName: 0,
      noTalk: 0,
      regions: new Map([
        [
          RegionId.Liyue,
          [{ areaId, day: { position: { x: 3, z: 4 }, rotation: 0.25 }, id: "1005", nameTextId: "102", talkId: "8" }],
        ],
      ]),
      repeated: 0,
    });
  });

  test("keeps an NPC no crafting bench stands for, whatever the game's table says of it", () => {
    expect.hasAssertions();

    expect(
      joinResidents(
        [{ npcId: 1005, position: { x: 3, z: 4 }, region: RegionId.Liyue, rotation: 0.25 }],
        new Map([[1005, "102"]]),
        new Map([[1005, 8]]),
        getAreaId,
        new Set([1002]),
        new Map(),
      ),
    ).toStrictEqual({
      craftingBench: 0,
      noArea: 0,
      noName: 0,
      noTalk: 0,
      regions: new Map([
        [
          RegionId.Liyue,
          [{ areaId, day: { position: { x: 3, z: 4 }, rotation: 0.25 }, id: "1005", nameTextId: "102", talkId: "8" }],
        ],
      ]),
      repeated: 0,
    });
  });

  test("gives a resident with a night spot in the map that spot, and leaves a resident with none with only the day spot", () => {
    expect.hasAssertions();

    expect(
      joinResidents(
        [
          { npcId: 1002, position: { x: 1, z: 2 }, region: RegionId.Liyue, rotation: 0.5 },
          { npcId: 1005, position: { x: 3, z: 4 }, region: RegionId.Liyue, rotation: 0.25 },
        ],
        new Map([
          [1002, "101"],
          [1005, "102"],
        ]),
        new Map([
          [1002, 7],
          [1005, 8],
        ]),
        getAreaId,
        new Set(),
        new Map([[1002, { position: { x: 5, z: 6 }, rotation: 0.75 }]]),
      ),
    ).toStrictEqual({
      craftingBench: 0,
      noArea: 0,
      noName: 0,
      noTalk: 0,
      regions: new Map([
        [
          RegionId.Liyue,
          [
            {
              areaId,
              day: { position: { x: 1, z: 2 }, rotation: 0.5 },
              id: "1002",
              nameTextId: "101",
              night: { position: { x: 5, z: 6 }, rotation: 0.75 },
              talkId: "7",
            },
            { areaId, day: { position: { x: 3, z: 4 }, rotation: 0.25 }, id: "1005", nameTextId: "102", talkId: "8" },
          ],
        ],
      ]),
      repeated: 0,
    });
  });
});
