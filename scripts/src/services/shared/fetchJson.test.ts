import { fetchJson } from "#src/services/shared/fetchJson";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { afterEach, describe, expect, test, vi } from "vitest";

describe(fetchJson, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("refuses a body past its ceiling rather than parsing it", async () => {
    expect.hasAssertions();

    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(TEST_FILENAME.repeat(5)));

    await expect(fetchJson(TEST_FILENAME, 4)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a, its body is past 4 bytes or was cut short before its end]`,
    );
  });

  test("does not report a body that fails mid-stream as past its ceiling", async () => {
    expect.hasAssertions();

    const body = new ReadableStream({
      start(controller) {
        controller.error(new Error(" "));
      },
    });
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(body));

    await expect(fetchJson(TEST_FILENAME, 4)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a, its body is past 4 bytes or was cut short before its end]`,
    );
  });
});
