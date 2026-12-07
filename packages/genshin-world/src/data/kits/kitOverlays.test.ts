import { englishNameText } from "#parity/englishNameText";
import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { characterDataSchema } from "#src/models/character/CharacterData";
import { kitRecordSchema } from "#src/models/kit/record/KitRecord";
import { readGameData } from "#src/services/data/readGameData";
import { readGameDataEntry } from "#src/services/data/readGameDataEntry";
import { readGameDataIndex } from "#src/services/data/readGameDataIndex";
import { expandKitOverlay } from "#src/services/kit/expandKitOverlay";
import { settleAll, toKebabCase } from "@esposter/shared";
import { basename } from "node:path";
import { assert, describe, expect, test } from "vitest";
import { z } from "zod";

describe("kitOverlays", () => {
  // A cold cache downloads every kit record, past the default test timeout. They are read a wave at a time, since each
  // Download's own limit runs from when it is asked for
  const MAX_CONCURRENT_RECORD_DOWNLOADS = 16;
  const RECORD_DOWNLOAD_TIMEOUT_MS = Temporal.Duration.from({ minutes: 2 }).total("milliseconds");
  const overlayPathMap = import.meta.glob<Record<string, { cause?: string; value?: unknown }>>(
    "#src/data/kits/*.json",
    { eager: true, import: "default" },
  );

  test(
    "every value a committed overlay holds, or holds absent, is its published record's at its path",
    { timeout: RECORD_DOWNLOAD_TIMEOUT_MS },
    async () => {
      expect.hasAssertions();

      const [characters, kitIndex] = await Promise.all([
        readGameData(GAME_DATA_LOCAL_BASE_URL, "stats/characters", z.array(characterDataSchema)),
        readGameDataIndex(GAME_DATA_LOCAL_BASE_URL, "kits"),
      ]);
      const kitCharacterIds = Object.keys(kitIndex);
      const overlayNameCharacterIdMap = new Map(
        characters
          .filter(({ id }) => kitCharacterIds.includes(String(id)))
          .map(({ id, nameTextId }) => [toKebabCase(englishNameText[nameTextId] ?? ""), String(id)]),
      );
      const valuePairs = await settleAll(
        Object.entries(overlayPathMap).map(([overlayPath, overlay]) => async () => {
          const overlayName = basename(overlayPath, ".json");
          const characterId = overlayNameCharacterIdMap.get(overlayName);
          assert.exists(characterId, overlayName);
          const record = await readGameDataEntry(GAME_DATA_LOCAL_BASE_URL, "kits", characterId, kitRecordSchema);
          // An entry naming a source chooses among the sources' values rather than holding one
          return Object.entries(expandKitOverlay(overlay))
            .filter(([, entry]) => entry.cause !== undefined && !("donor" in entry))
            .map(([valuePath, { value }]) => ({
              committed: [`${overlayName}:${valuePath}`, value],
              published: [
                `${overlayName}:${valuePath}`,
                valuePath
                  .split(".")
                  .reduce<unknown>((parent, key) => (parent as Record<string, unknown> | undefined)?.[key], record),
              ],
            }));
        }),
        MAX_CONCURRENT_RECORD_DOWNLOADS,
      );

      expect(Object.fromEntries(valuePairs.flat().map(({ published }) => published))).toStrictEqual(
        Object.fromEntries(valuePairs.flat().map(({ committed }) => committed)),
      );
    },
  );
});
