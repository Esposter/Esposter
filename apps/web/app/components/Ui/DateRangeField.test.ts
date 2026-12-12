// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import UiDateRangeField from "#src/components/Ui/DateRangeField.vue";
import { getDaySelector } from "#src/components/Ui/getDaySelector.test";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { TEST_EPOCH_DATE } from "#src/services/ui/constants.test";
import { describe, expect, test, vi } from "vitest";

describe("uiDateRangeField", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "label";
    const epoch = TEST_EPOCH_DATE;
    const nextDay = epoch.add({ days: 1 });
    const nextDayIsoString = new Date(Temporal.Duration.from({ days: 1 }).total("milliseconds")).toISOString();

    test("is a trigger named by its label, described by the two days it holds, that opens a range calendar named the same", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiDateRangeField, { props: { from: epoch, label, to: nextDay } });
      const trigger = component.get("button[aria-describedby]");

      expect(trigger.attributes("aria-label")).toBe(label);
      expect(
        component
          .get(`#${trigger.attributes("aria-describedby")}`)
          .findAll("time")
          .map((time) => time.attributes("datetime")),
      ).toStrictEqual([new Date(0).toISOString(), nextDayIsoString]);
      expect(component.get('[role="grid"]').attributes("aria-label")).toBe(label);
      expect(component.get('[role="grid"]').attributes("aria-multiselectable")).toBe("true");
    });

    test("ends the range on the second day pressed", async () => {
      expect.hasAssertions();

      const onUpdateTo = vi.fn<(date: Temporal.PlainDate) => void>();
      const component = await mountSuspendedInHost(UiDateRangeField, {
        attrs: { "onUpdate:to": onUpdateTo },
        props: { from: epoch, label },
      });
      await component.get(getDaySelector(nextDay.toString())).trigger("click");

      expect(onUpdateTo.mock.calls.map(([date]) => date.toString())).toStrictEqual([nextDay.toString()]);
    });

    test("empties both ends on its one clear button, drawn only while it holds a day", async () => {
      expect.hasAssertions();

      const onUpdateFrom = vi.fn<(date?: Temporal.PlainDate) => void>();
      const onUpdateTo = vi.fn<(date?: Temporal.PlainDate) => void>();
      const component = await mountSuspendedInHost(UiDateRangeField, {
        attrs: { "onUpdate:from": onUpdateFrom, "onUpdate:to": onUpdateTo },
        props: { label },
      });

      expect(component.find(`[aria-label="Clear ${label}"]`).exists()).toBe(false);

      await component.setProps({ from: epoch, to: nextDay });
      await component.get(`[aria-label="Clear ${label}"]`).trigger("click");

      expect(onUpdateFrom.mock.calls).toStrictEqual([[undefined]]);
      expect(onUpdateTo.mock.calls).toStrictEqual([[undefined]]);
    });

    // A caller can bound the range on one side only, and a field holding its end is not empty
    test("shows and clears a range that has only its end", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiDateRangeField, { props: { label, to: nextDay } });
      const trigger = component.get("button[aria-describedby]");

      expect(
        component
          .get(`#${trigger.attributes("aria-describedby")}`)
          .findAll("time")
          .map((time) => time.attributes("datetime")),
      ).toStrictEqual([nextDayIsoString]);
      expect(component.find(`[aria-label="Clear ${label}"]`).exists()).toBe(true);
    });
  });
});
