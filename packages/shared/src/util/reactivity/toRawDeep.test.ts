import { toRawDeep } from "#src/util/reactivity/toRawDeep";
import { describe, expect, test } from "vitest";
import { reactive } from "vue";

describe(toRawDeep, () => {
  test("keeps a frozen object and its frozen children", () => {
    expect.hasAssertions();

    const data = Object.freeze({ "": Object.freeze({}) });

    expect(toRawDeep(data)).toBe(data);
  });

  test("unwraps nested reactive objects", () => {
    expect.hasAssertions();

    expect(toRawDeep(reactive({ "": reactive({}) }))).toStrictEqual({ "": {} });
  });
});
