// @vitest-environment happy-dom
import type { ResourceInResource } from "@esposter/db-schema";

import { mountInHost } from "#shared/test/mountInHost.test";
import ResourceBladeOutlet from "#src/components/Resource/Blade/Outlet.vue";
import { ResourceBladeSlug } from "#src/models/resource/ResourceBladeSlug";
import { ResourceBladeType } from "#src/models/resource/ResourceBladeType";
import { ResourceType } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";

// The blade resolves after the outlet mounts, like a lazy blade on its first open
vi.mock(import("#src/services/resource/ResourceBladeDefinitionMap"), async (importOriginal) => {
  const { ResourceBladeDefinitionMap } = await importOriginal();
  const { ResourceType: MockedResourceType } = await import("@esposter/db-schema");
  const { ResourceBladeSlug: MockedResourceBladeSlug } = await import("#src/models/resource/ResourceBladeSlug");
  const { defineComponent, h } = await import("vue");
  const StubBlade = defineComponent(() => Promise.resolve(() => h("p", "a")));

  return {
    ResourceBladeDefinitionMap: {
      ...ResourceBladeDefinitionMap,
      [MockedResourceType.Sheet]: [{ component: StubBlade, icon: "", slug: MockedResourceBladeSlug.Data, title: "a" }],
    },
  };
});

describe("resourceBladeOutlet", () => {
  const resource = { id: "id", resourceType: ResourceType.Sheet } as ResourceInResource;

  // The outlet owns the padding and the scroll a blade used to write, so a blade's content is padded and scrolls
  // Inside the outlet's body. jsdom measures no layout, so the overflow itself is proven in a driven browser
  test("a blade's content is padded inside the outlet's body", async () => {
    expect.hasAssertions();

    const component = mountInHost(ResourceBladeOutlet, {
      props: { activeBlade: ResourceBladeSlug.Data, isPending: false, resource },
    });

    expect(component.get('[role="status"]').text()).toContain("Loading");

    await flushPromises();
    const body = component.get(".ui-region-body");

    expect(component.find('[role="status"]').exists()).toBe(false);
    expect(component.get("p").text()).toBe("a");
    expect(body.classes()).toContain("p-3");
    expect(body.element.contains(component.get("p").element)).toBe(true);
  });

  // The editor is a full-bleed canvas that lays out its own regions, so the outlet draws it with no wrapper and no
  // Padding
  test("the editor blade is full-bleed and keeps no wrapper", async () => {
    expect.hasAssertions();

    const component = mountInHost(ResourceBladeOutlet, {
      props: { activeBlade: ResourceBladeType.Editor, isPending: false, resource },
    });
    await flushPromises();

    expect(component.find(".ui-region-body").exists()).toBe(false);
    expect(component.find(".contents").exists()).toBe(true);
  });
});
