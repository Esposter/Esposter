// @vitest-environment nuxt
import { StringColumn } from "#shared/models/resource/sheet/column/StringColumn";
import ResourceSheetRowFieldInputText from "#src/components/Resource/Sheet/Row/Field/Input/Text.vue";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, test } from "vitest";

describe("resourceSheetRowFieldInputText", () => {
  const column = new StringColumn();

  test("stores a cell of only spaces as the empty value", async () => {
    expect.hasAssertions();

    const component = await mountSuspended(ResourceSheetRowFieldInputText, { props: { column, modelValue: "a" } });
    await component.get("input").setValue(" ");

    expect(component.emitted("update:modelValue")).toStrictEqual([[null]]);
  });
});
