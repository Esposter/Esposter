import { setupPluginSuite } from "#src/services/oxlint/shared/setupPluginSuite.test";
import { describe, expect, test } from "vitest";

describe("sequentialLoops", () => {
  const LOOP = "export const a = async (b: string[]) => {\n  for (const c of b) {\n";
  const LOOP_SHAPE_RULE = "sequential-loops/require-loop-shape";
  const SELF_CALL_RULE = "sequential-loops/no-async-self-call";
  const LOOP_RULE = "sequential-loops/no-await-in-loop";
  const FIXTURES = [
    {
      name: "pagesByCallingItself",
      source: "export const a = async (b?: string): Promise<string[]> => [...(await f(b)), ...(b ? await a() : [])];",
      violations: 1,
    },
    {
      name: "retriesByReturningItself",
      source: "export async function a(b: number) {\n  if (b > 0) return a(b - 1);\n}",
      violations: 1,
    },
    // A parameter that shares the function's name is another binding, so calling it is not a self-call
    {
      name: "parameterShadowsName",
      source: "export const run = async (run: () => Promise<void>): Promise<void> => {\n  await run();\n};",
      violations: 0,
    },
    {
      name: "namedFunctionExpression",
      source: "export const a = async function b() {\n  await b();\n};",
      violations: 1,
    },
    {
      name: "namedFunctionExpressionByVariable",
      source: "export const a = async function b() {\n  await a();\n};",
      violations: 1,
    },
    // A tree's branches run together from a callback, which is the callback's call rather than the function's own
    {
      name: "walksBranchesTogether",
      source: "export const a = async (b: X): Promise<void> => {\n  await Promise.all(b.c.map((d) => a(d)));\n};",
      violations: 0,
    },
    // Recursion that awaits nothing is a walk, not a sequence of awaits
    {
      name: "synchronousRecursion",
      source: "export const a = (b: number): number => (b > 0 ? a(b - 1) : b);",
      violations: 0,
    },
    { name: "callsAnotherFunction", source: "export const a = async () => {\n  await b();\n};", violations: 0 },
    {
      name: "namesShape",
      source: `${LOOP}    // oxlint-disable-next-line sequential-loops/no-await-in-loop -- Retry: the next attempt exists because this one failed\n    await f(c);\n  }\n};`,
      violations: 0,
    },
    {
      name: "namesShapePerClause",
      source: `/* oxlint-disable sequential-loops/no-await-in-loop -- Pagination: the cursor is the last page's; Retry: a refusal is sent again */\n${LOOP}    await f(c);\n    await g(c);\n  }\n};`,
      violations: 0,
    },
    {
      name: "arguesAfresh",
      source: `${LOOP}    // oxlint-disable-next-line sequential-loops/no-await-in-loop -- there are only a few\n    await f(c);\n  }\n};`,
      violations: 1,
    },
    {
      name: "leavesOneClauseUnnamed",
      source: `/* oxlint-disable sequential-loops/no-await-in-loop -- Retry: a refusal is sent again; the rest are small */\n${LOOP}    await f(c);\n    await g(c);\n  }\n};`,
      violations: 1,
    },
    // A shape that is not on the page is argued there first
    {
      name: "namesUnlistedShape",
      source: `${LOOP}    // oxlint-disable-next-line sequential-loops/no-await-in-loop -- Polling: each reading follows the last wait\n    await f(c);\n  }\n};`,
      violations: 1,
    },
    // A reason wrapped inside a shape's name still names it, since the line break is layout and not the reason's text
    {
      name: "namesShapeAcrossWrap",
      source: `${LOOP}    /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Order is the contract: each frame lands before the next steps; Each step reads\n       the last: the check reads what the frame just drew */\n    await f(c);\n  }\n};`,
      violations: 0,
    },
    // A carried binding: the await's result sets a binding the next iteration reads, in the loop's test or in the
    // Arguments of the awaited call. A cursor set from the last page is read by the next page's call
    {
      name: "cursorReadByTest",
      source:
        'export const a = async (b: (c?: string) => Promise<{ next?: string }>): Promise<void> => {\n  let c: string | undefined = "";\n  do {\n    const d = await b(c);\n    c = d.next;\n  } while (c);\n};',
      violations: 0,
    },
    {
      name: "cursorReadByCall",
      source:
        'export const a = async (b: string[], f: (c: string) => Promise<string>): Promise<string> => {\n  let c = "";\n  for (const d of b) {\n    c = await f(c + d);\n  }\n  return c;\n};',
      violations: 0,
    },
    // The result is kept but read by nothing the next iteration does, so the iterations stand alone
    {
      name: "cursorNotRead",
      source:
        "export const a = async (b: string[], f: (c: string) => Promise<{ next: string }>): Promise<string | undefined> => {\n  let d: string | undefined;\n  for (const c of b) {\n    d = (await f(c)).next;\n  }\n  return d;\n};",
      violations: 1,
    },
    // A binding also reset from outside the derived result each iteration is read as the start value, not the last page
    {
      name: "cursorResetEachIteration",
      source:
        "export const a = async (b: string, f: (c: string) => Promise<{ next: string }>): Promise<void> => {\n  let c = b;\n  do {\n    const d = await f(c);\n    c = d.next;\n    c = b;\n  } while (c);\n};",
      violations: 1,
    },
    // Per await: the cursor's own call is carried, and the write beside it reads nothing the loop carries
    {
      name: "cursorBesideWrite",
      source:
        "export const a = async (b: string, f: (c: string) => Promise<{ next: string }>, g: (c: string) => Promise<void>): Promise<void> => {\n  let c = b;\n  do {\n    const d = await f(c);\n    c = d.next;\n    await g(d.next);\n  } while (c);\n};",
      violations: 1,
    },
    // A retry: the try block returns on success, so the await runs again only when it throws
    {
      name: "retryOnlyOnFailure",
      source:
        "export const a = async (b: () => Promise<number>): Promise<number> => {\n  for (let c = 0; ; c++) {\n    try {\n      return await b();\n    } catch (d) {\n      if (c > 2) throw d;\n    }\n  }\n};",
      violations: 0,
    },
    // A try that carries on after success is not a retry, so the loop runs every await in turn
    {
      name: "retryRethrows",
      source:
        "export const a = async (b: string[], f: (c: string) => Promise<void>, g: (d: unknown) => void): Promise<void> => {\n  for (const c of b) {\n    try {\n      await f(c);\n    } catch (d) {\n      g(d);\n    }\n  }\n};",
      violations: 1,
    },
    // A guarded exit: the awaited result, or a local derived from it, is tested by an if that leaves the loop
    {
      name: "stopsOnFirstAnswer",
      source:
        "export const a = async (b: string[], f: (c: string) => Promise<boolean>): Promise<string | undefined> => {\n  for (const c of b) {\n    if (await f(c)) return c;\n  }\n  return undefined;\n};",
      violations: 0,
    },
    {
      name: "stopsOnDerivedAnswer",
      source:
        "export const a = async (b: string[], f: (c: string) => Promise<number>): Promise<string | undefined> => {\n  for (const c of b) {\n    const d = await f(c);\n    if (d > 0) {\n      return c;\n    }\n  }\n  return undefined;\n};",
      violations: 0,
    },
    // An if that does not leave the loop tests the answer and carries on, so every probe still runs in turn
    {
      name: "continuesOnFirstAnswer",
      source:
        "export const a = async (b: string[], f: (c: string) => Promise<boolean>, g: (c: string) => void): Promise<void> => {\n  for (const c of b) {\n    if (await f(c)) {\n      g(c);\n    }\n  }\n};",
      violations: 1,
    },
    // An independent write per element: each iteration reads nothing an earlier one wrote
    {
      name: "writePerElement",
      source:
        "export const a = async (b: string[], f: (c: string) => Promise<void>): Promise<void> => {\n  for (const c of b) {\n    await f(c);\n  }\n};",
      violations: 1,
    },
    // A for await head awaits in the iterator, which is not an await expression in the loop
    {
      name: "forAwaitHead",
      source:
        "export const a = async (b: AsyncIterable<string>, f: (c: string) => void): Promise<void> => {\n  for await (const c of b) {\n    f(c);\n  }\n};",
      violations: 0,
    },
    // A for await body absorbs its awaits, as in the stock rule, so an await in its body is not reported
    {
      name: "forAwaitBody",
      source:
        "export const a = async (b: AsyncIterable<string>, f: (c: string) => Promise<void>): Promise<void> => {\n  for await (const c of b) {\n    await f(c);\n  }\n};",
      violations: 0,
    },
    // A plain loop around a for await reports the for await head, as the stock rule does, and never its body
    {
      name: "forAwaitInsideLoop",
      source:
        "export const a = async (b: string[], c: AsyncIterable<string>, f: (d: string) => Promise<void>): Promise<void> => {\n  for (const d of b) {\n    for await (const e of c) {\n      await f(d + e);\n    }\n  }\n};",
      violations: 1,
    },
    // Two awaits in a for await body count once, at the head: the body is absorbed as in the stock rule
    {
      name: "forAwaitBodyAwaits",
      source:
        "export const a = async (b: string[], c: AsyncIterable<string>, f: (d: string) => Promise<void>): Promise<void> => {\n  for (const d of b) {\n    for await (const e of c) {\n      await f(d + e);\n      await f(d + e);\n    }\n  }\n};",
      violations: 1,
    },
    // An await inside a function written in the loop runs when that function is called, not in the loop
    {
      name: "awaitInNestedFunction",
      source:
        "export const a = (b: string[], f: (c: string) => Promise<void>): (() => Promise<void>)[] => {\n  const d: (() => Promise<void>)[] = [];\n  for (const c of b) {\n    d.push(async () => {\n      await f(c);\n    });\n  }\n  return d;\n};",
      violations: 0,
    },
    // An accumulator: the total is only read after the loop, so each awaited result is independent of the last
    {
      name: "accumulatedTotal",
      source:
        "export const a = async (b: number[], f: (c: number) => Promise<number>): Promise<number> => {\n  let d = 0;\n  for (const c of b) {\n    d += await f(c);\n  }\n  return d;\n};",
      violations: 1,
    },
    {
      name: "pushedResults",
      source:
        "export const a = async (b: number[], f: (c: number) => Promise<number>): Promise<number[]> => {\n  const d: number[] = [];\n  for (const c of b) {\n    d.push(await f(c));\n  }\n  return d;\n};",
      violations: 1,
    },
    // The same total read by the loop's test decides whether the next iteration runs, so it is a dependency
    {
      name: "totalReadByTest",
      source:
        "export const a = async (b: number, f: () => Promise<number>): Promise<number> => {\n  let c = 0;\n  while (c < b) {\n    c += await f();\n  }\n  return c;\n};",
      violations: 0,
    },
    // A device that runs one job at a time is a shape the text cannot show, so it keeps a directive naming the shape
    {
      name: "oneDeviceNamed",
      source:
        "export const a = async (b: string[], synthesize: (c: string) => Promise<void>): Promise<void> => {\n  for (const c of b) {\n    // oxlint-disable-next-line sequential-loops/no-await-in-loop -- One device: the GPU runs one job at a time\n    await synthesize(c);\n  }\n};",
      violations: 0,
    },
    {
      name: "oneDeviceUnnamed",
      source:
        "export const a = async (b: string[], synthesize: (c: string) => Promise<void>): Promise<void> => {\n  for (const c of b) {\n    await synthesize(c);\n  }\n};",
      violations: 1,
    },
    // A read after the write it takes its value from reads the same iteration's result, not the last one's
    {
      name: "readAfterWrite",
      source:
        "export const a = async (b: string[], f: (c: string) => Promise<{ next: string }>, g: (c: string) => Promise<void>): Promise<void> => {\n  let e: string | undefined;\n  for (const c of b) {\n    const d = await f(c);\n    e = d.next;\n    await g(e);\n  }\n};",
      violations: 2,
    },
    // A counter the loop advances is not a cursor: each index is known before the iteration starts
    {
      name: "indexCounter",
      source:
        "export const a = async (b: string[], f: (c: string) => Promise<void>): Promise<void> => {\n  let c = 0;\n  while (c < b.length) {\n    await f(b[c]);\n    c++;\n  }\n};",
      violations: 1,
    },
    // A field the loop writes is a write to the object it sits in, so the object carries the await's result onward
    {
      name: "memberWriteCarries",
      source:
        "export const a = async (b: { c: number }, f: () => Promise<number>): Promise<void> => {\n  while (b.c < 10) {\n    b.c = await f();\n  }\n};",
      violations: 0,
    },
    // An element the loop writes at its own counter is one no earlier iteration wrote, so it is not carried
    {
      name: "elementPerIteration",
      source:
        "export const a = async (b: string[], f: (c: string) => Promise<string>): Promise<void> => {\n  for (let d = 0; d < b.length; d++) {\n    b[d] = await f(b[d]);\n  }\n};",
      violations: 1,
    },
    // A break inside a loop nested in the consequent leaves that loop, not the one holding the await
    {
      name: "breakInNestedLoop",
      source:
        "export const a = async (b: string[], c: string[], f: (d: string) => Promise<boolean>): Promise<void> => {\n  for (const d of b) {\n    if (await f(d)) {\n      for (const e of c) {\n        if (e) break;\n      }\n    }\n  }\n};",
      violations: 1,
    },
  ];
  const violationsOf = setupPluginSuite({
    fixtures: FIXTURES,
    plugin: "sequentialLoops",
    rules: [SELF_CALL_RULE, LOOP_SHAPE_RULE, LOOP_RULE],
  });

  test("a cursor carried from one page to the next", () => {
    expect.hasAssertions();

    expect(["cursorReadByTest", "cursorReadByCall"].map((name) => violationsOf(name))).toStrictEqual([0, 0]);
    expect(["cursorNotRead", "cursorResetEachIteration"].map((name) => violationsOf(name))).toStrictEqual([1, 1]);
  });

  test("an unrelated await beside a cursor is still reported", () => {
    expect.hasAssertions();

    expect(violationsOf("cursorBesideWrite")).toBe(1);
  });

  test("a retry that runs again only on failure", () => {
    expect.hasAssertions();

    expect(violationsOf("retryOnlyOnFailure")).toBe(0);
    expect(violationsOf("retryRethrows")).toBe(1);
  });

  test("a loop that stops at the first answer", () => {
    expect.hasAssertions();

    expect(["stopsOnFirstAnswer", "stopsOnDerivedAnswer"].map((name) => violationsOf(name))).toStrictEqual([0, 0]);
    expect(violationsOf("continuesOnFirstAnswer")).toBe(1);
  });

  test("an independent write per element", () => {
    expect.hasAssertions();

    expect(violationsOf("writePerElement")).toBe(1);
    expect(violationsOf("forAwaitHead")).toBe(0);
  });

  test("a for await in a loop is reported at its head, and its body is not", () => {
    expect.hasAssertions();

    expect(violationsOf("forAwaitBody")).toBe(0);
    expect(violationsOf("forAwaitInsideLoop")).toBe(1);
    expect(violationsOf("forAwaitBodyAwaits")).toBe(1);
  });

  test("an await in a nested function is not a loop's", () => {
    expect.hasAssertions();

    expect(violationsOf("awaitInNestedFunction")).toBe(0);
  });

  test("an accumulator is not a dependency", () => {
    expect.hasAssertions();

    expect(["accumulatedTotal", "pushedResults"].map((name) => violationsOf(name))).toStrictEqual([1, 1]);
    expect(violationsOf("totalReadByTest")).toBe(0);
  });

  test("a one-device loop with a named shape", () => {
    expect.hasAssertions();

    expect(violationsOf("oneDeviceNamed")).toBe(0);
  });

  test("a one-device loop without a directive", () => {
    expect.hasAssertions();

    expect(violationsOf("oneDeviceUnnamed")).toBe(1);
  });

  test("a read after the write it takes its value from is not carried", () => {
    expect.hasAssertions();

    expect(violationsOf("readAfterWrite")).toBe(2);
  });

  test("an index a loop counts is not a cursor", () => {
    expect.hasAssertions();

    expect(violationsOf("indexCounter")).toBe(1);
  });

  test("a field the loop writes makes its object a carried binding", () => {
    expect.hasAssertions();

    expect(violationsOf("memberWriteCarries")).toBe(0);
  });

  test("an element a loop writes at its own counter is not carried", () => {
    expect.hasAssertions();

    expect(violationsOf("elementPerIteration")).toBe(1);
  });

  test("a break in a nested loop does not stop the outer one", () => {
    expect.hasAssertions();

    expect(violationsOf("breakInNestedLoop")).toBe(1);
  });
});
