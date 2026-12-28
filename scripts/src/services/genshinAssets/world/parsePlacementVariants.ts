import { getMonoBehaviourFieldsOffset } from "#src/services/genshinAssets/shared/getMonoBehaviourFieldsOffset";
import { FINEST_LEVEL } from "#src/services/genshinAssets/world/constants";
import { createWordReader } from "#src/services/genshinAssets/world/createWordReader";

// Which of its prefab's variants (`parsePlacementTemplates`) each placement of a stream is drawn in, by the placement's
// Instance, from the stream's variant table's raw export: a row for each level of detail, of which only the finest's
// Are kept
export const parsePlacementVariants = (bytes: Buffer): Map<number, number> => {
  const { readList, readNumber } = createWordReader(bytes, getMonoBehaviourFieldsOffset(bytes));
  const rows = readList(() => [readNumber(), readNumber(), readNumber()] as const);
  return new Map(
    rows.filter(([, level]) => level === FINEST_LEVEL).map(([instanceId, , variant]) => [instanceId, variant]),
  );
};
