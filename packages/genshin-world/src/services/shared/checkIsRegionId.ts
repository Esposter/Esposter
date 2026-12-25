import type { RegionId } from "#src/models/shared/RegionId";

import { RegionIds } from "#src/models/shared/RegionId";

const regionIds: ReadonlySet<string> = RegionIds;
// Whether a name read from outside the world, such as a derived component's, is one of the world's regions
export const checkIsRegionId = (value: string): value is RegionId => regionIds.has(value);
