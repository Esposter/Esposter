import { webpageRootPropsSchema } from "#shared/models/pageBuilder/WebpageRootProps";
import { COLOR_TOKEN_PREFIX, MAX_TOKEN_NAME_LENGTH } from "#shared/services/pageBuilder/constants";
import { TEST_LANG } from "#shared/services/pageBuilder/constants.test";
import { describe, expect, test } from "vitest";

describe("webpageRootPropsSchema", () => {
  const value = "a";

  test.each(["color-brand", "font-body"])("a %s token is accepted", (name) => {
    expect.hasAssertions();

    expect(webpageRootPropsSchema.safeParse({ lang: TEST_LANG, tokens: { [name]: value } }).success).toBe(true);
  });

  test.each([
    { name: "size-large", title: "a token named for neither a colour nor a font is refused" },
    {
      name: `${COLOR_TOKEN_PREFIX}${"a".repeat(MAX_TOKEN_NAME_LENGTH - COLOR_TOKEN_PREFIX.length + 1)}`,
      title: "a token name longer than the most a name may hold is refused",
    },
  ])("$title", ({ name }) => {
    expect.hasAssertions();

    expect(webpageRootPropsSchema.safeParse({ lang: TEST_LANG, tokens: { [name]: value } }).success).toBe(false);
  });
});
