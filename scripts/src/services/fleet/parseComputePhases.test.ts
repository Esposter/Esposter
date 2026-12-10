import { ComputeKind } from "#src/models/fleet/ComputeKind";
import { parseComputePhases } from "#src/services/fleet/parseComputePhases";
import { describe, expect, test } from "vitest";

describe(parseComputePhases, () => {
  test("reads each row's folder, kind and phase, and skips a phase off the list and a row past the section", () => {
    expect.hasAssertions();

    expect(
      parseComputePhases(
        [
          "## Phases",
          "",
          "| Area | Page | Kind | Phase |",
          "| :--- | :--- | :--- | :---: |",
          "| a | [a](a/design.md) | Screen | 4 |",
          "| b | [b](b/design.md) | Region | 8 |",
          "",
          "## Bars",
          "",
          "| c | [c](c/design.md) | Scene | 1 |",
          "",
        ].join("\n"),
      ),
    ).toStrictEqual(new Map([["a", { kind: ComputeKind.Screen, phase: 4 }]]));
  });

  test("throws on a row whose kind is not a compute kind, naming its page", () => {
    expect.hasAssertions();

    expect(() =>
      parseComputePhases(["## Phases", "", "| a | [a](a/design.md) | a | 4 |", ""].join("\n")),
    ).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a/design.md, its Kind is a, not one of Screen, Region, Scene, Pieces, Dataset]`,
    );
  });

  test("throws on two rows naming one folder, naming the folder", () => {
    expect.hasAssertions();

    expect(() =>
      parseComputePhases(
        ["## Phases", "", "| a | [a](a/design.md) | Screen | 4 |", "| a | [a](a/design.md) | Region | 6 |", ""].join(
          "\n",
        ),
      ),
    ).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a, more than one row of the Phases table names it]`,
    );
  });
});
