import { describe, expect, test } from "vitest";

import { readPersonaSpinner } from "./readPersonaSpinner";

describe(readPersonaSpinner, () => {
  const SPINNER = { label: "name", tips: ["tip"], verbs: ["verb"] };

  test("reads the shape the spinner script prints back whole", () => {
    expect.hasAssertions();

    expect(readPersonaSpinner(JSON.stringify(SPINNER))).toStrictEqual(SPINNER);
  });

  test.each([
    { name: "a missing label", spinner: { tips: ["tip"], verbs: ["verb"] } },
    { name: "tips that are not all strings", spinner: { ...SPINNER, tips: ["tip", 1] } },
    { name: "verbs that are not an array", spinner: { ...SPINNER, verbs: "verb" } },
  ])("reads $name as no spinner", ({ spinner }) => {
    expect.hasAssertions();

    expect(readPersonaSpinner(JSON.stringify(spinner))).toBeUndefined();
  });
});
