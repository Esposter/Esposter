import { describe, expect, test } from "vitest";

import { readPersonaSpinner } from "./readPersonaSpinner";

describe(readPersonaSpinner, () => {
  const SPINNER = { label: "a", tips: ["a"], verbs: ["a"] };

  test("reads the shape the spinner script prints back whole", () => {
    expect.hasAssertions();

    expect(readPersonaSpinner(JSON.stringify(SPINNER))).toStrictEqual(SPINNER);
  });

  test.each([
    { name: "a missing label", spinner: { tips: ["a"], verbs: ["a"] } },
    { name: "tips that are not all strings", spinner: { ...SPINNER, tips: ["a", 1] } },
    { name: "verbs that are not an array", spinner: { ...SPINNER, verbs: "a" } },
  ])("reads $name as no spinner", ({ spinner }) => {
    expect.hasAssertions();

    expect(readPersonaSpinner(JSON.stringify(spinner))).toBeUndefined();
  });
});
