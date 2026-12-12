// @vitest-environment nuxt
import type { TodoListStep } from "#shared/models/resource/todoList/TodoListStep";

import { TODO_LIST_ITEM_STEPS_MAX_LENGTH } from "#shared/services/resource/item/constants";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceTodoListSteps from "#src/components/Resource/TodoList/Steps/Index.vue";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";

describe("resourceTodoListSteps", () => {
  const name = "name";

  test("adds a step on Enter without letting the key reach the dialog's form", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(steps: TodoListStep[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceTodoListSteps, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: { modelValue: undefined },
    });
    const field = wrapper.get('input[placeholder="Add step"]');
    await field.setValue(name);
    await flushPromises();
    const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key: "Enter" });
    field.element.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);

    const emittedNames = onUpdate.mock.calls.map(([steps]) => steps.map((step) => step.name));

    expect(emittedNames).toStrictEqual([[name]]);
  });

  test("adds no step named only with spaces", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(steps?: TodoListStep[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceTodoListSteps, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: { modelValue: undefined },
    });
    await wrapper.get('input[placeholder="Add step"]').setValue("   ");
    await wrapper.get('input[placeholder="Add step"]').trigger("keydown", { key: "Enter" });

    expect(onUpdate).not.toHaveBeenCalled();
  });

  test("adds no step past the most the item's schema takes", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(steps?: TodoListStep[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceTodoListSteps, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: { modelValue: Array.from({ length: TODO_LIST_ITEM_STEPS_MAX_LENGTH }, () => ({ id: v7(), name })) },
    });
    const field = wrapper.get('input[placeholder="Add step"]');
    await field.setValue(name);
    await field.trigger("keydown", { key: "Enter" });

    expect(onUpdate).not.toHaveBeenCalled();
  });

  test("leaves no steps key once the last step is removed", async () => {
    expect.hasAssertions();

    const onUpdate = vi.fn<(steps?: TodoListStep[]) => void>();
    const wrapper = await mountSuspendedInHost(ResourceTodoListSteps, {
      attrs: { "onUpdate:modelValue": onUpdate },
      props: { modelValue: [{ id: v7(), name }] },
    });
    await wrapper.get('[aria-label="Remove step"]').trigger("click");

    expect(onUpdate.mock.calls).toStrictEqual([[undefined]]);
  });
});
