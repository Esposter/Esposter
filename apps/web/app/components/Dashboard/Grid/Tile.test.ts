// @vitest-environment happy-dom
import type { GridStep } from "vue-grid-layout-headless";

import { mountInHost } from "#shared/test/mountInHost.test";
import DashboardGridTile from "#src/components/Dashboard/Grid/Tile.vue";
import { stubResizeObserver } from "#src/services/shared/stubResizeObserver.test";
import { describe, expect, test, vi } from "vitest";
import { ResizeEdge } from "vue-grid-layout-headless";

describe("dashboardGridTile", () => {
  const altText = " ";
  const geometry = { height: 80, left: 10, top: 10, width: 160 };
  const label = "a";
  const createTile = (props: object = {}) =>
    mountInHost(DashboardGridTile, {
      props: {
        altText: "",
        geometry,
        isAutoHeight: false,
        isChart: false,
        isDragged: false,
        isEditable: true,
        label,
        offset: { x: 0, y: 0 },
        ...props,
      },
      slots: { default: "<button>a</button>" },
    }).get(".dashboard-grid-tile");

  describe.each(Object.values(ResizeEdge))("%s handle", (edge) => {
    test("a press on the handle starts a resize from that edge or corner", async () => {
      expect.hasAssertions();

      const onPress = vi.fn<(event: PointerEvent, edge?: ResizeEdge) => void>();
      const wrapper = createTile({ onPress });
      await wrapper.get(`[data-edge="${edge}"]`).trigger("pointerdown", { button: 0 });

      expect(onPress.mock.calls.map(([, emittedEdge]) => emittedEdge)).toStrictEqual([edge]);
    });
  });

  test("an auto-height tile draws only its east and west handles, since its height is its content's", () => {
    expect.hasAssertions();

    const wrapper = createTile({ isAutoHeight: true });

    expect(wrapper.findAll(".dashboard-grid-handle").map((handle) => handle.attributes("data-edge"))).toStrictEqual([
      "East",
      "West",
    ]);
  });

  test("a published visual shows no outline", () => {
    expect.hasAssertions();

    expect(createTile({ isEditable: undefined }).attributes("data-editable")).toBeUndefined();
  });

  test("an editable tile is marked for its outline", () => {
    expect.hasAssertions();

    expect(createTile().attributes("data-editable")).toBe("true");
  });

  test("a read-only tile has no handles and no tab stop", () => {
    expect.hasAssertions();

    const wrapper = createTile({ isEditable: undefined });

    expect(wrapper.findAll(".dashboard-grid-handle")).toHaveLength(0);
    expect(wrapper.attributes("tabindex")).toBeUndefined();
  });

  test("an editable tile is a tab stop named after its visual", () => {
    expect.hasAssertions();

    const wrapper = createTile();

    expect({
      "aria-label": wrapper.attributes("aria-label"),
      role: wrapper.attributes("role"),
      tabindex: wrapper.attributes("tabindex"),
    }).toStrictEqual({ "aria-label": label, role: "group", tabindex: "0" });
  });

  test("the arrow keys move a focused visual one cell, and Shift with an arrow resizes it", async () => {
    expect.hasAssertions();

    const onStep = vi.fn<(step: GridStep) => void>();
    const wrapper = createTile({ onStep });
    await wrapper.trigger("keydown", { key: "ArrowRight" });
    await wrapper.trigger("keydown", { key: "ArrowDown", shiftKey: true });

    expect(onStep.mock.calls).toStrictEqual([[{ dx: 1 }], [{ dh: 1 }]]);
  });

  test("enter opens a focused visual", async () => {
    expect.hasAssertions();

    const onOpen = vi.fn<() => void>();
    const wrapper = createTile({ onOpen });
    await wrapper.trigger("keydown", { key: "Enter" });

    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  test("a key pressed on a control inside the visual steps nothing", async () => {
    expect.hasAssertions();

    const onOpen = vi.fn<() => void>();
    const onStep = vi.fn<(step: GridStep) => void>();
    const wrapper = createTile({ onOpen, onStep });
    await wrapper.get("button").trigger("keydown", { key: "ArrowRight" });
    await wrapper.get("button").trigger("keydown", { key: "Enter" });

    expect(onStep).not.toHaveBeenCalled();
    expect(onOpen).not.toHaveBeenCalled();
  });

  test("a published chart is named by its alternative text", () => {
    expect.hasAssertions();

    const wrapper = createTile({ altText, isChart: true, isEditable: undefined });

    expect({ "aria-label": wrapper.attributes("aria-label"), role: wrapper.attributes("role") }).toStrictEqual({
      "aria-label": altText,
      role: "img",
    });
  });

  test("a visual with no alternative text is named by its label", () => {
    expect.hasAssertions();

    expect(createTile({ isEditable: undefined }).attributes("aria-label")).toBe(label);
  });

  test("an auto-height visual reports the height its content draws", () => {
    expect.hasAssertions();

    const observe = stubResizeObserver();
    const onMeasure = vi.fn<(height: number) => void>();
    createTile({ isAutoHeight: true, onMeasure });
    const [callback] = observe.mock.calls.map(([emittedCallback]) => emittedCallback);
    callback?.([{ contentRect: { height: 120 } }] as ResizeObserverEntry[], {} as ResizeObserver);

    expect(onMeasure).toHaveBeenCalledExactlyOnceWith(120);

    vi.unstubAllGlobals();
  });
});
