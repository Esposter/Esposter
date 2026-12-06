import { getRawData } from "#src/util/reactivity/getRawData";
import { describe, expect, test } from "vitest";
import { reactive, readonly } from "vue";

describe(getRawData, () => {
  test.each<[string, (data: object) => object]>([
    ["reactive", reactive],
    ["readonly", readonly],
    ["nested readonly reactive", (data) => readonly(reactive(data))],
  ])("returns raw data for %s objects", (_name, wrap) => {
    expect.hasAssertions();

    const data = {};

    expect(getRawData(wrap(data))).toBe(data);
  });

  test("returns same data for non-reactive objects", () => {
    expect.hasAssertions();

    const data = {};

    expect(getRawData(data)).toBe(data);
  });
});
