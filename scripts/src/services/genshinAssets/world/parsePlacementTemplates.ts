import type { PlacementValues } from "#src/models/genshinAssets/world/PlacementValues";

import { getMonoBehaviourFieldsOffset } from "#src/services/genshinAssets/shared/getMonoBehaviourFieldsOffset";
import { FINEST_LEVEL } from "#src/services/genshinAssets/world/constants";
import { createWordReader } from "#src/services/genshinAssets/world/createWordReader";
import { toLinear } from "#src/services/shared/toLinear";
import { InvalidOperationError, Operation } from "@esposter/shared";

// Every way a stream sets each of its prefabs' materials, from its template table's raw export. The table holds one
// Entry for each of a prefab's levels of detail, and an entry its variants: the first is what the prefab's own
// Materials hold, and each other is what its placements change. A scene draws the finest level, so only its entries are
// Kept. A colour is saved as sRGB and a vector as it is read. A variant's ramps and the moves of its particles are read
// Past. A table that does not end where its bytes do is a layout this does not read, and throws
export const parsePlacementTemplates = (bytes: Buffer): Map<number, PlacementValues[][]> => {
  const { getOffset, readFloat, readList, readNumber, readSignedNumber } = createWordReader(
    bytes,
    getMonoBehaviourFieldsOffset(bytes),
  );
  // A dictionary is its keys, then as many values
  const readDictionary = <TValue>(readValue: () => TValue): [string, TValue][] => {
    const names = readList(() => String(readNumber()));
    const values = readList(readValue);
    return values.map((value, index) => [names[index] ?? "", value]);
  };
  const readTuple = (): [number, number, number, number] => [readFloat(), readFloat(), readFloat(), readFloat()];
  const readHash = (): [number, number] => [readNumber(), readNumber()];
  const readValues = (): PlacementValues => {
    const materialIndex = readSignedNumber();
    const vectors = readDictionary(readTuple);
    const colors = readDictionary(readTuple).map(([name, [r, g, b, a]]): [string, [number, number, number, number]] => [
      name,
      [toLinear(r), toLinear(g), toLinear(b), a],
    ]);
    const floats = readDictionary(readFloat);
    readDictionary(readNumber);
    readDictionary(readHash);
    readList(readNumber);
    readDictionary(readNumber);
    return { colors: Object.fromEntries([...vectors, ...colors]), floats: Object.fromEntries(floats), materialIndex };
  };
  const readVariant = (): PlacementValues[] => {
    const values = readList(readValues);
    readList(() => [readTuple(), readHash()]);
    return values;
  };
  // An entry's prefab, its level of detail and its variants, in the order the table holds them
  const entries = readList(() => [readNumber(), readNumber(), readList(readVariant)] as const);
  if (getOffset() !== bytes.length)
    throw new InvalidOperationError(
      Operation.Read,
      "SceneMpbTemplateConfig",
      `ends at byte ${getOffset()} of ${bytes.length}`,
    );
  return new Map(
    entries.filter(([, level]) => level === FINEST_LEVEL).map(([prefabId, , variants]) => [prefabId, variants]),
  );
};
