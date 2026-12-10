import { withSurveyAnswer } from "#src/services/resource/survey/withSurveyAnswer";
import { describe, expect, test } from "vitest";

describe("withSurveyAnswer", () => {
  test("sets an answer beside the others in its row", () => {
    expect.hasAssertions();

    expect(withSurveyAnswer({ a: "" }, " ", "a")).toStrictEqual({ a: "", " ": "a" });
  });

  test("clears an absent answer without leaving its key behind", () => {
    expect.hasAssertions();

    expect(withSurveyAnswer({ a: "a" }, "a", undefined)).toStrictEqual({});
  });
});
