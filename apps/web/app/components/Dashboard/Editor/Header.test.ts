// @vitest-environment nuxt
import { Dashboard } from "#shared/models/dashboard/data/Dashboard";
import { Visual } from "#shared/models/dashboard/data/Visual";
import { VisualType } from "#shared/models/dashboard/data/VisualType";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import DashboardEditorHeader from "#src/components/Dashboard/Editor/Header.vue";
import { useDashboardStore } from "#src/store/dashboard/index";
import { useVisualStore } from "#src/store/dashboard/visual";
import { describe, expect, test } from "vitest";

describe("dashboardEditorHeader", () => {
  test("counts every visual of the tree, a group's included", async () => {
    expect.hasAssertions();

    const dashboardStore = useDashboardStore();
    const { dashboard } = storeToRefs(dashboardStore);
    dashboard.value = new Dashboard({
      visuals: [
        new Visual({
          type: VisualType.Group,
          visuals: [new Visual({ type: VisualType.Bar }), new Visual({ type: VisualType.Table, x: 4 })],
        }),
        new Visual({ type: VisualType.Card, x: 8 }),
      ],
    });
    const wrapper = await mountSuspendedInHost(DashboardEditorHeader);

    expect(wrapper.get("p").text()).toBe("4 visuals");
  });

  test("adding a visual to a dashboard with visuals", async () => {
    expect.hasAssertions();

    const dashboardStore = useDashboardStore();
    const { dashboard } = storeToRefs(dashboardStore);
    dashboard.value = new Dashboard({
      visuals: [new Visual({ type: VisualType.Card }), new Visual({ type: VisualType.Card, x: 4 })],
    });
    const wrapper = await mountSuspendedInHost(DashboardEditorHeader);
    await wrapper
      .findAll("button")
      .find((button) => button.text() === "Add visual")
      ?.trigger("click");
    const visualStore = useVisualStore();
    const { visuals } = storeToRefs(visualStore);

    expect(visuals.value.map(({ type, x, y }) => ({ type, x, y }))).toStrictEqual([
      { type: VisualType.Card, x: 0, y: 0 },
      { type: VisualType.Card, x: 4, y: 0 },
      { type: VisualType.Area, x: 8, y: 0 },
    ]);
  });
});
