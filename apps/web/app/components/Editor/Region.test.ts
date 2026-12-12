// @vitest-environment happy-dom
import type { EditorRegistry } from "#src/models/editor/EditorRegistry";
import type { ResolvedRegion } from "vue-editor-layout-headless";

import { mountInHost } from "#shared/test/mountInHost.test";
import EditorRegion from "#src/components/Editor/Region.vue";
import { describe, expect, test, vi } from "vitest";
import { RegionEdge, RegionPresentation, SizeClass } from "vue-editor-layout-headless";

vi.mock(import("#src/composables/editor/useEditorSizeClass"), () => ({
  useEditorSizeClass: () => computed(() => SizeClass.Expanded),
}));

describe("editorRegion", () => {
  const panelId = "panel";
  const createRegion = (edge: RegionEdge): ResolvedRegion => ({
    activePanelId: panelId,
    edge,
    id: "region",
    isOpen: true,
    maximumSize: 0,
    minimumSize: 0,
    panels: [{ contentKey: panelId, id: panelId }],
    presentation: RegionPresentation.Docked,
    size: 0,
  });
  const registry: EditorRegistry = { [panelId]: defineComponent(() => () => h("p", "content")) };

  // A region's body is full-bleed in every orientation, a bar and a column alike: each panel pads what it draws, so the
  // Body that holds the panel adds no padding of its own
  test("a full-bleed region opts out of the padding", () => {
    expect.hasAssertions();

    const bar = mountInHost(EditorRegion, {
      props: { name: "Bar", panelNameMap: {}, region: createRegion(RegionEdge.Top), registry },
    });
    const column = mountInHost(EditorRegion, {
      props: { name: "Column", panelNameMap: {}, region: createRegion(RegionEdge.Start), registry },
    });

    expect(bar.get(".ui-region-body").classes()).toStrictEqual(["ui-region-body"]);
    expect(column.get(".ui-region-body").classes()).toStrictEqual(["ui-region-body"]);
  });
});
