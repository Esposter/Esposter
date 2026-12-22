import { readProbePage } from "#src/services/engineProbe/readProbePage";
import { EventEmitter } from "node:events";
import { describe, expect, test } from "vitest";

describe(readProbePage, () => {
  test("reports a failed module request during navigation before the readiness timeout", async () => {
    expect.hasAssertions();

    const events = new EventEmitter();
    const page = Object.assign(events, {
      goto: () => {
        events.emit("response", {
          request: () => ({ resourceType: () => "script" }),
          status: () => 503,
          url: () => "http://localhost/main.ts",
        });
      },
      waitForFunction: () => Promise.withResolvers<void>().promise,
    });

    await expect(readProbePage(page as never, "http://localhost", true)).resolves.toStrictEqual({
      error: "HTTP 503 loading http://localhost/main.ts",
      messages: [],
    });
  });
});
