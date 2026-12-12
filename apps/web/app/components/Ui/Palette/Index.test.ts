// @vitest-environment happy-dom
import type { PaletteGroup } from "#src/models/ui/palette/PaletteGroup";

import { mountInHost } from "#shared/test/mountInHost.test";
import UiPalette from "#src/components/Ui/Palette/Index.vue";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { describe, expect, test, vi } from "vitest";

describe("uiPalette", () => {
  const groups: PaletteGroup[] = [
    {
      items: [
        { icon: UiIconMeaning.Copy, kind: "text", title: "a" },
        { icon: UiIconMeaning.Tag, kind: "image", title: "b" },
      ],
      title: "c",
    },
    { items: [{ icon: UiIconMeaning.Copy, kind: "column", title: "d" }], title: "e" },
  ];

  test("a search hides the groups with no match", async () => {
    expect.hasAssertions();

    const component = mountInHost(UiPalette, { props: { groups } });

    await component.get("input").setValue("b");

    expect(
      component.findAll("section").map((section) => section.findAll("button").map((button) => button.text())),
    ).toStrictEqual([["c", "b"]]);
  });

  test("a search holds every group's header disabled, since a search opens each group", async () => {
    expect.hasAssertions();

    const component = mountInHost(UiPalette, { props: { groups } });

    await component.get("input").setValue("b");

    expect(
      component
        .findAll("button")
        .find((button) => button.text() === "c")
        ?.attributes("disabled"),
    ).toBeDefined();
  });

  test("a tile click emits the kind it carries", async () => {
    expect.hasAssertions();

    const onInsert = vi.fn<(kind: string) => void>();
    const component = mountInHost(UiPalette, { props: { groups, onInsert } });

    await component
      .findAll("button")
      .find((button) => button.text() === "b")
      ?.trigger("click");

    expect(onInsert).toHaveBeenCalledExactlyOnceWith("image");
  });
});
