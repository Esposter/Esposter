import { moduleCompatibilityHooks } from "#configuration/moduleCompatibility";
import { getNuxtVersion } from "nuxt/kit";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("nuxt/kit"), () => ({ getNuxtVersion: vi.fn<() => string>() }));

const createIssues = (...names: string[]) =>
  Object.assign(
    names.map((name) => ({ message: name, name })),
    { toString: () => "" },
  );

describe("moduleCompatibility", () => {
  // Kit disables a module whose range the version does not satisfy, and `5.0.0-alpha.0` sorts below `^5.0.0`
  test("accepts a pre-release for a range that starts at its core", async () => {
    expect.hasAssertions();

    vi.mocked(getNuxtVersion).mockReturnValue("5.0.0-alpha.0");

    const issues = createIssues("nuxt", "builder");
    await moduleCompatibilityHooks?.["kit:compatibility"]?.({ nuxt: "^3.15.0 || ^4.0.0 || ^5.0.0" }, issues);

    expect(issues.map(({ name }) => name)).toStrictEqual(["builder"]);
  });

  test("keeps the issue of a range that does not start at its core", async () => {
    expect.hasAssertions();

    vi.mocked(getNuxtVersion).mockReturnValue("5.0.0-alpha.0");

    const issues = createIssues("nuxt");
    await moduleCompatibilityHooks?.["kit:compatibility"]?.({ nuxt: "^4.0.0" }, issues);

    expect(issues.map(({ name }) => name)).toStrictEqual(["nuxt"]);
  });

  test("keeps the issue of a release", async () => {
    expect.hasAssertions();

    vi.mocked(getNuxtVersion).mockReturnValue("5.0.0");

    const issues = createIssues("nuxt");
    await moduleCompatibilityHooks?.["kit:compatibility"]?.({ nuxt: "^5.0.0" }, issues);

    expect(issues.map(({ name }) => name)).toStrictEqual(["nuxt"]);
  });
});
