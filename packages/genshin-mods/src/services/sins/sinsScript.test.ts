/* oxlint-disable no-restricted-imports -- exception: this package cannot depend on shared-node (a published plugin or
   the shared configuration), so its test keeps the operating system's temp folder */
/* oxlint-disable no-restricted-properties -- runtime: the script writes plain JSON with no date in it, so the shared
   reviver is not needed */
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

/* oxlint-disable-next-line no-restricted-imports -- runtime: a mod has no shared-node dependency, so this test's own
   spawn passes windowsHide, as the other plugins' helpers do */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

import { SinNames } from "../../models/SinName";
import { SINS_API_MAX_BYTES } from "./constants";
import { getSinQuestions } from "./getSinQuestions";
import { SINS_SCRIPT } from "./sinsScript";

// Runs the script as the module runs it, with the payload and the key on stdin, and reads its result
const runScript = (payload: object, key: string, script = SINS_SCRIPT) =>
  new Promise<string>((resolve) => {
    const child = spawn("node", ["--input-type=module", "-e", script], { windowsHide: true });
    let stdout = "";
    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.on("close", () => {
      resolve(stdout);
    });
    child.stdin.end(JSON.stringify({ ...payload, key }));
  });

describe("sinsScript", () => {
  let server: Server;
  let apiUrl = "";
  let requests = 0;
  let status = 200;
  let storePath = "";

  beforeEach(async () => {
    requests = 0;
    storePath = join(mkdtempSync(join(tmpdir(), "sins-")), "sins.sqlite");
    const answers = Object.fromEntries(SinNames.map((name) => [name, { confidence: 0.5, score: 2, type: "score" }]));
    server = createServer((_request, response) => {
      requests += 1;
      response.writeHead(status, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ answers, model: "jev-latest" }));
    });
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", resolve);
    });
    apiUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterEach(async () => {
    status = 200;
    await new Promise<void>((resolve) => {
      server.close(() => {
        resolve();
      });
    });
  });

  const getPayload = () => ({
    apiUrl,
    maxBytes: SINS_API_MAX_BYTES,
    questions: getSinQuestions(),
    session: 1,
    state: "",
    storePath,
  });

  test("answers no-key without a key, and makes no request", async () => {
    expect.hasAssertions();

    expect(JSON.parse(await runScript(getPayload(), ""))).toStrictEqual({ result: "no-key" });
    expect(requests).toBe(0);
  });

  test("answers node-too-old where process.getBuiltinModule is missing, before Node 22.3", async () => {
    expect.hasAssertions();

    // Before 20.16 and 22.3 the function does not exist, so the script must not call it
    expect(
      JSON.parse(await runScript(getPayload(), "test-key", `delete process.getBuiltinModule;\n${SINS_SCRIPT}`)),
    ).toStrictEqual({ result: "node-too-old" });
  });

  test("records one evidence row for the prompt, holding its seven answers", async () => {
    expect.hasAssertions();

    const result = JSON.parse(await runScript(getPayload(), "test-key"));

    expect(result.result).toBe("answered");
    expect(Object.keys(result.answers)).toStrictEqual([...SinNames]);

    const database = new DatabaseSync(storePath);
    const rows = database.prepare("SELECT answers FROM evidence").all();

    expect(rows).toHaveLength(1);
    expect(Object.keys(JSON.parse(String(rows[0]?.answers)))).toStrictEqual([...SinNames]);

    database.close();
  });

  test("reads a reply past its ceiling as no answer, and writes no evidence", async () => {
    expect.hasAssertions();

    expect(JSON.parse(await runScript({ ...getPayload(), maxBytes: 4 }, "test-key"))).toStrictEqual({
      reason: "unanswered",
      result: "failed",
    });
    expect(existsSync(storePath)).toBe(false);
  });

  test("writes no evidence when the call fails", async () => {
    expect.hasAssertions();

    status = 500;

    expect(JSON.parse(await runScript(getPayload(), "test-key"))).toStrictEqual({
      reason: "HTTP 500",
      result: "failed",
    });
    expect(existsSync(storePath)).toBe(false);
  });
});
