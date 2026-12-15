import type { Visual } from "#shared/models/dashboard/data/Visual";
import type { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";

import { Dashboard } from "#shared/models/dashboard/data/Dashboard";
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { useReadOpenResource } from "#src/composables/resource/useReadOpenResource";
import { useDashboardStore } from "#src/store/dashboard/index";
import { ResourceType } from "@esposter/db-schema";
import { describe } from "vitest";

// Opens the dashboard an editor reads: its row with no publication, and its content holding the visuals, then loads it
export const loadDashboard = async (
  trpcMsw: ReturnType<typeof setupMswTrpc>["trpcMsw"],
  resourceId: string,
  visuals: Visual[] = [],
) => {
  Object.assign(useRouter().currentRoute.value.params, { id: resourceId });
  trpcMsw.resource.readResource.query(() => ({
    ...createResourceListItem({ id: resourceId, resourceType: ResourceType.Dashboard }),
    favorite: null,
    publication: null,
  }));
  trpcMsw.dashboard.readResourcePublication.query(() => undefined);
  trpcMsw.dashboard.readResourceContent.query(() => new Dashboard({ visuals }));
  const { readResource } = useReadOpenResource();
  await readResource();
  const dashboardStore = useDashboardStore();
  const { loadContent } = dashboardStore;
  await loadContent();
};

describe.todo("loadDashboard");
