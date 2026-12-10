import { FETCH_JSON_MAX_BYTES } from "#src/services/shared/constants";
import { fetchGitHubTree } from "#src/services/shared/fetchGitHubTree";
import { fetchJson } from "#src/services/shared/fetchJson";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { afterEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/shared/fetchJson"));

describe(fetchGitHubTree, () => {
  const url = TEST_FILENAME;
  const name = TEST_FILENAME;

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetAllMocks();
  });

  test("a tree the API cut short throws", async () => {
    expect.hasAssertions();

    vi.mocked(fetchJson).mockResolvedValueOnce({ tree: [], truncated: true });

    await expect(fetchGitHubTree(url, name)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a, its tree listing was truncated]`,
    );
  });

  test("a token authorizes the request", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_TOKEN", TEST_FILENAME);
    vi.mocked(fetchJson).mockResolvedValueOnce({ tree: [], truncated: false });

    await fetchGitHubTree(url, name);

    expect(vi.mocked(fetchJson)).toHaveBeenCalledExactlyOnceWith(url, FETCH_JSON_MAX_BYTES, {
      Authorization: `Bearer ${TEST_FILENAME}`,
    });
  });
});
