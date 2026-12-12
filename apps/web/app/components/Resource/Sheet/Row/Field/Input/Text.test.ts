// @vitest-environment nuxt
import { StringColumn } from "#shared/models/resource/sheet/column/StringColumn";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSheetRowFieldInputText from "#src/components/Resource/Sheet/Row/Field/Input/Text.vue";
import { describe, expect, test, vi } from "vitest";

describe("resourceSheetRowFieldInputText", () => {
  const column = new StringColumn();

  test("stores a cell of only spaces as the empty value", async () => {
    expect.hasAssertions();

    const onUpdateModelValue = vi.fn<(modelValue: null | number | string) => void>();
    const component = await mountSuspendedInHost(ResourceSheetRowFieldInputText, {
      attrs: { "onUpdate:modelValue": onUpdateModelValue },
      props: { column, modelValue: "a" },
    });
    await component.get("input").setValue(" ");

    expect(onUpdateModelValue.mock.calls).toStrictEqual([[null]]);
  });
});
