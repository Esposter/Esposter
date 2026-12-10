// @vitest-environment happy-dom
import { REPORTED_ROOM_CEILING_BYTES } from "#src/services/imageStudio/constants";
import { readFreeStorageBytes } from "#src/services/imageStudio/readFreeStorageBytes";
import { afterEach, describe, expect, test } from "vitest";

const stubEstimate = (quota: number) =>
  Object.defineProperty(window.navigator, "storage", {
    configurable: true,
    value: { estimate: () => Promise.resolve({ quota, usage: 0 }) },
  });

describe(readFreeStorageBytes, () => {
  afterEach(() => {
    Reflect.deleteProperty(window.navigator, "storage");
  });

  test.each([
    ["below the ceiling is the room it names", 1, 1],
    ["at the ceiling every site is told is unknown", REPORTED_ROOM_CEILING_BYTES, undefined],
  ])("a quota %s", async (_name, quota, freeBytes) => {
    expect.hasAssertions();

    stubEstimate(quota);

    await expect(readFreeStorageBytes()).resolves.toBe(freeBytes);
  });
});
