import { jsonDateParse } from "#src/util/object/jsonDateParse";
import { describe, expect, test } from "vitest";

describe(jsonDateParse, () => {
  test("parses ISO dates", () => {
    expect.hasAssertions();

    const object = { "": new Date(0) };

    expect(jsonDateParse(JSON.stringify(object))).toStrictEqual(object);
  });

  test("keeps a text whose offset holds a pipe as text", () => {
    expect.hasAssertions();

    const text = new Date(0).toISOString().replace("Z", "+|");

    expect(jsonDateParse(JSON.stringify({ "": text }))).toStrictEqual({ "": text });
  });

  test("parses MS Ajax dates", () => {
    expect.hasAssertions();

    expect(jsonDateParse('{"": "/Date(0)/"}')).toStrictEqual({ "": new Date(0) });
  });
});
