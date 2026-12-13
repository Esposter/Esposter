import { createCharacterPackPathResolver } from "#src/services/character/createCharacterPackPathResolver";
import { describe, expect, test } from "vitest";

describe(createCharacterPackPathResolver, () => {
  test("matches case, separators and Unicode forms but returns the spelling the release uses", () => {
    expect.hasAssertions();

    const resolve = createCharacterPackPathResolver(["a/b", "é"], "c.pmx");

    expect(resolve(String.raw`A\B`)).toBe("a/b");
    expect(resolve("é")).toBe("é");
  });

  test("a reference may climb back within the selected model's folder but never leave it", () => {
    expect.hasAssertions();

    const resolve = createCharacterPackPathResolver(["a", "c/a", "b"], "c/d.pmx");

    expect(resolve("e/../a")).toBe("c/a");
    expect(resolve("b")).toBeUndefined();
    expect(resolve("../b")).toBeUndefined();
    expect(resolve("e/../../b")).toBeUndefined();
  });
});
