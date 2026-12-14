import { ReviewSessionRole } from "#src/models/review/ReviewSessionRole";
import { getSessionCommand } from "#src/services/review/getSessionCommand";
import { afterEach, describe, expect, test, vi } from "vitest";

describe(getSessionCommand, () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test("empty workflow variables keep the default reviewer", () => {
    expect.hasAssertions();

    vi.stubEnv("REVIEW_PROVIDER", "").stubEnv("REVIEW_MODEL", "").stubEnv("REVIEW_EFFORT", "");
    const { args } = getSessionCommand(ReviewSessionRole.Reviewer);

    expect(args).toContain("haiku");
    expect(args).toContain("--allowedTools");
    expect(args).not.toContain("--effort");
  });

  test.each(Object.values(ReviewSessionRole))("shares Claude settings with the %s", (role) => {
    expect.hasAssertions();

    vi.stubEnv("REVIEW_PROVIDER", "").stubEnv("REVIEW_MODEL", "a").stubEnv("REVIEW_EFFORT", "low");
    const { args } = getSessionCommand(role);

    expect(args).toContain("a");
    expect(args).toContain("low");
    expect(args.includes("--allowedTools")).toBe(role === ReviewSessionRole.Reviewer);
  });

  test("a Codex reviewer reads only and receives only its own authentication", () => {
    expect.hasAssertions();

    vi.stubEnv("REVIEW_PROVIDER", "codex").stubEnv("REVIEW_MODEL", "a").stubEnv("REVIEW_EFFORT", "low");
    vi.stubEnv("CODEX_API_KEY", "b").stubEnv("CLAUDE_CODE_OAUTH_TOKEN", "c").stubEnv("GH_TOKEN", "d");
    const { args, env } = getSessionCommand(ReviewSessionRole.Reviewer);

    expect(args).toStrictEqual([
      "@openai/codex",
      "exec",
      "--ephemeral",
      "--sandbox",
      "read-only",
      "--model",
      "a",
      "-c",
      'model_reasoning_effort="low"',
      "-",
    ]);
    expect(env.CODEX_API_KEY).toBe("b");
    expect(env.CLAUDE_CODE_OAUTH_TOKEN).toBeUndefined();
    expect(env.GH_TOKEN).toBeUndefined();
  });

  test.each([ReviewSessionRole.Fixer, ReviewSessionRole.Settler])("leaves the %s unchanged", (role) => {
    expect.hasAssertions();

    vi.stubEnv("REVIEW_PROVIDER", "codex").stubEnv("REVIEW_MODEL", "a").stubEnv("CODEX_API_KEY", "b");
    const { args, env } = getSessionCommand(role);

    expect(args).toContain("haiku");
    expect(env.CODEX_API_KEY).toBeUndefined();
  });

  test("rejects an unknown provider before launching a session", () => {
    expect.hasAssertions();

    vi.stubEnv("REVIEW_PROVIDER", "a");

    expect(() => getSessionCommand(ReviewSessionRole.Reviewer)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: REVIEW_PROVIDER, expected claude or codex]`,
    );
  });
});
