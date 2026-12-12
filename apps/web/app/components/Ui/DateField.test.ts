// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import UiDateField from "#src/components/Ui/DateField.vue";
import { getDaySelector } from "#src/components/Ui/getDaySelector.test";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { getZonedDateTime } from "@esposter/shared";
import { describe, expect, test, vi } from "vitest";

describe("uiDateField", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "label";
    const epoch = new Date(0);
    const epochZonedDateTime = getZonedDateTime(epoch);
    const nextDay = epochZonedDateTime.toPlainDate().add({ days: 1 });

    test("is a trigger named by its label, described by what it holds, that opens a calendar named the same", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiDateField, { props: { label, modelValue: epoch } });
      const trigger = component.get("button[aria-describedby]");

      expect(trigger.attributes("aria-label")).toBe(label);
      expect(
        component
          .get(`#${trigger.attributes("aria-describedby")}`)
          .find("time")
          .exists(),
      ).toBe(true);
      expect(component.get('[role="grid"]').attributes("aria-label")).toBe(label);
    });

    test("passes what a call site sets, such as an invalid mark, on its trigger", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiDateField, {
        attrs: { "aria-invalid": "true" },
        props: { label, modelValue: undefined },
      });

      expect(component.get("button").attributes("aria-invalid")).toBe("true");
    });

    test("cannot be opened or emptied while it is disabled", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiDateField, {
        props: { isClearable: true, isDisabled: true, label, modelValue: epoch },
      });

      expect(component.get("button[aria-describedby]").attributes("disabled")).toBe("");
      expect(component.find(`button[aria-label="Clear ${label}"]`).exists()).toBe(false);
    });

    test("moves to the day chosen and keeps the time it held", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(date: Date) => void>();
      const component = await mountSuspendedInHost(UiDateField, {
        attrs: { "onUpdate:modelValue": onUpdateModelValue },
        props: { isTime: true, label, modelValue: epoch },
      });
      await component.get(getDaySelector(nextDay.toString())).trigger("click");

      expect(
        onUpdateModelValue.mock.calls.map(([date]) => {
          const zonedDateTime = getZonedDateTime(date);
          return [zonedDateTime.toPlainDate().toString(), zonedDateTime.toPlainTime().toString()];
        }),
      ).toStrictEqual([[nextDay.toString(), epochZonedDateTime.toPlainTime().toString()]]);
    });

    test("moves a moment before its earliest onto the earliest", async () => {
      expect.hasAssertions();

      // A minute past the epoch's next day, so its own day at the epoch's time is a minute too early
      const min = new Date(Temporal.Duration.from({ days: 1, minutes: 1 }).total("milliseconds"));
      const onUpdateModelValue = vi.fn<(date: Date) => void>();
      const component = await mountSuspendedInHost(UiDateField, {
        attrs: { "onUpdate:modelValue": onUpdateModelValue },
        props: { isTime: true, label, min, modelValue: epoch },
      });
      const minDate = getZonedDateTime(min).toPlainDate();
      await component.get(getDaySelector(minDate.toString())).trigger("click");

      expect(onUpdateModelValue.mock.calls).toStrictEqual([[min]]);
    });

    test("empties on its clear button only where it may be empty", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(date?: Date) => void>();
      const component = await mountSuspendedInHost(UiDateField, {
        attrs: { "onUpdate:modelValue": onUpdateModelValue },
        props: { label, modelValue: epoch },
      });

      expect(component.find(`[aria-label="Clear ${label}"]`).exists()).toBe(false);

      await component.setProps({ isClearable: true });
      await component.get(`[aria-label="Clear ${label}"]`).trigger("click");

      expect(onUpdateModelValue.mock.calls).toStrictEqual([[undefined]]);
    });
  });
});
