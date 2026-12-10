import type { HandWrittenPage } from "#src/models/workspace/HandWrittenPage";

import { getLineMatches } from "#src/services/workspace/getLineMatches";
import { readHandWrittenPages } from "#src/services/workspace/readHandWrittenPages";
import { TREE_READ_TIMEOUT_MS } from "#src/workspace/constants.test";
import { describe, expect, test } from "vitest";

describe("dataRootCommands", () => {
  // A command is one a page writes inline or in a fence, starting with the tool that runs it. The shell does not expand
  // A root placeholder, so a command copied as written writes into a folder literally named that
  const DATA_ROOT_COMMAND_REGEX =
    /(?:^\s*(?:\$ )?|`)(?<command>(?:pnpm|node|npx|git) [^`]*\{(?:cache|data|state)-root\}[^`]*)/gu;
  const getDataRootCommands = (files: HandWrittenPage[]): string[] =>
    getLineMatches(files, DATA_ROOT_COMMAND_REGEX, "command");

  test.each([
    ["an inline command", "`pnpm test {data-root}/a`", "pnpm test {data-root}/a"],
    ["a fenced command", "pnpm test {data-root}/a", "pnpm test {data-root}/a"],
    ["a command behind a prompt", "$ git -C {data-root}/a status", "git -C {data-root}/a status"],
    ["a command under another root", "`pnpm test {cache-root}/a`", "pnpm test {cache-root}/a"],
  ])("flags %s", (_label, markdown, command) => {
    expect.hasAssertions();

    expect(getDataRootCommands([{ markdown, path: "a.md" }])).toStrictEqual([`a.md:1 → ${command}`]);
  });

  test.each([
    ["a placeholder in a path", "`{cache-root}`"],
    ["a command without the placeholder", "`pnpm test`"],
  ])("leaves %s alone", (_label, markdown) => {
    expect.hasAssertions();

    expect(getDataRootCommands([{ markdown, path: "a.md" }])).toStrictEqual([]);
  });

  // Why the check exists: a command copied out of a page runs as written, so its placeholder names a literal folder.
  // The tool then writes there, not into the folder it defaults to
  test(
    "no page writes a command with a root placeholder in it, which the shell does not expand",
    { timeout: TREE_READ_TIMEOUT_MS },
    async () => {
      expect.hasAssertions();

      const files = await readHandWrittenPages();

      expect(getDataRootCommands(files)).toStrictEqual([]);
    },
  );
});
