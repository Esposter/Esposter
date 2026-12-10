import { getRunOnBulletLines } from "#src/services/sweeps/runOnBullets/getRunOnBulletLines";
import { describe, expect, test } from "vitest";

describe(getRunOnBulletLines, () => {
  test("finds a bullet opened on the line of the sentence before it", () => {
    expect.hasAssertions();

    expect(getRunOnBulletLines("a\n\n- **a** a.- **a** a.\n")).toStrictEqual([3]);
  });

  test("finds none where each bullet opens a line", () => {
    expect.hasAssertions();

    expect(getRunOnBulletLines("- **a** a.\n- **a** a.\n")).toStrictEqual([]);
  });
});
