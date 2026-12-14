// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PageBuilderEmptyPage from "#src/components/PageBuilder/EmptyPage.vue";
import { describe, expect, test } from "vitest";

describe("pageBuilderEmptyPage", () => {
  test("an empty page names the palette rather than drawing a second one", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(PageBuilderEmptyPage);

    expect(component.findAll("p").map((paragraph) => paragraph.text())).toStrictEqual([
      "This page is empty",
      "Add a block from the palette on the left to start.",
    ]);
    expect(component.findAll("button")).toHaveLength(0);

    component.unmount();
  });
});
