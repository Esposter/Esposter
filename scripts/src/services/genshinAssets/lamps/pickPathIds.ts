import type { ResolvedObject } from "#src/models/genshinAssets/shared/ResolvedObject";

// Of what was read by path ID, what these objects name
export const pickPathIds = <TValue>(
  pathIdValueMap: Record<string, TValue>,
  objects: readonly ResolvedObject[],
): Record<string, TValue> =>
  Object.fromEntries(
    objects.flatMap(({ pathId }) => {
      const value = pathIdValueMap[pathId];
      return value ? [[pathId, value] as const] : [];
    }),
  );
