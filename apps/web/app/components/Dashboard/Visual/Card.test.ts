// @vitest-environment nuxt
import type { AxisVisualPropsData } from "#src/models/dashboard/AxisVisualPropsData";

import { Visual } from "#shared/models/dashboard/data/Visual";
import { VisualType } from "#shared/models/dashboard/data/VisualType";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import DashboardVisualCard from "#src/components/Dashboard/Visual/Card.vue";
import { describe, expect, test } from "vitest";

describe("dashboardVisualCard", () => {
  const name = "a";

  test("a card abbreviates a large number", async () => {
    expect.hasAssertions();

    const data: AxisVisualPropsData = { series: [{ data: [1000], name }] };
    const wrapper = await mountSuspendedInHost(DashboardVisualCard, {
      props: { data, visual: new Visual({ type: VisualType.Card }) },
    });

    expect(wrapper.findAll("span").map((span) => span.text())).toStrictEqual(["1K", name]);
  });

  test("a card shows the label its owner wrote over the default", async () => {
    expect.hasAssertions();

    const data: AxisVisualPropsData = { series: [{ data: [412], name }] };
    const visual = new Visual({ type: VisualType.Card });
    visual.chart.configuration.title = "a";
    const wrapper = await mountSuspendedInHost(DashboardVisualCard, { props: { data, visual } });

    expect(wrapper.findAll("span").map((span) => span.text())).toStrictEqual(["412", "a"]);
  });
});
