import type { ResourceInResource } from "@esposter/db-schema";

import { checkHasCapability } from "#shared/services/resource/checkHasCapability";
import { PortableFormatMap } from "#src/services/resource/PortableFormatMap";

// Callers only render this for portable types, so the guard also narrows the map key
export const usePortableFormats = (resource: MaybeRefOrGetter<ResourceInResource>) => {
  const formats = computed(() => {
    const resourceValue = toValue(resource);
    return checkHasCapability(resourceValue.resourceType, "portable")
      ? PortableFormatMap[resourceValue.resourceType]
      : [];
  });
  const exportFormats = computed(() => formats.value.filter(({ export: exportFormat }) => exportFormat));
  const importFormats = computed(() => formats.value.filter(({ import: importFormat }) => importFormat));
  return { exportFormats, importFormats };
};
