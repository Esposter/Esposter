import { readWranglerConfiguration } from "#src/workers/services/readWranglerConfiguration";
import { getResult, noop } from "@esposter/shared";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, onTestFinished, test } from "vitest";

describe(readWranglerConfiguration, () => {
  const TEMP_DIRECTORY_PREFIX = "wrangler-configuration-";

  // The trailing comma of each container goes, and a comma inside a string literal stays as the file wrote it
  test("removes trailing commas and keeps a comma that sits inside a string", () => {
    expect.hasAssertions();

    const directory = createTempDirectorySync(TEMP_DIRECTORY_PREFIX);
    onTestFinished(() => {
      rmSync(directory, { force: true, recursive: true });
    });
    const path = join(directory, "wrangler.jsonc");
    writeFileSync(path, '{\n  "pattern": "a,]",\n  "routes": ["a", "b",],\n}\n');

    expect(readWranglerConfiguration(path)).toStrictEqual({ pattern: "a,]", routes: ["a", "b"] });
  });

  // A line or block comment goes, and a comment marker inside a string stays as the file wrote it
  test("removes comments, and keeps a comment marker that sits inside a string", () => {
    expect.hasAssertions();

    const directory = createTempDirectorySync(TEMP_DIRECTORY_PREFIX);
    onTestFinished(() => {
      rmSync(directory, { force: true, recursive: true });
    });
    const path = join(directory, "wrangler.jsonc");
    writeFileSync(path, '{\n  // a\n  "url": "a//b", /* a */\n  "vars": { "A": 0, // a\n  },\n}\n');

    expect(readWranglerConfiguration(path)).toStrictEqual({ url: "a//b", vars: { A: 0 } });
  });

  // The parser recovers from a missing value and reads on, so a fault it reports must throw rather than return the part
  // It read
  test("throws on a syntax error rather than returning the part of the file it read", () => {
    expect.hasAssertions();

    const directory = createTempDirectorySync(TEMP_DIRECTORY_PREFIX);
    onTestFinished(() => {
      rmSync(directory, { force: true, recursive: true });
    });
    const path = join(directory, "wrangler.jsonc");
    writeFileSync(path, '{\n  "name": "a" "routes": []\n}\n');

    const error = getResult(() => readWranglerConfiguration(path)).match(noop, (thrownError) => thrownError);

    expect(error).toStrictEqual(new SyntaxError(`${path} is not valid JSONC: CommaExpected`));
  });
});
