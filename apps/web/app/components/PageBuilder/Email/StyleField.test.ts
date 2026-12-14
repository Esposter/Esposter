// @vitest-environment nuxt
import type { EmailStyleField } from "#src/models/pageBuilder/EmailStyleField";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PageBuilderEmailStyleField from "#src/components/PageBuilder/Email/StyleField.vue";
import { flushPromises } from "@vue/test-utils";
import { MjmlAttributeKind } from "mjml-blocks";
import { describe, expect, test, vi } from "vitest";

describe("pageBuilderEmailStyleField", () => {
  const FIELD_NAME = "a";
  const ENUM_OPTION = "a";
  const ENUM_OTHER_OPTION = "b";
  const COLOR_VALUE = "#123456";
  const createField = (type: EmailStyleField["type"], overrides: Partial<EmailStyleField> = {}): EmailStyleField => ({
    isSet: false,
    name: FIELD_NAME,
    placeholder: "",
    type,
    value: "",
    ...overrides,
  });

  test("an enum field is drawn as a select of its options", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(PageBuilderEmailStyleField, {
      props: { field: createField({ kind: MjmlAttributeKind.Enum, options: [ENUM_OPTION, ENUM_OTHER_OPTION] }) },
    });

    // The select opens onto its options, which are read as the reader sees them: each by its name and its value
    await component.get('[role="combobox"]').trigger("click");
    await flushPromises();

    expect(
      component
        .findAll('[role="option"]')
        .map((option) => ({ title: option.text(), value: option.attributes("data-id") })),
    ).toStrictEqual([
      { title: ENUM_OPTION, value: ENUM_OPTION },
      { title: ENUM_OTHER_OPTION, value: ENUM_OTHER_OPTION },
    ]);
  });

  test("a colour field is drawn as a colour control whose pick is written as its value", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(value: string) => void>();
    const component = await mountSuspendedInHost(PageBuilderEmailStyleField, {
      attrs: { onUpdate },
      props: { field: createField({ kind: MjmlAttributeKind.Color }) },
    });
    await component.get<HTMLInputElement>('input[type="color"]').setValue(COLOR_VALUE);

    expect(onUpdate).toHaveBeenCalledExactlyOnceWith(COLOR_VALUE);
  });

  test("a boolean field is drawn as a switch whose value is written as the MJML string", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(value: string) => void>();
    const component = await mountSuspendedInHost(PageBuilderEmailStyleField, {
      attrs: { onUpdate },
      props: { field: createField({ kind: MjmlAttributeKind.Boolean }, { placeholder: "false" }) },
    });
    await component.get('[role="switch"]').trigger("click");

    expect(component.get('[role="switch"]').attributes("aria-checked")).toBe("false");
    expect(onUpdate).toHaveBeenCalledExactlyOnceWith("true");
  });

  test("reset is offered only once the node sets the field", async () => {
    expect.hasAssertions();

    const unsetComponent = await mountSuspendedInHost(PageBuilderEmailStyleField, {
      props: { field: createField({ kind: MjmlAttributeKind.String }) },
    });
    const onReset = vi.fn<() => void>();
    const setComponent = await mountSuspendedInHost(PageBuilderEmailStyleField, {
      attrs: { onReset },
      props: { field: createField({ kind: MjmlAttributeKind.String }, { isSet: true, value: ENUM_OPTION }) },
    });
    await setComponent.get(`[aria-label="Reset ${FIELD_NAME}"]`).trigger("click");

    expect(unsetComponent.find(`[aria-label="Reset ${FIELD_NAME}"]`).exists()).toBe(false);
    expect(onReset).toHaveBeenCalledExactlyOnceWith();
  });
});
