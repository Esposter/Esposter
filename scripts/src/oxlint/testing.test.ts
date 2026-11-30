import { setupPluginSuite } from "#src/services/oxlint/shared/setupPluginSuite.test";
import { describe } from "vitest";

describe("testing", () => {
  const FAKE_CLOCK_RULE = "testing/fake-clock-only";
  const FAKE_TIMERS = "vi.useFakeTimers";
  const REQUIRE_SUITE_RULE = "testing/require-suite";
  const SET_TIMEOUT = "setTimeout";
  const SUITE_PLACEHOLDER = `describe.todo("fakeClock");`;
  const TO_FAKE = "toFake";
  const DB_MOCK_IMPORT = `import { createMockDb } from "@esposter/db-mock";\nawait createMockDb();`;
  const CONTEXT_IMPORT = `import { createMockContext } from "#server/trpc/createMockContext.test";\nawait createMockContext();`;
  // Each fixture is read by the rule, and the ones its imports do not trigger report nothing. The placeholder suite
  // Keeps require-suite from reading a fixture as a helper, so only the timer call is reported
  const FIXTURES = [
    {
      name: "miniflareDefaultSet",
      source: `${SUITE_PLACEHOLDER}\n${DB_MOCK_IMPORT}\n${FAKE_TIMERS}();`,
      violations: 1,
    },
    {
      name: "miniflareNowOnly",
      source: `${SUITE_PLACEHOLDER}\n${CONTEXT_IMPORT}\n${FAKE_TIMERS}({ now: 0 });`,
      violations: 1,
    },
    {
      name: "miniflareNamesSetTimeout",
      source: `${SUITE_PLACEHOLDER}\n${DB_MOCK_IMPORT}\n${FAKE_TIMERS}({ ${TO_FAKE}: ["Date", "${SET_TIMEOUT}"] });`,
      violations: 1,
    },
    {
      name: "miniflareClocksOnly",
      source: `${SUITE_PLACEHOLDER}\n${CONTEXT_IMPORT}\n${FAKE_TIMERS}({ now: 0, ${TO_FAKE}: ["Date", "Temporal"] });`,
      violations: 0,
    },
    // A suite doing no real I/O fakes what it likes
    { name: "withoutRealIo", source: `${SUITE_PLACEHOLDER}\n${FAKE_TIMERS}();`, violations: 0 },
    { name: "helperOnlyReports", source: `export const helper = 0;`, violations: 1 },
    { name: "describeTodoPasses", source: `describe.todo("helper");`, violations: 0 },
    { name: "eachCallPasses", source: `test.each([1])("reads %d", () => {});`, violations: 0 },
  ];
  setupPluginSuite({ fixtures: FIXTURES, plugin: "testing", rules: [FAKE_CLOCK_RULE, REQUIRE_SUITE_RULE] });
});
