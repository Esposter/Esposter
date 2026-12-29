import type { ResolvedObject } from "#src/models/genshinAssets/shared/ResolvedObject";

// Each of these objects once, by its path ID
export const getUniqueObjects = (objects: readonly ResolvedObject[]): ResolvedObject[] => [
  ...new Map(objects.map((object) => [object.pathId, object])).values(),
];
