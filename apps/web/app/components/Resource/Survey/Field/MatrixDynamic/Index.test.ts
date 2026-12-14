// @vitest-environment happy-dom
import type { DOMWrapper } from "@vue/test-utils";
import type { Promisable } from "type-fest";
import type { SurveyAnswerValue, SurveyMatrixColumn, SurveyMatrixDynamicNode } from "vue-survey-engine-headless";

import { mountInHost } from "#shared/test/mountInHost.test";
import ResourceSurveyFieldMatrixDynamic from "#src/components/Resource/Survey/Field/MatrixDynamic/Index.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { takeOne } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { assert, describe, expect, test, vi } from "vitest";
import {
  MATRIX_CELL_RATING_COUNT,
  SurveyMatrixCellType,
  surveyMatrixDynamicNodePropsSchema,
  SurveyNodeType,
} from "vue-survey-engine-headless";

const mountMatrixDynamic = (node: SurveyMatrixDynamicNode, modelValue?: SurveyAnswerValue, error = "") => {
  const onUpdateModelValue = vi.fn<(answer?: SurveyAnswerValue) => Promisable<void>>(async (answer) => {
    await component.setProps({ modelValue: answer });
  });
  const component = mountInHost(ResourceSurveyFieldMatrixDynamic, {
    props: { error, isDisabled: false, modelValue, node, "onUpdate:modelValue": onUpdateModelValue },
  });
  return { component, onUpdateModelValue };
};

const getLabelText = (
  component: ReturnType<typeof mountMatrixDynamic>["component"],
  element: Pick<DOMWrapper<Element>, "attributes">,
) => {
  const labelledBy = element.attributes("aria-labelledby");
  assert.exists(labelledBy);

  return component.get(`[id="${labelledBy}"]`).text();
};

const findButton = (component: ReturnType<typeof mountMatrixDynamic>["component"], text: string) => {
  const button = component.findAll("button").find((item) => item.text() === text);
  assert.exists(button);

  return button;
};

describe("resourceSurveyFieldMatrixDynamic", () => {
  const columnName = "a";
  const label = "label";
  const createColumn = (cellType: SurveyMatrixCellType): SurveyMatrixColumn => ({
    cellType,
    choices: [],
    isRequired: false,
    name: columnName,
    title: columnName,
  });
  const createNode = (
    rowCount: number,
    minRowCount: number,
    maxRowCount: number,
    columns = [createColumn(SurveyMatrixCellType.Text)],
  ): SurveyMatrixDynamicNode => ({
    props: {
      ...surveyMatrixDynamicNodePropsSchema.parse({
        columns,
        maxRowCount,
        minRowCount,
        name: "b",
        rowCount,
        title: label,
      }),
      id: v7(),
    },
    type: SurveyNodeType.MatrixDynamic,
  });

  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const message = "message";
    const value = "b";

    test("is a table captioned by its title, with one row of cells per answer row", () => {
      expect.hasAssertions();

      const { component } = mountMatrixDynamic(createNode(1, 0, 2));

      expect(component.get("caption").text()).toBe(label);
      expect(component.findAll("tbody tr")).toHaveLength(1);
    });

    test("adds and removes rows only within its bounds", async () => {
      expect.hasAssertions();

      const { component } = mountMatrixDynamic(createNode(1, 1, 2));

      expect(component.get('[aria-label="Remove row"]').attributes("disabled")).toBe("");
      expect(findButton(component, "Add row").attributes("disabled")).toBeUndefined();

      await findButton(component, "Add row").trigger("click");
      await flushPromises();

      expect(component.findAll<HTMLInputElement>("tbody input").map(({ element }) => element.value)).toStrictEqual([
        "",
        "",
      ]);
      expect(component.get('[aria-label="Remove row"]').attributes("disabled")).toBeUndefined();
      expect(findButton(component, "Add row").attributes("disabled")).toBe("");
    });

    test("writes a text cell's answer into the record of its row", async () => {
      expect.hasAssertions();

      const { component, onUpdateModelValue } = mountMatrixDynamic(createNode(1, 0, 2));
      await component.get("input").setValue(value);

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith([{ [columnName]: value }]);
    });

    test("draws a comment cell as a box of two rows, and writes its text into its row", async () => {
      expect.hasAssertions();

      const { component, onUpdateModelValue } = mountMatrixDynamic(
        createNode(1, 0, 2, [createColumn(SurveyMatrixCellType.Comment)]),
      );
      await component.get("textarea").setValue(value);

      expect(component.get("textarea").attributes("rows")).toBe("2");
      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith([{ [columnName]: value }]);
    });

    test("removes a row by its remove button, leaving the other rows in their order", async () => {
      expect.hasAssertions();

      const { component } = mountMatrixDynamic(createNode(2, 0, 2), [{ [columnName]: "x" }, { [columnName]: value }]);
      await takeOne(component.findAll('[aria-label="Remove row"]'), 0).trigger("click");

      expect(component.findAll<HTMLInputElement>("tbody input").map(({ element }) => element.value)).toStrictEqual([
        value,
      ]);
    });

    test("names a rating cell's steps from one, one for each step of its scale", () => {
      expect.hasAssertions();

      const { component } = mountMatrixDynamic(createNode(1, 0, 2, [createColumn(SurveyMatrixCellType.Rating)]));

      expect(component.findAll('[role="radio"]').map((step) => step.text())).toStrictEqual(
        Array.from({ length: MATRIX_CELL_RATING_COUNT }, (_value, index) => String(index + 1)),
      );
    });

    test("writes the step pressed into its row as the number of that step", async () => {
      expect.hasAssertions();

      const step = 3;
      const { component, onUpdateModelValue } = mountMatrixDynamic(
        createNode(1, 0, 2, [createColumn(SurveyMatrixCellType.Rating)]),
      );
      await takeOne(component.findAll('[role="radio"]'), step - 1).trigger("click");

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith([{ [columnName]: step }]);
    });

    test("marks a required column's header, and gives its text and dropdown cells aria-required", () => {
      expect.hasAssertions();

      const { component } = mountMatrixDynamic(
        createNode(1, 0, 2, [
          { cellType: SurveyMatrixCellType.Text, choices: [], isRequired: true, name: "a", title: "a" },
          {
            cellType: SurveyMatrixCellType.Dropdown,
            choices: [{ text: "", value: "b" }],
            isRequired: true,
            name: "b",
            title: "b",
          },
        ]),
      );

      expect(component.findAll("th").map((header) => header.text())).toStrictEqual(["a * required", "b * required"]);
      expect(component.get("input").attributes("aria-required")).toBe("true");
      expect(component.get('[role="combobox"]').attributes("aria-required")).toBe("true");
    });

    test("names a required column's checkbox, boolean and rating cells by its header, which carries the word, and gives none aria-required", () => {
      expect.hasAssertions();

      const { component } = mountMatrixDynamic(
        createNode(1, 0, 2, [
          {
            cellType: SurveyMatrixCellType.Checkbox,
            choices: [{ text: "", value: "b" }],
            isRequired: true,
            name: "a",
            title: "a",
          },
          { cellType: SurveyMatrixCellType.Boolean, choices: [], isRequired: true, name: "c", title: "c" },
          { cellType: SurveyMatrixCellType.Rating, choices: [], isRequired: true, name: "d", title: "d" },
        ]),
      );
      const checkboxes = component.findAll('[role="checkbox"]');

      expect(checkboxes.map((checkbox) => checkbox.attributes("aria-required"))).toStrictEqual([undefined, undefined]);
      expect(getLabelText(component, component.get('[role="group"]'))).toBe("a * required");
      expect(getLabelText(component, takeOne(checkboxes, 1))).toBe("c * required");
      expect(getLabelText(component, component.get('[role="radiogroup"]'))).toBe("d * required");
      expect(component.get('[role="radiogroup"]').attributes("aria-required")).toBeUndefined();
    });

    test("leaves an optional column's header and cells unmarked", () => {
      expect.hasAssertions();

      const { component } = mountMatrixDynamic(
        createNode(1, 0, 2, [
          { cellType: SurveyMatrixCellType.Text, choices: [], isRequired: false, name: "a", title: "a" },
          {
            cellType: SurveyMatrixCellType.Dropdown,
            choices: [{ text: "", value: "b" }],
            isRequired: false,
            name: "b",
            title: "b",
          },
        ]),
      );

      expect(component.findAll("th").map((header) => header.text())).toStrictEqual(["a", "b"]);
      expect(component.get("input").attributes("aria-required")).toBeUndefined();
      expect(component.get('[role="combobox"]').attributes("aria-required")).toBeUndefined();
    });

    test("shows its error beside the table, which describes itself by it, and marks each cell invalid", () => {
      expect.hasAssertions();

      const { component } = mountMatrixDynamic(createNode(1, 0, 2), undefined, message);
      const alert = component.get('[role="alert"]');

      expect(alert.text()).toBe(message);
      expect(component.get("table").attributes("aria-describedby")).toBe(alert.attributes("id"));
      expect(component.get("table").attributes("aria-invalid")).toBeUndefined();
      expect(component.get("input").attributes("aria-invalid")).toBe("true");
    });
  });

  test("a disabled rating cell keeps its answer, which a press does not change", async () => {
    expect.hasAssertions();

    const onUpdateModelValue = vi.fn<(answer?: SurveyAnswerValue) => void>();
    const component = mountInHost(ResourceSurveyFieldMatrixDynamic, {
      props: {
        error: "",
        isDisabled: true,
        modelValue: [{ [columnName]: 1 }],
        node: createNode(1, 0, 2, [createColumn(SurveyMatrixCellType.Rating)]),
        "onUpdate:modelValue": onUpdateModelValue,
      },
    });
    await flushPromises();
    const step = component.findAll('[role="radio"]')[1];
    assert.exists(step);
    await step.trigger("click");

    expect(component.findAll('[role="radio"]').map((radio) => radio.attributes("aria-checked"))).toStrictEqual([
      "true",
      ...Array.from({ length: MATRIX_CELL_RATING_COUNT - 1 }, () => "false"),
    ]);
    expect(onUpdateModelValue).not.toHaveBeenCalled();
  });
});
