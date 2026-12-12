// @vitest-environment nuxt
import type { DashboardVisualEmits } from "#src/models/dashboard/DashboardVisualEmits";

import { Visual } from "#shared/models/dashboard/data/Visual";
import { VisualType } from "#shared/models/dashboard/data/VisualType";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import DashboardGrid from "#src/components/Dashboard/Grid/Index.vue";
import DashboardVisualGroup from "#src/components/Dashboard/Visual/Group.vue";
import { DASHBOARD_EDITOR_ROW_HEIGHT, DASHBOARD_NO_COLUMNS } from "#src/services/dashboard/constants";
import { stubElementAtPoint } from "#src/services/dashboard/grid/stubElementAtPoint.test";
import { stubGridWidth } from "#src/services/dashboard/grid/stubGridWidth.test";
import { flushPromises } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { CollisionMode, CompactType } from "vue-grid-layout-headless";

const createGroup = (visuals: Visual[], title = "") => {
  const group = new Visual({ type: VisualType.Group, visuals });
  group.chart.configuration.title = title;
  return group;
};

describe("dashboardVisualGroup", () => {
  const collision = CollisionMode.Push;
  const compactType = CompactType.Vertical;
  const gridWidth = 970;
  // Each child is drawn by the caller's slot, which here marks it by its type so the test reads the children it drew
  const childSlots = {
    default: (slotProps: { visual: Visual }) => h("span", { class: "child" }, slotProps.visual.type),
  };

  // A DOM without layout never reports the width, so the observers report the width the group lays out at
  beforeEach(() => {
    stubGridWidth(gridWidth);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const mountGroup = (visual: Visual, isEditable?: true, attrs: Record<string, unknown> = {}) =>
    mountSuspendedInHost(DashboardVisualGroup, {
      attrs,
      props: { collision, compactType, isEditable, visual },
      slots: childSlots,
    });

  test("shows each visual a group holds on the group's own grid", async () => {
    expect.hasAssertions();

    const group = createGroup(
      [new Visual({ type: VisualType.Bar }), new Visual({ type: VisualType.Table, x: 4 })],
      "a",
    );
    const wrapper = await mountGroup(group);
    // A published group mounts its grid once it knows its width, and the grid draws its tiles once it knows its own
    await flushPromises();

    expect(wrapper.get("header").text()).toBe("a");
    expect(wrapper.findAll(".child").map((child) => child.text())).toStrictEqual([VisualType.Bar, VisualType.Table]);
  });

  test("names the nested grid's root with the group's own visual id", async () => {
    expect.hasAssertions();

    const group = createGroup([new Visual({ type: VisualType.Bar })], "a");
    const wrapper = await mountGroup(group);

    expect(wrapper.get("[data-group-id]").attributes("data-group-id")).toBe(group.id);
  });

  test("heads an untitled group in the editor as Untitled group", async () => {
    expect.hasAssertions();

    const wrapper = await mountGroup(createGroup([]), true);

    expect(wrapper.get("header").text()).toBe("Untitled group");
  });

  test("heads a group whose title is only spaces as untitled, in the muted style", async () => {
    expect.hasAssertions();

    const wrapper = await mountGroup(createGroup([], " "), true);

    expect(wrapper.get("header").text()).toBe("Untitled group");
    expect(wrapper.get("header p").classes()).toContain("text-muted");
  });

  test("a published group draws no header when it is untitled", async () => {
    expect.hasAssertions();

    const wrapper = await mountGroup(createGroup([new Visual({ type: VisualType.Bar })]));

    expect(wrapper.find("header").exists()).toBe(false);
  });

  test("tells the owner how to fill an empty group", async () => {
    expect.hasAssertions();

    const wrapper = await mountGroup(createGroup([]), true);

    expect(wrapper.text()).toBe("Untitled groupDrop a visual hereOr choose Move to in a visual's menu");
  });

  // Shift with the down arrow resizes the focused child one row taller, which its grid commits as one change
  test("hands a nested grid's commit up to its caller", async () => {
    expect.hasAssertions();

    const child = new Visual({ h: 1, type: VisualType.Bar, w: 2, x: 0, y: 0 });
    const onCommit = vi.fn<(...args: DashboardVisualEmits["commit"]) => void>();
    const wrapper = await mountGroup(createGroup([child], "a"), true, { onCommit });
    await wrapper.get(".dashboard-grid-tile").trigger("keydown", { key: "ArrowDown", shiftKey: true });

    expect(onCommit).toHaveBeenCalledExactlyOnceWith([{ h: 2, id: child.id, w: 2, x: 0, y: 0 }]);
  });

  test("hands a nested grid's open and transfer up to its caller", async () => {
    expect.hasAssertions();

    const pointerId = 1;
    const cell = { h: 2, w: 2, x: 0, y: 0 };
    const child = new Visual({ ...cell, type: VisualType.Bar });
    const onOpen = vi.fn<(...args: DashboardVisualEmits["open"]) => void>();
    const onTransfer = vi.fn<(...args: DashboardVisualEmits["transfer"]) => void>();
    const wrapper = await mountGroup(createGroup([child], "a"), true, { onOpen, onTransfer });
    // The release lands in the first cell of a grid that names no group, past its padding
    const target = await mountSuspendedInHost(DashboardGrid, {
      props: {
        collision,
        columnNumber: DASHBOARD_NO_COLUMNS,
        compactType,
        isEditable: true,
        rowHeight: DASHBOARD_EDITOR_ROW_HEIGHT,
        visuals: [],
      },
    });
    stubElementAtPoint(target.get(".dashboard-grid").element);
    const tile = wrapper.get(".dashboard-grid-tile");
    await tile.trigger("keydown", { key: "Enter" });
    await tile.trigger("pointerdown", { button: 0, clientX: 0, clientY: 0, pointerId });
    await tile.trigger("pointermove", { buttons: 1, clientX: 10, clientY: 10, pointerId });
    await tile.trigger("pointerup", { clientX: 10, clientY: 10, pointerId });

    expect({ open: onOpen.mock.calls.map(([visual]) => visual.id), transfer: onTransfer.mock.calls }).toStrictEqual({
      open: [child.id],
      transfer: [[{ cell, id: child.id, targetGroupId: undefined }]],
    });
  });
});
