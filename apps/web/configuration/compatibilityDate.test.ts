import { compatibilityDate } from "#configuration/compatibilityDate";
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

describe("compatibilityDate", () => {
  // The workers that restate the date in their wrangler config, since their config cannot import it
  const WRANGLER_CONFIG_PATHS = ["../../jobs/wrangler.jsonc", "../../realtime/wrangler.jsonc"];

  test.each(WRANGLER_CONFIG_PATHS)("%s restates the same compatibility date", (path) => {
    expect.hasAssertions();

    const config = readFileSync(new URL(path, import.meta.url), "utf8");

    expect(config).toContain(`"compatibility_date": "${compatibilityDate}"`);
  });
});
