import { getAwaitedWriteFunctionNames } from "#src/services/sweeps/awaitedWriteFunctions/getAwaitedWriteFunctionNames";
import { describe, expect, test } from "vitest";

describe(getAwaitedWriteFunctionNames, () => {
  test("names the function an awaited write sits in", () => {
    expect.hasAssertions();

    expect(
      getAwaitedWriteFunctionNames("export const deleteRoom = async () => {\n  await writeAwaited(mutate);\n};"),
    ).toStrictEqual(["deleteRoom"]);
  });

  // The nearest declaration is the function: an outer `const` above an inner one is not the write's name
  test("names the nearest declaration above a write", () => {
    expect.hasAssertions();

    expect(
      getAwaitedWriteFunctionNames(
        "const outer = () => {\n  const inner = async () => {\n    await executeMutation(mutate);\n  };\n};",
      ),
    ).toStrictEqual(["inner"]);
  });

  test("reports nothing for a declaration with no write in it", () => {
    expect.hasAssertions();

    expect(getAwaitedWriteFunctionNames("const plain = () => 1;")).toStrictEqual([]);
  });
});
