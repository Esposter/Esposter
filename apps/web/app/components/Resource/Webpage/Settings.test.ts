// @vitest-environment nuxt
import { WebpageEditor } from "#shared/models/webpageEditor/data/WebpageEditor";
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceWebpageSettings from "#src/components/Resource/Webpage/Settings.vue";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useWebpageEditorStore } from "#src/store/webpageEditor/index";
import { ResourceType } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { beforeEach, describe, expect, test } from "vitest";

describe("resourceWebpageSettings", () => {
  const { trpcMsw } = setupMswTrpc();
  const resourceId = v7();

  beforeEach(async () => {
    Object.assign(useRouter().currentRoute.value.params, { id: resourceId });
    trpcMsw.resource.readResource.query(() => ({
      ...createResourceListItem({ id: resourceId, resourceType: ResourceType.Webpage }),
      favorite: null,
      publication: null,
    }));
    trpcMsw.webpage.readResourceContent.query(() => new WebpageEditor());
    trpcMsw.webpage.readResourcePublication.query(() => undefined);
    await useReadOpenResource().readResource();
  });

  // The switch edits the content the autosave watches, so the owner's choice is the one the next save writes
  test("the owner turns search listing off", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(ResourceWebpageSettings);
    await flushPromises();
    await component.get('[role="switch"]').trigger("click");
    await flushPromises();
    const webpageEditorStore = useWebpageEditorStore();
    const { webpageEditor } = storeToRefs(webpageEditorStore);

    expect(webpageEditor.value.isIndexable).toBe(false);
  });
});
