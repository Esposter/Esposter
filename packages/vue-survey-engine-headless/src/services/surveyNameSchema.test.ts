import { RESERVED_SURVEY_NAME } from "#src/services/constants";
import { surveyNameSchema } from "#src/services/surveyNameSchema";
import { describe, expect, test } from "vitest";

describe("surveyNameSchema", () => {
  test("a name refuses the reserved name, and a name only starting with it is accepted", () => {
    expect.hasAssertions();

    expect(surveyNameSchema.safeParse(RESERVED_SURVEY_NAME).success).toBe(false);
    expect(surveyNameSchema.safeParse(`${RESERVED_SURVEY_NAME}1`).success).toBe(true);
  });
});
