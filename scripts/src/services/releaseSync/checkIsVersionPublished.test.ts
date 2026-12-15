import { checkIsVersionPublished } from "#src/services/releaseSync/checkIsVersionPublished";
import { afterEach, describe, expect, test, vi } from "vitest";

describe(checkIsVersionPublished, () => {
  const name = "name";
  const version = "version";

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("a version the registry holds is published", async () => {
    expect.hasAssertions();

    vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({}));

    await expect(checkIsVersionPublished(name, version)).resolves.toBe(true);
  });

  test("a version the registry does not know is not published", async () => {
    expect.hasAssertions();

    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 404 }));

    await expect(checkIsVersionPublished(name, version)).resolves.toBe(false);
  });

  // An outage is not an absence: reading it as one would send the owner to publish a version that already exists
  test("an answer that is neither is refused rather than read as absent", async () => {
    expect.hasAssertions();

    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 500 }));

    await expect(checkIsVersionPublished(name, version)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: name, the registry answered 500]`,
    );
  });
});
