import { checkIsWalkable } from "#src/internal/util/object/checkIsWalkable";

export const omitValue = (value: unknown, omittedKeys: ReadonlySet<string>): unknown => {
  if (Array.isArray(value)) return value.map((element: unknown) => omitValue(element, omittedKeys));
  if (!checkIsWalkable(value)) return value;

  const omittedValue: Record<string, unknown> = {};
  for (const [key, propertyValue] of Object.entries(value))
    if (!omittedKeys.has(key)) omittedValue[key] = omitValue(propertyValue, omittedKeys);
  return omittedValue;
};
