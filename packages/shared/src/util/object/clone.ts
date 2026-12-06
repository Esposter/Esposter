import { checkIsPlainObject } from "#src/util/object/checkIsPlainObject";

export const clone = (data: unknown, copies: WeakMap<object, unknown>): unknown => {
  if (!Array.isArray(data) && !checkIsPlainObject(data)) return data;
  else if (copies.has(data)) return copies.get(data);
  else if (Array.isArray(data)) {
    const copy: unknown[] = [];
    copies.set(data, copy);
    for (const [index, item] of data.entries()) copy[index] = clone(item, copies);
    return copy;
  } else {
    const copy: Record<string, unknown> = {};
    copies.set(data, copy);
    for (const [key, value] of Object.entries(data)) copy[key] = clone(value, copies);
    return copy;
  }
};
