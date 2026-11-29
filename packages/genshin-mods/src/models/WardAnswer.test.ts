import { describe, expect, test } from "vitest";

import { WardAnswer, WardAnswers } from "./WardAnswer";

describe("ward answers", () => {
  test("offers every answer the ward can take", () => {
    expect.hasAssertions();

    expect([...WardAnswers].toSorted()).toStrictEqual(Object.values(WardAnswer).toSorted());
  });
});
