import { KIBIBYTE } from "#shared/services/app/constants";
import { KIBIBYTE as configurationKibibyte } from "@esposter/configuration/constants";
import { KIBIBYTE as sharedKibibyte } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe("kibibyte copies", () => {
  // The copies in apps/web and configuration are kept on purpose, since nuxt.config and the build tooling cannot load
  // The shared barrel, so this test holds each of them equal to the shared value
  test("every copy holds the shared value", () => {
    expect.hasAssertions();
    expect(KIBIBYTE).toBe(sharedKibibyte);
    expect(configurationKibibyte).toBe(sharedKibibyte);
  });
});
