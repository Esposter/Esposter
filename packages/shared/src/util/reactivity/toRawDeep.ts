import { getKeys } from "#src/util/object/getKeys";
import { getRawData } from "#src/util/reactivity/getRawData";

export const toRawDeep = <T extends object>(data: T): T => {
  const rawData = getRawData(data);
  // Recurse into every nested object — including class instances — so reactive proxies survive
  // Nowhere in the tree. A shallow `toRaw` on an array only unwraps the array, leaving element
  // Proxies (e.g. `Row`s produced by filtering through a reactive proxy) that break `structuredClone`.
  // A child is written back only when its walk changed it, since a frozen parent refuses the write
  for (const key of getKeys(rawData)) {
    const value = rawData[key];
    if (value !== null && typeof value === "object") {
      const rawValue = toRawDeep(value);
      if (rawValue !== value) rawData[key] = rawValue;
    }
  }

  return rawData;
};
