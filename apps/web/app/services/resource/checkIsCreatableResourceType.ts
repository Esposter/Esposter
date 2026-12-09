import type { CreatableResourceType } from "#src/services/resource/CreatableResourceType";

import { CreatableResourceTypes } from "#src/services/resource/CreatableResourceType";

export const checkIsCreatableResourceType = (value: string): value is CreatableResourceType =>
  CreatableResourceTypes.some((type) => type === value);
