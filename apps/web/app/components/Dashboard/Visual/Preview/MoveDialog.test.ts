// @vitest-environment nuxt
import { Dashboard } from "#shared/models/dashboard/data/Dashboard";
import { Visual } from "#shared/models/dashboard/data/Visual";
import { VisualType } from "#shared/models/dashboard/data/VisualType";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import DashboardVisualPreviewMoveDialog from "#src/components/Dashboard/Visual/Preview/MoveDialog.vue";
import { useDashboardStore } from "#src/store/dashboard/index";
import { useVisualStore } from "#src/store/dashboard/visual";
import { describe, expect, test, vi } from "vitest";

// The move writes into the dashboard the store holds, so the test starts from the visuals it names
const loadDashboard = (visuals: Visual[]) => {
  const dashboardStore = useDashboardStore();
  const { dashboard } = storeToRefs(dashboardStore);
  dashboard.value = new Dashboard({ visuals });
};

describe("dashboardVisualPreviewMoveDialog", () => {
  test("choosing a group moves the visual into it, and closes", async () => {
    expect.hasAssertions();

    const visual = new Visual({ type: VisualType.Card });
    const group = new Visual({ type: VisualType.Group, visuals: [] });
    loadDashboard([visual, group]);
    const onUpdateModelValue = vi.fn<(modelValue: boolean) => void>();
    const wrapper = await mountSuspendedInHost(DashboardVisualPreviewMoveDialog, {
      attrs: { "onUpdate:modelValue": onUpdateModelValue },
      props: { modelValue: true, visual },
    });
    // The visual's only target is the group, so its option is the one the dialog lists
    await wrapper.get("[ui-item]").trigger("click");
    const visualStore = useVisualStore();
    const { visuals } = storeToRefs(visualStore);

    expect({
      closed: onUpdateModelValue.mock.calls,
      layout: visuals.value.map((top) => top.visuals?.map(({ id }) => id)),
    }).toStrictEqual({ closed: [[false]], layout: [[visual.id]] });
  });

  // The dialog names no cell, so the store places the visual past the card, at the group's first free cell.
  test("choosing a group places the visual at the group's first free cell", async () => {
    expect.hasAssertions();

    const groupCard = new Visual({ type: VisualType.Card });
    const group = new Visual({ type: VisualType.Group, visuals: [groupCard] });
    const visual = new Visual({ type: VisualType.Card, x: 4 });
    loadDashboard([group, visual]);
    const wrapper = await mountSuspendedInHost(DashboardVisualPreviewMoveDialog, {
      props: { modelValue: true, visual },
    });
    // The visual's only target is the group, so its option is the one the dialog lists
    await wrapper.get("[ui-item]").trigger("click");
    const visualStore = useVisualStore();
    const { visuals } = storeToRefs(visualStore);

    expect(visuals.value.map((top) => top.visuals?.map(({ id, x, y }) => ({ id, x, y })))).toStrictEqual([
      [
        { id: groupCard.id, x: 0, y: 0 },
        { id: visual.id, x: 4, y: 0 },
      ],
    ]);
  });

  // The choices are the dialog's body itself, which pads them and holds them in the frame, not a wrapper of their own
  test("the choices are the dialog's body, with no wrapper of their own", async () => {
    expect.hasAssertions();

    const visual = new Visual({ type: VisualType.Card });
    const group = new Visual({ type: VisualType.Group, visuals: [] });
    loadDashboard([visual, group]);
    const wrapper = await mountSuspendedInHost(DashboardVisualPreviewMoveDialog, {
      props: { modelValue: true, visual },
    });

    expect(wrapper.get("[ui-item]").element.parentElement?.parentElement).toBe(wrapper.get("[ui-region-body]").element);
  });
});
