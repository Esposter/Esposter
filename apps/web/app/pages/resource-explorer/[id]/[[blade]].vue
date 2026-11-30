<script setup lang="ts">
import { PageMarkType } from "#shared/models/app/PageMarkType";
import { ResourceBladeType } from "#src/models/resource/ResourceBladeType";
import { parseResourceBlade } from "#src/services/resource/parseResourceBlade";
import { checkIsUuidRouteId } from "#src/services/router/checkIsUuidRouteId";
import { createEntityNotFoundError } from "#src/services/shared/error/createEntityNotFoundError";
import { useResourceStore } from "#src/store/resource/index";
import { getRouteParam } from "#src/util/router/getRouteParam";
import { DatabaseEntityType } from "@esposter/db-schema";
import { checkIsBlankText } from "@esposter/shared";

// Key by id only so switching blades reuses this page (the left resource list stays mounted instead of refetching);
// The page still remounts when the id changes. Per-type blade slugs need the loaded resource's type, so the blade
// Itself is 404-guarded after load rather than in validate.
definePageMeta({
  key: (route) => `resource-${getRouteParam(route.params, "id")}`,
  middleware: "auth",
  validate: checkIsUuidRouteId,
});
const route = useRoute();
// Id is stable for this page instance (keyed by id), so a one-time read is safe; only blade changes without a remount
const { id } = route.params;
const resourceStore = useResourceStore();
const { isReloadPending, resource } = storeToRefs(resourceStore);
const { clearResource, reloadResource } = resourceStore;
// The read is the page's, so its watch ends with the page and keeps the row merged as the topic publishes. Refresh is
// The explicit full reload of the row instead
const { isPending: isReadPending, readResource } = useReadOpenResource();
const isPending = computed(() => isReadPending.value || isReloadPending.value);
await readResource();
if (!resource.value) throw createEntityNotFoundError(DatabaseEntityType.Resource, id);
const routeBlade = computed(() => {
  const blade = getRouteParam(route.params, "blade");
  return checkIsBlankText(blade) ? ResourceBladeType.Overview : blade;
});
const activeBlade = computed(() => parseResourceBlade(routeBlade.value));
// Opening a resource is what Recent is a list of — the Recent route, Home's Recent tab and the palette
// Scope's "Recently opened" group all read the rows this writes
useRecordResourceAccess(resource);
usePageMark(
  () =>
    resource.value && { id: resource.value.id, resourceType: resource.value.resourceType, type: PageMarkType.Resource },
);
// The store is app-lifetime and this state is the blade's, so the page that opened the resource takes it down
// Again. Keyed by the id it opened, because a page swap mounts the next resource's page first
onUnmounted(() => {
  clearResource(id);
});
useValidateResourceBlade(resource, routeBlade);
</script>

<!-- The resource heads the page itself, its commands beside its name and its blades as tabs under it -->
<template>
  <NuxtLayout name="resource">
    <Head>
      <Title>{{ resource?.name ?? "Resource" }}</Title>
    </Head>
    <template v-if="resource" #heading>
      <ResourceBladeHeader :is-pending :read="reloadResource" :resource />
    </template>
    <template v-if="resource" #navigation>
      <ResourceBladeNavigation :active-blade :resource />
    </template>
    <template v-if="resource">
      <ResourceExplorer :active-blade :is-pending :resource />
    </template>
  </NuxtLayout>
</template>
