import type { RegionData } from "#src/models/world/RegionData";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { readRegionDataFile } from "#src/composables/readRegionDataFile.test";
import { DomainKind } from "#src/models/domains/DomainKind";
import { EnemyKindId } from "#src/models/enemy/EnemyKindId";
import { RegionIds } from "#src/models/shared/RegionId";
import { catalogueOutlinesSchema } from "#src/models/world/CatalogueOutlines";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { regionDataSchema } from "#src/models/world/RegionData";
import { readGameData } from "#src/services/data/readGameData";
import { readGameDataIndex } from "#src/services/data/readGameDataIndex";
import { readWeeklyBossDomains } from "#src/services/domains/readWeeklyBossDomains";
import { ENEMY_CAMP_REACH, ENEMY_CAPACITY } from "#src/services/enemy/constants";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { readResidentBodies } from "#src/services/resident/readResidentBodies";
import {
  MAX_CLEARED_CAMP_COUNT,
  MAX_ENEMY_RESPAWN_COUNT,
  MAX_UNLOCKED_LANDMARK_COUNT,
} from "#src/services/save/constants";
import {
  checkIsJumpKind,
  JUMP_LANDMARK_KINDS,
  REGION_LANDMARKS_SUFFIX,
  regionLandmarksSchema,
} from "#src/services/world/JumpLandmark";
import { parsePointLandmarkId } from "#src/services/world/parsePointLandmarkId";
import { RegionIdSkyMap } from "#src/services/world/RegionIdSkyMap";
import { jsonDateParse } from "@esposter/shared";
import { computeGroundDistance, fileByCell } from "genshin-engine";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { beforeAll, describe, expect, test } from "vitest";
import { z } from "zod";

const readEnemyKindIds = async (): Promise<Set<string>> =>
  new Set(Array.from((await readEnemyTables(GAME_DATA_LOCAL_BASE_URL)).enemyKindMap.keys(), String));

// The references no row of a published record holds, each with the place that names its id, so a failure names both
const findUnpublishedReferences = (
  references: readonly { id: string; source: string }[],
  publishedIds: ReadonlySet<string>,
): { id: string; source: string }[] => references.filter(({ id }) => !publishedIds.has(id));

describe("regionData", () => {
  const REGION_DIRECTORY = join(import.meta.dirname, "../../data/regions");
  let filenames: string[];
  let loadedRegions: RegionData[];

  beforeAll(async () => {
    // Exclude landmark files and provenance sidecars.
    filenames = (await readdir(REGION_DIRECTORY)).filter((filename) => /^[^.]+\.json$/u.test(filename));
    loadedRegions = await Promise.all(
      filenames.map(async (filename) =>
        regionDataSchema.parse(jsonDateParse(await readFile(join(REGION_DIRECTORY, filename), "utf8"))),
      ),
    );
  });

  test("no place stands more enemies than the draw holds", () => {
    expect.hasAssertions();

    const camps = loadedRegions.flatMap(({ enemyCamps }) => enemyCamps);
    const getNearCamps = fileByCell(camps, ({ members }) => {
      const xs = members.map(({ position }) => position.x);
      const zs = members.map(({ position }) => position.z);
      return {
        maxX: Math.max(...xs) + ENEMY_CAMP_REACH,
        maxZ: Math.max(...zs) + ENEMY_CAMP_REACH,
        minX: Math.min(...xs) - ENEMY_CAMP_REACH,
        minZ: Math.min(...zs) - ENEMY_CAMP_REACH,
      };
    });
    // A camp spawns whole once any one of its members is in reach, so each camp in reach counts all of its members
    const standingCounts = camps.flatMap(({ members }) =>
      members.map(({ position: centre }) =>
        getNearCamps(centre.x, centre.z)
          .filter((camp) =>
            camp.members.some(({ position }) => computeGroundDistance(position, centre) <= ENEMY_CAMP_REACH),
          )
          .reduce((total, camp) => total + camp.members.length, 0),
      ),
    );

    expect(Math.max(...standingCounts)).toBeLessThanOrEqual(ENEMY_CAPACITY);
  });

  test("every region file parses against its schema", () => {
    expect.hasAssertions();

    const regionIds = loadedRegions.map(({ id }) => id);

    expect(regionIds).toStrictEqual(filenames.map((filename) => filename.replace(/\.json$/u, "")));
  });

  test("one save can hold every cleared camp and a respawn time for every member", () => {
    expect.hasAssertions();

    const camps = loadedRegions.flatMap(({ enemyCamps }) => enemyCamps);
    const memberCount = camps.reduce((total, { members }) => total + members.length, 0);

    expect(new Set(camps.map(({ id }) => id)).size).toBe(camps.length);
    expect(camps.length).toBeLessThanOrEqual(MAX_CLEARED_CAMP_COUNT);
    expect(memberCount).toBeLessThanOrEqual(MAX_ENEMY_RESPAWN_COUNT);
  });

  test("every region has a place to travel to", () => {
    expect.hasAssertions();

    const jumpLandmarkIds = loadedRegions.flatMap(({ landmarks }) =>
      landmarks.filter(({ kind }) => checkIsJumpKind(kind)).map(({ id }) => id),
    );
    const kindsByRegion = Array.from(
      RegionIds,
      (regionId) =>
        new Set(
          jumpLandmarkIds.flatMap((id) => {
            const name = parsePointLandmarkId(id);
            return name?.regionId === regionId ? [name.kind] : [];
          }),
        ),
    );

    expect(kindsByRegion.map((kinds) => [kinds.has(LandmarkKind.TeleportWaypoint), kinds.size])).toStrictEqual(
      Array.from(RegionIds, () => [true, 2]),
    );
    // A save holds every one of them once the player has unlocked them all
    expect(new Set(jumpLandmarkIds).size).toBe(jumpLandmarkIds.length);
    expect(jumpLandmarkIds.length).toBeLessThanOrEqual(MAX_UNLOCKED_LANDMARK_COUNT);
  });

  test("every region's landmarks file holds its jump landmarks, as its data file does", async () => {
    expect.hasAssertions();

    await Promise.all(
      loadedRegions.map(async ({ id, landmarks }) => {
        const landmarksFile = `${id}${REGION_LANDMARKS_SUFFIX}`;
        const regionLandmarks = regionLandmarksSchema.parse(
          jsonDateParse(await readFile(join(REGION_DIRECTORY, landmarksFile), "utf8")),
        );

        expect(regionLandmarks.landmarks).toStrictEqual(landmarks.filter(({ kind }) => checkIsJumpKind(kind)));
      }),
    );
  });

  test("tree in a region", async () => {
    expect.hasAssertions();

    const { landmarks } = await readRegionDataFile("mondstadt");
    const jumpKinds = new Set(
      landmarks.filter(({ kind }) => JUMP_LANDMARK_KINDS.includes(kind)).map(({ kind }) => kind),
    );

    expect(landmarks.some(({ kind }) => kind === LandmarkKind.Tree)).toBe(true);
    expect(jumpKinds.has(LandmarkKind.Tree)).toBe(false);
  });

  const PUBLISHED_REFERENCES = [
    {
      name: "outlined subarea with a sky of its own",
      published: async () => {
        const { subareas } = await readGameData(
          GAME_DATA_LOCAL_BASE_URL,
          "catalogue/outlines",
          catalogueOutlinesSchema,
        );
        return new Set(Object.entries(subareas).flatMap(([id, subarea]) => (subarea?.outlines.length ? [id] : [])));
      },
      references: () =>
        Object.entries(RegionIdSkyMap).flatMap(([regionId, { subareaSkyMap = {} }]) =>
          Object.keys(subareaSkyMap).map((id) => ({ id, source: regionId })),
        ),
    },
    {
      name: "camp member's kind",
      published: readEnemyKindIds,
      references: (regions: RegionData[]) =>
        regions.flatMap(({ enemyCamps }) =>
          enemyCamps.flatMap(({ id, members }) =>
            members.map(({ enemyKindId }) => ({ id: String(enemyKindId), source: id })),
          ),
        ),
    },
    {
      name: "EnemyKindId",
      published: readEnemyKindIds,
      references: () =>
        Object.entries(EnemyKindId).map(([name, id]) => ({ id: String(id), source: `EnemyKindId.${name}` })),
    },
    {
      name: "resident's game",
      published: async () =>
        new Set(
          Object.keys(await readGameData(GAME_DATA_LOCAL_BASE_URL, "gcg/games", z.record(z.string(), z.unknown()))),
        ),
      references: (regions: RegionData[]) =>
        regions.flatMap(({ residents }) =>
          residents.flatMap(({ duelGameId, id, weekGame }) =>
            [duelGameId, weekGame?.gameId].flatMap((gameId) =>
              gameId === undefined ? [] : [{ id: String(gameId), source: id }],
            ),
          ),
        ),
    },
    {
      name: "resident's body",
      published: async () => new Set(Object.keys(await readResidentBodies(GAME_DATA_LOCAL_BASE_URL))),
      references: (regions: RegionData[]) =>
        regions.flatMap(({ residents }) => residents.map(({ id }) => ({ id, source: id }))),
    },
    ...[
      {
        name: "domain entrance",
        published: async () => new Set(Object.keys(await readGameDataIndex(GAME_DATA_LOCAL_BASE_URL, "domains"))),
        trounce: false,
      },
      {
        name: "trounce entrance",
        published: async () => new Set(Object.keys(await readWeeklyBossDomains(GAME_DATA_LOCAL_BASE_URL))),
        trounce: true,
      },
    ].map(({ name, published, trounce }) => ({
      name,
      published,
      references: (regions: RegionData[]) =>
        regions.flatMap(({ landmarks }) =>
          landmarks.flatMap((landmark) =>
            landmark.kind === LandmarkKind.DomainEntrance && (landmark.domainKind === DomainKind.Trounce) === trounce
              ? [{ id: String(landmark.entryId), source: landmark.id }]
              : [],
          ),
        ),
    })),
  ];

  // Each id an authored region names, or the code's EnemyKindId, must be a row of the record its dataset pins. A record
  // Republished without one of them is named here, since no typecheck reads the record the lock points at
  test.each(PUBLISHED_REFERENCES)("every $name is published", async ({ published, references }) => {
    expect.hasAssertions();

    expect(findUnpublishedReferences(references(loadedRegions), await published())).toStrictEqual([]);
  });
});
