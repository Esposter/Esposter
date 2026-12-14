import type { VueWrapper } from "@vue/test-utils";

import { flushPromises } from "@vue/test-utils";
import { describe } from "vitest";

// What a person does to a form, done to the DOM it draws: the field is found by the label that names it, a choice is
// Made from the list the select opens, and a file is picked through the input the browser would fill. A test reads the
// Result in the DOM or the store, so none of it reaches into a component's instance

export const setFieldValue = async (scope: Pick<VueWrapper, "findAll" | "get">, label: string, value: string) => {
  const labelElement = scope.findAll("label").find((element) => element.text().startsWith(label));
  if (!labelElement) throw new Error(`No field is labelled ${label}`);
  await scope.get(`[id="${labelElement.attributes("for")}"]`).setValue(value);
  await flushPromises();
};

// The select inside the scope is opened and the option carrying the value is clicked
export const chooseOption = async (scope: Pick<VueWrapper, "get">, value: string) => {
  await scope.get('[role="combobox"]').trigger("click");
  await flushPromises();
  await scope.get(`[role="option"][data-id="${value}"]`).trigger("click");
  await flushPromises();
};

// The select inside the scope is opened as a person opens it, and its options are read off the list it opens:
// Each is taken as its title and the value it carries
export const readOptions = async (scope: Pick<VueWrapper, "findAll" | "get">, selector = '[role="combobox"]') => {
  await scope.get(selector).trigger("click");
  await flushPromises();
  return scope
    .findAll('[role="option"]')
    .map((option) => ({ title: option.text(), value: option.attributes("data-id") }));
};

// The form is submitted as the browser does on Enter or its submit button: the form's own checks run, and it goes
// Through only when every field passes
export const submitForm = async (scope: Pick<VueWrapper, "get">) => {
  await scope.get("form").trigger("submit");
  await flushPromises();
};

export const chooseFile = async (scope: Pick<VueWrapper, "get">, file: File) => {
  const input = scope.get<HTMLInputElement>('input[type="file"]');
  Object.defineProperty(input.element, "files", { configurable: true, value: [file] });
  await input.trigger("change");
  await flushPromises();
};

describe.todo("driveFields");
