import { requireAuthData } from "#src/services/auth/requireAuthData";
import { describe, expect, test } from "vitest";

describe(requireAuthData, () => {
  test("resolves to the data of a successful response", async () => {
    expect.hasAssertions();

    await expect(requireAuthData(Promise.resolve({ data: "", error: null }))).resolves.toBe("");
  });

  // The api's own sentence tells the reader what to do, so it is raised ahead of the http status text
  test.each([
    ["the api's message rather than the status text", { message: " ", statusText: "" }],
    ["the status text when the api gives no message", { statusText: " " }],
  ])("rejects with %s", async (_title, error) => {
    expect.hasAssertions();

    await expect(requireAuthData(Promise.resolve({ data: null, error }))).rejects.toThrowErrorMatchingInlineSnapshot(
      `[Error:  ]`,
    );
  });
});
