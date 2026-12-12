// @vitest-environment nuxt
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceCreateForm from "#src/components/Resource/Create/Form.vue";
import ResourceWhiteboardEditor from "#src/components/Resource/Whiteboard/Editor/Index.vue";
import { useReadOpenResource } from "#src/composables/resource/useReadOpenResource";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useWhiteboardStore } from "#src/store/resource/whiteboard/index";
import { ResourceType } from "@esposter/db-schema";
import { RoutePath } from "@esposter/shared";
import { mockNuxtImport } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { beforeEach, describe, expect, test, vi } from "vitest";

const { navigateToMock } = vi.hoisted(() => ({ navigateToMock: vi.fn<typeof navigateTo>() }));

mockNuxtImport("navigateTo", () => navigateToMock);

describe("resourceCreateForm", () => {
  const { trpcMsw } = setupMswTrpc();
  const resourceId = v7();
  const name = "a";

  beforeEach(() => {
    Object.assign(useRouter().currentRoute.value.params, { id: resourceId });
  });

  test("creating a Whiteboard navigates to it, which opens an empty canvas", async () => {
    expect.hasAssertions();

    trpcMsw.whiteboard.createResource.mutation(() =>
      createResourceListItem({ id: resourceId, name, resourceType: ResourceType.Whiteboard }),
    );
    const form = await mountSuspendedInHost(ResourceCreateForm, { props: { type: ResourceType.Whiteboard } });
    await form.get("input").setValue(name);
    await form.get("form").trigger("submit");
    await flushPromises();

    expect(navigateToMock).toHaveBeenCalledExactlyOnceWith(RoutePath.Resource(resourceId));

    // The new resource opens on the Whiteboard editor, where a freshly created one has no content blob and so an empty
    // Canvas
    trpcMsw.resource.readResource.query(() => ({
      ...createResourceListItem({ id: resourceId, resourceType: ResourceType.Whiteboard }),
      favorite: null,
      publication: null,
    }));
    trpcMsw.whiteboard.readResourceContent.query(() => undefined);
    const { readResource } = useReadOpenResource();
    await readResource();
    await mountSuspendedInHost(ResourceWhiteboardEditor);
    const whiteboardStore = useWhiteboardStore();
    const { whiteboard } = storeToRefs(whiteboardStore);

    expect(whiteboard.value.elements).toStrictEqual([]);
  });
});
