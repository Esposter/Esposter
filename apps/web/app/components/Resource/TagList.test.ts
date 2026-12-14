// @vitest-environment nuxt
import type { ResourceTagCount } from "#shared/models/resource/ResourceTagCount";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { createFailOnceThenReturn } from "#src/components/Resource/createFailOnceThenReturn.test";
import ResourceTagList from "#src/components/Resource/TagList.vue";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test } from "vitest";

describe("resourceTagList", () => {
  const { trpcMsw } = setupMswTrpc();

  test("draws the loading rows while the counts are out", async () => {
    expect.hasAssertions();

    const { promise: readGate, resolve: releaseRead } = Promise.withResolvers<void>();
    trpcMsw.resource.readResourceTagCounts.query(async () => {
      await readGate;
      return [];
    });
    const component = await mountSuspendedInHost(ResourceTagList);

    expect(component.find(".skeleton").exists()).toBe(true);
    expect(component.find('[aria-label="Tags"]').exists()).toBe(false);

    releaseRead();
    await flushPromises();
  });

  test("a failed read draws the error state, and its retry reads the counts again", async () => {
    expect.hasAssertions();

    const name = "a";
    const count = 1;
    const readResourceTagCounts = createFailOnceThenReturn<ResourceTagCount[]>([{ count, name }]);
    trpcMsw.resource.readResourceTagCounts.query(readResourceTagCounts);
    const component = await mountSuspendedInHost(ResourceTagList);
    await flushPromises();

    expect(component.find('[role="alert"]').exists()).toBe(true);

    await component.get("button").trigger("click");
    await flushPromises();

    expect(readResourceTagCounts).toHaveBeenCalledTimes(2);
    expect(component.findAll("nav a").map((link) => link.text())).toStrictEqual([`${name} ${count}`]);
  });

  test("a read that returned no tags says so", async () => {
    expect.hasAssertions();

    trpcMsw.resource.readResourceTagCounts.query(() => []);
    const component = await mountSuspendedInHost(ResourceTagList);
    await flushPromises();

    expect(component.findAll("p").map((paragraph) => paragraph.text())).toStrictEqual([
      "No tags yet",
      "Tag a resource from its Overview blade and it will show up here.",
    ]);
  });

  test("the tags are listed by name", async () => {
    expect.hasAssertions();

    const name = "a";
    const count = 1;
    trpcMsw.resource.readResourceTagCounts.query(() => [{ count, name }]);
    const component = await mountSuspendedInHost(ResourceTagList);
    await flushPromises();

    expect(component.findAll("nav a").map((link) => link.text())).toStrictEqual([`${name} ${count}`]);
  });
});
