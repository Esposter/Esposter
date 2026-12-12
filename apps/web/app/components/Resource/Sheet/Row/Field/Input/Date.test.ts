// @vitest-environment nuxt
import { DateColumn } from "#shared/models/resource/sheet/column/DateColumn";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { formatDate } from "#shared/util/date/formatDate";
import ResourceSheetRowFieldInputDate from "#src/components/Resource/Sheet/Row/Field/Input/Date.vue";
import { getDaySelector } from "#src/components/Ui/getDaySelector.test";
import { getZonedDateTime } from "@esposter/shared";
import { describe, expect, test, vi } from "vitest";

describe("resourceSheetRowFieldInputDate", () => {
  const column = new DateColumn();
  const epoch = new Date(0);
  const nextDay = getZonedDateTime(epoch).toPlainDate().add({ days: 1 });

  test("writes the day chosen in the column's own format", async () => {
    expect.hasAssertions();

    const onUpdateModelValue = vi.fn<(modelValue: null | string) => void>();
    const component = await mountSuspendedInHost(ResourceSheetRowFieldInputDate, {
      attrs: { "onUpdate:modelValue": onUpdateModelValue },
      props: { column, modelValue: formatDate(epoch, column.format) },
    });
    await component.get(getDaySelector(nextDay.toString())).trigger("click");

    expect(onUpdateModelValue.mock.calls).toStrictEqual([
      [formatDate(new Date(getZonedDateTime(epoch).add({ days: 1 }).epochMilliseconds), column.format)],
    ]);
  });

  test("empties the cell on its clear button", async () => {
    expect.hasAssertions();

    const onUpdateModelValue = vi.fn<(modelValue: null | string) => void>();
    const component = await mountSuspendedInHost(ResourceSheetRowFieldInputDate, {
      attrs: { "onUpdate:modelValue": onUpdateModelValue },
      props: { column, modelValue: formatDate(epoch, column.format) },
    });
    await component.get(`[aria-label="Clear ${column.name}"]`).trigger("click");

    expect(onUpdateModelValue.mock.calls).toStrictEqual([[null]]);
  });
});
