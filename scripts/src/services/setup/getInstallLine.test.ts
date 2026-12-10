import { getInstallLine } from "#src/services/setup/getInstallLine";
import { describe, expect, test } from "vitest";

describe(getInstallLine, () => {
  const install = { darwin: "a" };

  test("gives the line written for the platform the command runs on", () => {
    expect.hasAssertions();

    expect(getInstallLine("b", install, "darwin")).toBe("a");
  });

  test("names the tool when no line is written for the platform", () => {
    expect.hasAssertions();

    expect(getInstallLine("b", install, "linux")).toBe("no install line for linux: install b with its own installer");
  });
});
