import { toRemotePath } from "#src/services/fleet/data/toRemotePath";
import { describe, expect, test } from "vitest";

describe(toRemotePath, () => {
  test("quotes a path and resolves a leading ~/ to the peer's home", () => {
    expect.hasAssertions();

    expect(toRemotePath("~/a b")).toBe(`"$HOME"/'a b'`);
    expect(toRemotePath("/it's")).toBe(`'/it'\\''s'`);
  });
});
