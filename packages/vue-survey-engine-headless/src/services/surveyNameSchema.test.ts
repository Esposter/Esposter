import { surveyNameSchema } from "#src/services/surveyNameSchema";
import { RESERVED_RECORD_KEY } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe("surveyNameSchema", () => {
  test("a name refuses the reserved name, and a name only starting with it is accepted", () => {
    expect.hasAssertions();

    expect(surveyNameSchema.safeParse(RESERVED_RECORD_KEY).success).toBe(false);
    expect(surveyNameSchema.safeParse(`${RESERVED_RECORD_KEY}1`).success).toBe(true);
  });
});
