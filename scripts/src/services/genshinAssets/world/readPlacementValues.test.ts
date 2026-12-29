import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { STREAM_TEMPLATES_SUFFIX, STREAM_VARIANTS_SUFFIX } from "#src/services/genshinAssets/world/constants";
import { readPlacementValues } from "#src/services/genshinAssets/world/readPlacementValues";
import { writeUint32s } from "#src/services/genshinAssets/world/writeUint32s.test";
import { setupTemporaryRoot } from "#src/services/shared/setupTemporaryRoot.test";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

// A variant that sets one material's values, by its index, and none of any kind, with no move of its particles
const createVariant = (materialIndex: number): number[] => [
  1,
  materialIndex,
  ...Array.from({ length: 13 }, () => 0),
  0,
];

describe(readPlacementValues, () => {
  const getRoot = setupTemporaryRoot("placement-values-");
  const streamName = "a";
  const placement = { instanceId: 2, prefabId: 1 };
  // A MonoBehaviour with no name
  const header = [0, 0, 0, 0, 0, 0, 0, 0];

  test("gives a placement the variant of its prefab its own instance is drawn in, and any other none", async () => {
    expect.hasAssertions();

    const directory = join(getRoot(), AssetType.MonoBehaviour);
    await mkdir(directory);
    // The instance is drawn in its prefab's second variant
    await writeFile(
      join(directory, `${streamName}${STREAM_VARIANTS_SUFFIX}.dat`),
      writeUint32s(...header, 1, placement.instanceId, 0, 1),
    );
    await writeFile(
      join(directory, `${streamName}${STREAM_TEMPLATES_SUFFIX}.dat`),
      writeUint32s(...header, 1, placement.prefabId, 0, 2, ...createVariant(0), ...createVariant(1)),
    );
    const getValues = await readPlacementValues(getRoot(), streamName);

    expect(getValues(placement)).toStrictEqual([{ colors: {}, floats: {}, materialIndex: 1 }]);
    expect(getValues({ ...placement, instanceId: 0 })).toStrictEqual([]);
    expect(getValues({ ...placement, prefabId: 0 })).toStrictEqual([]);
  });

  test("gives no placement of a stream with no tables any", async () => {
    expect.hasAssertions();

    const getValues = await readPlacementValues(getRoot(), streamName);

    expect(getValues(placement)).toStrictEqual([]);
  });
});
