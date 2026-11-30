import type { ResourceInResource } from "@esposter/db-schema";

import { checkIsValidResourceBlade } from "#src/services/resource/checkIsValidResourceBlade";
import { getRouteParam } from "#src/util/router/getRouteParam";

// Per-type blade slugs need the loaded resource's type, so the blade is 404-guarded after load rather than in the
// Page's validate, and watched because blade switches reuse the page instance
export const useValidateResourceBlade = (resource: Ref<ResourceInResource | undefined>, routeBlade: Ref<string>) => {
  const { currentRoute } = useRouter();
  watchImmediate([routeBlade, resource], ([newRouteBlade, newResource]) => {
    // A swap to another resource keeps the page it leaves mounted until the next one's setup resolves, and the
    // Route it reads already names the next resource's blade — judged against the resource still loaded, a blade
    // Only the next one's type has would 404 the page on its way out
    if (!newResource || newResource.id !== getRouteParam(currentRoute.value.params, "id")) return;

    if (!checkIsValidResourceBlade(newResource.resourceType, newRouteBlade))
      showError(createError({ status: 404, statusText: "Resource blade not found" }));
  });
};
