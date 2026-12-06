import { getRepository } from "#src/services/getRepository";
import { describe, expect, test } from "vitest";

describe(getRepository, () => {
  const repository = "a/a";

  test.each([
    `https://a/${repository}.git`,
    `https://a/${repository}`,
    `https://a/${repository}/`,
    `a@a:${repository}.git`,
    `ssh://a@a/${repository}.git\n`,
  ])("reads owner/name from %s", (remoteUrl) => {
    expect.hasAssertions();

    expect(getRepository(remoteUrl)).toBe(repository);
  });

  test("reads nothing from no remote", () => {
    expect.hasAssertions();

    expect(getRepository("")).toBe("");
  });
});
