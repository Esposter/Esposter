// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import StyledApexChart from "#src/components/Styled/ApexChart.client.vue";
import { stubApexChartEngine } from "#src/services/styled/stubApexChartEngine.test";
import { takeOne } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { afterEach, describe, expect, test, vi } from "vitest";

// The engine measures its SVG as it draws, which happy-dom cannot lay out, so its drawing is stubbed and what is under
// Test is when the component builds, updates and tears the engine down
describe(StyledApexChart, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("#45 emits load once the chart has rendered, and hands out its instance from then on", async () => {
    expect.hasAssertions();

    const { render } = stubApexChartEngine();
    const onLoad = vi.fn<() => void>();
    const chart = shallowRef<InstanceType<typeof StyledApexChart>>();
    await mountSuspendedInHost(() => h(StyledApexChart, { onLoad, ref: chart, series: [] }));
    await flushPromises();

    expect(onLoad.mock.calls).toStrictEqual([[]]);
    expect(chart.value?.getChart()).toBe(takeOne(render.mock.contexts));
  });

  test("#129 rebuilds the chart when its options change the chart type", async () => {
    expect.hasAssertions();

    const { destroy, render, updateOptions } = stubApexChartEngine();
    const component = await mountSuspendedInHost(StyledApexChart, {
      props: { options: { chart: { type: "bar" } }, series: [] },
    });
    await flushPromises();
    await component.setProps({ options: { chart: { type: "line" } } });
    await flushPromises();

    expect(destroy).toHaveBeenCalledTimes(1);
    expect(render).toHaveBeenCalledTimes(2);
    expect(updateOptions).not.toHaveBeenCalled();
  });
});
