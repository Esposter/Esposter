// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiMeter from "#src/components/Ui/Meter.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { METER_BLOCK_COUNT } from "#src/services/ui/constants";
import { describe, expect, test } from "vitest";

describe("uiMeter", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "label";
    const valueText = "a";

    test("is a named meter out of a hundred, read out in words", () => {
      expect.hasAssertions();

      const component = mountInHost(UiMeter, { props: { label, value: 0, valueText } });
      const meter = component.get('[role="meter"]');

      expect(meter.attributes("role")).toBe("meter");
      expect(meter.attributes("aria-label")).toBe(label);
      expect(meter.attributes("aria-valuemin")).toBe("0");
      expect(meter.attributes("aria-valuemax")).toBe("100");
      expect(meter.attributes("aria-valuenow")).toBe("0");
      expect(meter.attributes("aria-valuetext")).toBe(valueText);
      expect(component.findAll("[data-filled]")).toHaveLength(0);
    });

    test.each([
      [50, "low"],
      [100, "high"],
    ])("fills a block a tenth at a time and, at %i, reaches its %s mark", (value, level) => {
      expect.hasAssertions();

      const component = mountInHost(UiMeter, { props: { high: 100, label, low: 50, value, valueText } });
      const meter = component.get('[role="meter"]');

      expect(component.findAll("[data-filled]")).toHaveLength((value / 100) * METER_BLOCK_COUNT);
      expect(meter.attributes("data-level")).toBe(level);
    });

    test("draws no level without marks, even at its top reading", () => {
      expect.hasAssertions();

      const component = mountInHost(UiMeter, { props: { label, value: 100, valueText } });
      const meter = component.get('[role="meter"]');

      expect(meter.attributes("data-level")).toBeUndefined();
    });
  });
});
