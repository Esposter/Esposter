import type { ResourceSearchGroup } from "#src/models/resource/search/ResourceSearchGroup";
import type { ResourceSearchItem } from "#src/models/resource/search/ResourceSearchItem";
import type { ResourceInResource } from "@esposter/db-schema";

import { ResourceDefinitionMap } from "#shared/services/resource/ResourceDefinitionMap";
import { ID_SEPARATOR, RoutePath } from "@esposter/shared";

// One row shape for both the Resources group and the Recently opened group — both are live rows now
export const getResourceSearchItem = (
  { id, name, resourceType }: Pick<ResourceInResource, "id" | "name" | "resourceType">,
  group: typeof ResourceSearchGroup.RecentlyOpened | typeof ResourceSearchGroup.Resources,
): ResourceSearchItem => ({
  group,
  icon: ResourceDefinitionMap[resourceType].icon,
  id: `${group}${ID_SEPARATOR}${id}`,
  subtitle: ResourceDefinitionMap[resourceType].title,
  title: name,
  to: RoutePath.Resource(id),
});
