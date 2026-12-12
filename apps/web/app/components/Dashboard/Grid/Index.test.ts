// @vitest-environment nuxt
import type { DashboardVisualEmits } from "#src/models/dashboard/DashboardVisualEmits";

import { Dashboard } from "#shared/models/dashboard/data/Dashboard";
import { Visual } from "#shared/models/dashboard/data/Visual";
import { VisualType } from "#shared/models/dashboard/data/VisualType";
import { MAX_VISUAL_GROUP_DEPTH } from "#shared/services/dashboard/constants";
import { createGroupChain } from "#shared/services/dashboard/createGroupChain.test";
import { listVisuals } from "#shared/services/dashboard/listVisuals";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import DashboardGrid from "#src/components/Dashboard/Grid/Index.vue";
import { DASHBOARD_EDITOR_ROW_HEIGHT, DASHBOARD_NO_COLUMNS } from "#src/services/dashboard/constants";
import { readTileRectangles } from "#src/services/dashboard/grid/readTileRectangles.test";
import { stubElementAtPoint } from "#src/services/dashboard/grid/stubElementAtPoint.test";
import { stubGridWidth } from "#src/services/dashboard/grid/stubGridWidth.test";
import { useDashboardStore } from "#src/store/dashboard/index";
import { takeOne } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { afterEach, assert, beforeEach, describe, expect, test, vi } from "vitest";
import { CollisionMode, CompactType, useGridLayout } from "vue-grid-layout-headless";

// The package's grid is kept as it is and only watched, so a test reads the options each grid is laid out with
vi.mock(import("vue-grid-layout-headless"), async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    useGridLayout: vi.fn<typeof actual.useGridLayout>(actual.useGridLayout) as typeof actual.useGridLayout,
  };
});

describe("dashboardGrid", () => {
  // Twelve columns across 970px with the dashboard's 10px gap and padding start 80px apart, and rows 40px high 50px
  // Apart
  const columnNumber = DASHBOARD_NO_COLUMNS;
  const gridWidth = 970;
  const columnPitch = 80;
  const pointerId = 1;
  const rowHeight = DASHBOARD_EDITOR_ROW_HEIGHT;
  const collision = CollisionMode.Push;
  const compactType = CompactType.Vertical;

  // The observer reports the width the test lays the grid out at, since a DOM without layout never reports one
  beforeEach(() => {
    stubGridWidth(gridWidth);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  test("dragging across several cells", async () => {
    expect.hasAssertions();

    const visual = new Visual({ h: 2, w: 2, x: 0, y: 0 });
    const onCommit = vi.fn<(...args: DashboardVisualEmits["commit"]) => void>();
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      attrs: { onCommit },
      props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [visual] },
    });
    // A DOM without layout has no hit test, so the release hits the grid it was pressed on, as a browser would
    stubElementAtPoint(wrapper.get(".dashboard-grid").element);
    const tile = wrapper.get(".dashboard-grid-tile");
    await tile.trigger("pointerdown", { clientX: 0, clientY: 0, pointerId });
    await tile.trigger("pointermove", { buttons: 1, clientX: columnPitch, clientY: 0, pointerId });
    await tile.trigger("pointermove", { buttons: 1, clientX: columnPitch * 2, clientY: 0, pointerId });
    const placeholder = wrapper.get(".dashboard-grid-placeholder");
    assert(placeholder.element instanceof HTMLElement);

    expect({ commits: onCommit.mock.calls, left: placeholder.element.style.left }).toStrictEqual({
      commits: [],
      left: "170px",
    });

    await tile.trigger("pointerup", { clientX: columnPitch * 2, clientY: 0, pointerId });

    expect(onCommit.mock.calls).toStrictEqual([[[{ h: 2, id: visual.id, w: 2, x: 2, y: 0 }]]]);
  });

  // The full-width visual holds the first row, so the target stays in its row
  // The visual at the right has only empty rows above it in its columns, so it rises through them
  test("opening a dashboard", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      props: {
        collision,
        columnNumber,
        compactType,
        rowHeight,
        visuals: [
          new Visual({ h: 1, w: columnNumber, x: 0, y: 0 }),
          new Visual({ h: 2, w: 2, x: 3, y: 1 }),
          new Visual({ h: 1, w: 2, x: 8, y: 3 }),
        ],
      },
    });

    expect(readTileRectangles(wrapper)).toStrictEqual([
      { height: "40px", left: "10px", top: "10px", width: "950px" },
      { height: "90px", left: "250px", top: "60px", width: "150px" },
      { height: "40px", left: "650px", top: "60px", width: "150px" },
    ]);
  });

  test("scrolling a published dashboard on a phone", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      props: { collision, columnNumber, compactType, rowHeight, visuals: [new Visual({ h: 2, w: 2, x: 0, y: 0 })] },
    });

    expect(wrapper.get(".dashboard-grid-tile").classes()).not.toContain("touch-none");
  });

  test("an editable tile takes a touch as its drag, so the page does not scroll under it", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      props: {
        collision,
        columnNumber,
        compactType,
        isEditable: true,
        rowHeight,
        visuals: [new Visual({ h: 2, w: 2, x: 0, y: 0 })],
      },
    });

    expect(wrapper.get(".dashboard-grid-tile").classes()).toContain("touch-none");
  });

  // The south-west handle moves the west edge and the south edge, so the visual keeps its top and its east edge
  test("a press on the south-west handle resizes the visual from its bottom-left corner", async () => {
    expect.hasAssertions();

    const visual = new Visual({ h: 2, w: 2, x: 4, y: 0 });
    const onCommit = vi.fn<(...args: DashboardVisualEmits["commit"]) => void>();
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      attrs: { onCommit },
      props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [visual] },
    });
    const handle = wrapper.get('[data-edge="SouthWest"]');
    await handle.trigger("pointerdown", { button: 0, clientX: 0, clientY: 0, pointerId });
    await handle.trigger("pointermove", { buttons: 1, clientX: -columnPitch, clientY: 50, pointerId });
    await handle.trigger("pointerup", { clientX: -columnPitch, clientY: 50, pointerId });

    expect(onCommit.mock.calls).toStrictEqual([[[{ h: 3, id: visual.id, w: 3, x: 3, y: 0 }]]]);
  });

  test("a touch press on a handle moves the visual", async () => {
    expect.hasAssertions();

    const visual = new Visual({ h: 2, w: 2, x: 0, y: 0 });
    const onCommit = vi.fn<(...args: DashboardVisualEmits["commit"]) => void>();
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      attrs: { onCommit },
      props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [visual] },
    });
    // A touch moves the visual, so the release asks which grid is under the pointer, and this DOM has no hit test to
    // Answer
    stubElementAtPoint(wrapper.get(".dashboard-grid").element);
    const handle = wrapper.get('[data-edge="SouthEast"]');
    await handle.trigger("pointerdown", { button: 0, clientX: 0, clientY: 0, pointerId, pointerType: "touch" });
    await handle.trigger("pointermove", { buttons: 1, clientX: columnPitch, clientY: 0, pointerId });
    await handle.trigger("pointerup", { clientX: columnPitch, clientY: 0, pointerId });

    expect(onCommit.mock.calls).toStrictEqual([[[{ h: 2, id: visual.id, w: 2, x: 1, y: 0 }]]]);
  });

  test("shift with the down arrow saves a focused visual one row taller", async () => {
    expect.hasAssertions();

    const visual = new Visual({ h: 2, w: 2, x: 0, y: 0 });
    const onCommit = vi.fn<(...args: DashboardVisualEmits["commit"]) => void>();
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      attrs: { onCommit },
      props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [visual] },
    });
    await wrapper.get(".dashboard-grid-tile").trigger("keydown", { key: "ArrowDown", shiftKey: true });

    expect(onCommit.mock.calls).toStrictEqual([[[{ h: 3, id: visual.id, w: 2, x: 0, y: 0 }]]]);
  });

  test("an arrow key that would move a visual past the grid's last column saves nothing", async () => {
    expect.hasAssertions();

    const visual = new Visual({ h: 2, w: 2, x: columnNumber - 2, y: 0 });
    const onCommit = vi.fn<(...args: DashboardVisualEmits["commit"]) => void>();
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      attrs: { onCommit },
      props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [visual] },
    });
    await wrapper.get(".dashboard-grid-tile").trigger("keydown", { key: "ArrowRight" });

    expect(onCommit).not.toHaveBeenCalled();
  });

  test("an arrow key onto another visual under block overlap saves nothing", async () => {
    expect.hasAssertions();

    const visual = new Visual({ h: 2, w: 2, x: 0, y: 0 });
    const onCommit = vi.fn<(...args: DashboardVisualEmits["commit"]) => void>();
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      attrs: { onCommit },
      props: {
        collision: CollisionMode.Prevent,
        columnNumber,
        compactType,
        isEditable: true,
        rowHeight,
        visuals: [visual, new Visual({ h: 2, w: 2, x: 2, y: 0 })],
      },
    });
    await takeOne(wrapper.findAll(".dashboard-grid-tile")).trigger("keydown", { key: "ArrowRight" });

    expect(onCommit).not.toHaveBeenCalled();
  });

  test("enter opens the focused visual", async () => {
    expect.hasAssertions();

    const visual = new Visual({ h: 2, w: 2, x: 0, y: 0 });
    const onOpen = vi.fn<(...args: DashboardVisualEmits["open"]) => void>();
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      attrs: { onOpen },
      props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [visual] },
    });
    await wrapper.get(".dashboard-grid-tile").trigger("keydown", { key: "Enter" });

    expect(onOpen.mock.calls.map(([emitted]) => emitted.id)).toStrictEqual([visual.id]);
  });

  // A body drag released over another grid is handed to it with the group that grid stands for, read from its root. The
  // Grid under the pointer is stubbed, since a DOM without layout has no hit test, and the target mounts as a group's
  // Grid does
  test.each([
    ["a group's grid", v7()],
    ["the dashboard's own grid", undefined],
  ])(
    "a body drag released over %s hands the visual over with that grid's group",
    async (_description, targetGroupId) => {
      expect.hasAssertions();

      const visual = new Visual({ h: 2, w: 2, x: 0, y: 0 });
      const onTransfer = vi.fn<(...args: DashboardVisualEmits["transfer"]) => void>();
      const wrapper = await mountSuspendedInHost(DashboardGrid, {
        attrs: { onTransfer },
        props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [visual] },
      });
      const target = await mountSuspendedInHost(DashboardGrid, {
        attrs: { "data-group-id": targetGroupId },
        props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [] },
      });
      stubElementAtPoint(target.get(".dashboard-grid").element);
      // The release lands in the target's first cell, past its padding
      const releasePoint = { clientX: 10, clientY: 10 };
      const tile = wrapper.get(".dashboard-grid-tile");
      await tile.trigger("pointerdown", { button: 0, clientX: 0, clientY: 0, pointerId });
      await tile.trigger("pointermove", { buttons: 1, ...releasePoint, pointerId });
      await tile.trigger("pointerup", { ...releasePoint, pointerId });

      expect(onTransfer.mock.calls).toStrictEqual([
        [{ cell: { h: 2, w: 2, x: 0, y: 0 }, id: visual.id, targetGroupId }],
      ]);
    },
  );

  // The group at the depth cap holds one visual, which the drop lands on. The dragged group holds a group of its own,
  // So a move into the cap group would nest it past the cap, and the grid it is dropped on refuses it before that
  // Visual is pushed aside
  test("a body drag into a group its move would nest past the depth cap changes no visual's cell", async () => {
    expect.hasAssertions();

    const chain = createGroupChain(MAX_VISUAL_GROUP_DEPTH + 1);
    const cappedGroup = takeOne(listVisuals(chain), MAX_VISUAL_GROUP_DEPTH);
    const child = takeOne(cappedGroup.visuals ?? []);
    Object.assign(child, { h: 2, w: 2, x: 0, y: 0 });
    const movedGroup = new Visual({
      h: 2,
      type: VisualType.Group,
      visuals: [new Visual({ type: VisualType.Group, visuals: [] })],
      w: 2,
      x: 0,
      y: 0,
    });
    const visuals = [...chain, movedGroup];
    const dashboardStore = useDashboardStore();
    const { dashboard } = storeToRefs(dashboardStore);
    dashboard.value = new Dashboard({ visuals });
    const getCells = () => listVisuals(visuals).map(({ h, id, w, x, y }) => ({ h, id, w, x, y }));
    const cellsBefore = getCells();
    const onCommit = vi.fn<(...args: DashboardVisualEmits["commit"]) => void>();
    const onTransfer = vi.fn<(...args: DashboardVisualEmits["transfer"]) => void>();
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      attrs: { onTransfer },
      props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [movedGroup] },
    });
    const target = await mountSuspendedInHost(DashboardGrid, {
      attrs: { "data-group-id": cappedGroup.id, onCommit },
      props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [child] },
    });
    stubElementAtPoint(target.get(".dashboard-grid").element);
    // The release lands on the child's cell, past the target's padding
    const releasePoint = { clientX: 10, clientY: 10 };
    const tile = wrapper.get(".dashboard-grid-tile");
    await tile.trigger("pointerdown", { button: 0, clientX: 0, clientY: 0, pointerId });
    await tile.trigger("pointermove", { buttons: 1, ...releasePoint, pointerId });
    await tile.trigger("pointerup", { ...releasePoint, pointerId });

    expect(onCommit).not.toHaveBeenCalled();
    expect(onTransfer).not.toHaveBeenCalled();
    expect(getCells()).toStrictEqual(cellsBefore);
  });

  test("dropping a visual onto another", async () => {
    expect.hasAssertions();

    const visual = new Visual({ h: 2, w: 2, x: 0, y: 0 });
    const other = new Visual({ h: 2, w: 2, x: 2, y: 0 });
    const onCommit = vi.fn<(...args: DashboardVisualEmits["commit"]) => void>();
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      attrs: { onCommit },
      props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [visual, other] },
    });
    stubElementAtPoint(wrapper.get(".dashboard-grid").element);
    const tile = wrapper.get(".dashboard-grid-tile");
    await tile.trigger("pointerdown", { clientX: 0, clientY: 0, pointerId });
    await tile.trigger("pointermove", { buttons: 1, clientX: columnPitch * 2, clientY: 0, pointerId });
    await tile.trigger("pointerup", { clientX: columnPitch * 2, clientY: 0, pointerId });

    expect(onCommit.mock.calls).toStrictEqual([
      [
        [
          { h: 2, id: visual.id, w: 2, x: 2, y: 0 },
          { h: 2, id: other.id, w: 2, x: 2, y: 2 },
        ],
      ],
    ]);
  });

  test("swapping places with the visual dropped on", async () => {
    expect.hasAssertions();

    const visual = new Visual({ h: 2, w: 2, x: 0, y: 0 });
    const other = new Visual({ h: 2, w: 2, x: 2, y: 0 });
    const onCommit = vi.fn<(...args: DashboardVisualEmits["commit"]) => void>();
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      attrs: { onCommit },
      props: {
        collision: CollisionMode.Swap,
        columnNumber,
        compactType,
        isEditable: true,
        rowHeight,
        visuals: [visual, other],
      },
    });
    stubElementAtPoint(wrapper.get(".dashboard-grid").element);
    const tile = wrapper.get(".dashboard-grid-tile");
    await tile.trigger("pointerdown", { clientX: 0, clientY: 0, pointerId });
    await tile.trigger("pointermove", { buttons: 1, clientX: columnPitch * 2, clientY: 0, pointerId });
    await tile.trigger("pointerup", { clientX: columnPitch * 2, clientY: 0, pointerId });

    expect(onCommit.mock.calls).toStrictEqual([
      [
        [
          { h: 2, id: other.id, w: 2, x: 0, y: 0 },
          { h: 2, id: visual.id, w: 2, x: 2, y: 0 },
        ],
      ],
    ]);
  });

  // The top-left handle moves the west and north edges, so a drag past the bottom-right corner clamps the visual to one
  // Cell
  test("shrinking a visual to nothing", async () => {
    expect.hasAssertions();

    const visual = new Visual({ h: 2, w: 2, x: 2, y: 1 });
    const onCommit = vi.fn<(...args: DashboardVisualEmits["commit"]) => void>();
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      attrs: { onCommit },
      props: { collision, columnNumber, compactType: CompactType.None, isEditable: true, rowHeight, visuals: [visual] },
    });
    const handle = wrapper.get('[data-edge="NorthWest"]');
    await handle.trigger("pointerdown", { button: 0, clientX: 0, clientY: 0, pointerId });
    await handle.trigger("pointermove", { buttons: 1, clientX: columnPitch * 3, clientY: 150, pointerId });
    await handle.trigger("pointerup", { clientX: columnPitch * 3, clientY: 150, pointerId });

    expect(onCommit.mock.calls).toStrictEqual([[[{ h: 1, id: visual.id, w: 1, x: 3, y: 2 }]]]);
  });

  test("resizing from a side", async () => {
    expect.hasAssertions();

    const visual = new Visual({ h: 2, w: 2, x: 2, y: 0 });
    const onCommit = vi.fn<(...args: DashboardVisualEmits["commit"]) => void>();
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      attrs: { onCommit },
      props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [visual] },
    });
    const handle = wrapper.get('[data-edge="West"]');
    await handle.trigger("pointerdown", { button: 0, clientX: 0, clientY: 0, pointerId });
    await handle.trigger("pointermove", { buttons: 1, clientX: -columnPitch, clientY: 0, pointerId });
    await handle.trigger("pointerup", { clientX: -columnPitch, clientY: 0, pointerId });

    expect(onCommit.mock.calls).toStrictEqual([[[{ h: 2, id: visual.id, w: 3, x: 1, y: 0 }]]]);
  });

  test("resizing from a corner", async () => {
    expect.hasAssertions();

    const visual = new Visual({ h: 2, w: 2, x: 0, y: 1 });
    const onCommit = vi.fn<(...args: DashboardVisualEmits["commit"]) => void>();
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      attrs: { onCommit },
      props: { collision, columnNumber, compactType: CompactType.None, isEditable: true, rowHeight, visuals: [visual] },
    });
    const handle = wrapper.get('[data-edge="NorthEast"]');
    await handle.trigger("pointerdown", { button: 0, clientX: 0, clientY: 0, pointerId });
    await handle.trigger("pointermove", { buttons: 1, clientX: columnPitch, clientY: -50, pointerId });
    await handle.trigger("pointerup", { clientX: columnPitch, clientY: -50, pointerId });

    expect(onCommit.mock.calls).toStrictEqual([[[{ h: 3, id: visual.id, w: 3, x: 0, y: 0 }]]]);
  });

  test("moving with the arrow keys", async () => {
    expect.hasAssertions();

    const visual = new Visual({ h: 2, w: 2, x: 0, y: 0 });
    const onCommit = vi.fn<(...args: DashboardVisualEmits["commit"]) => void>();
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      attrs: { onCommit },
      props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [visual] },
    });
    await wrapper.get(".dashboard-grid-tile").trigger("keydown", { key: "ArrowRight" });

    expect(onCommit.mock.calls).toStrictEqual([[[{ h: 2, id: visual.id, w: 2, x: 1, y: 0 }]]]);
  });

  test("a step that changes a sized-to-content visual's height changes nothing", async () => {
    expect.hasAssertions();

    const visual = new Visual({ h: 2, isAutoHeight: true, w: 2, x: 0, y: 0 });
    const onCommit = vi.fn<(...args: DashboardVisualEmits["commit"]) => void>();
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      attrs: { onCommit },
      props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [visual] },
    });
    // The tile's content is measured once it mounts, and that measure is a commit of its own, so the step is read
    // Against it
    await flushPromises();

    expect(onCommit.mock.calls.length).toBeGreaterThan(0);

    // The array the spy keeps is the one it keeps appending to, so the commits are copied before the step
    const commitsBeforeStep = [...onCommit.mock.calls];
    await wrapper.get(".dashboard-grid-tile").trigger("keydown", { key: "ArrowDown", shiftKey: true });

    expect(onCommit.mock.calls).toStrictEqual(commitsBeforeStep);
  });

  // A sized-to-content visual draws handles only on its sides, so its bottom edge has no handle to drag
  test("a sized-to-content visual's bottom edge changes nothing", async () => {
    expect.hasAssertions();

    const visual = new Visual({ h: 2, isAutoHeight: true, w: 2, x: 0, y: 0 });
    const wrapper = await mountSuspendedInHost(DashboardGrid, {
      props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [visual] },
    });

    expect(wrapper.findAll(".dashboard-grid-handle").map((handle) => handle.attributes("data-edge"))).toStrictEqual([
      "East",
      "West",
    ]);
  });

  // A nested grid is this same component, so a group's own grid is given the check as the dashboard's grid is
  test("a group is solid to its grid and no other visual type is", async () => {
    expect.hasAssertions();

    await mountSuspendedInHost(DashboardGrid, {
      props: { collision, columnNumber, compactType, isEditable: true, rowHeight, visuals: [] },
    });
    const [, getOptions] = takeOne(vi.mocked(useGridLayout).mock.calls);
    const { checkIsSolid } = toValue(getOptions);
    const solidTypes = Object.values(VisualType).filter((type) => checkIsSolid?.(new Visual({ type })));

    expect(solidTypes).toStrictEqual([VisualType.Group]);
  });
});
