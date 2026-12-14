import { setupPluginSuite } from "#src/services/oxlint/shared/setupPluginSuite.test";
import { describe } from "vitest";

describe("testing", () => {
  const FAKE_CLOCK_RULE = "testing/fake-clock-only";
  const FAKE_TIMERS = "vi.useFakeTimers";
  const ONE_HELPER_EXPORT_RULE = "testing/one-helper-export";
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
    // A helper-only test file exports one value, named after its file: the rule reads the file's name off its path
    // And checks the value names, so a `.bench` file or a destructured export is read as the value it binds
    { name: "createRow.test", source: `export const createRow = () => 0;\ndescribe.todo("createRow");`, violations: 0 },
    { name: "parseRow.test", source: `export function parseRow() {}\ndescribe.todo("parseRow");`, violations: 0 },
    {
      name: "typedRow.test",
      source: `export const typedRow = 0;\nexport type RowOptions = { id: string };\nexport interface Row { id: string }\ndescribe.todo("typedRow");`,
      violations: 0,
    },
    {
      name: "shownRow.test",
      source: `const shownRow = 0;\nexport { shownRow };\ndescribe.todo("shownRow");`,
      violations: 0,
    },
    {
      name: "destructuredRow.test",
      source: `export const { destructuredRow, otherRow } = { destructuredRow: 0, otherRow: 1 };\ndescribe.todo("destructuredRow");`,
      violations: 1,
    },
    {
      name: "manyRow.test",
      source: `export const manyRow = 0;\nexport const otherRow = 1;\ndescribe.todo("manyRow");`,
      violations: 1,
    },
    { name: "wrongRow.test", source: `export const otherRow = 0;\ndescribe.todo("wrongRow");`, violations: 1 },
    {
      name: "rowConstants.test",
      source: `export const FIRST = 0;\nexport const SECOND = 1;\ndescribe.todo("rowConstants");`,
      violations: 0,
    },
    {
      name: "suiteRows.test",
      source: `export const suiteRows = 0;\nexport const extra = 1;\ndescribe("suiteRows", () => { test("reads", () => {}); });`,
      violations: 0,
    },
    { name: "timeRow.bench", source: `export const timeRow = 0;\ndescribe.todo("timeRow");`, violations: 0 },
    { name: "wrongBench.bench", source: `export const otherBench = 0;\ndescribe.todo("wrongBench");`, violations: 1 },
    // Not a `.test.ts` or `.bench.ts`, so two exports are no violation: the placeholder keeps require-suite quiet
    {
      name: "plainRow",
      source: `export const plainRow = 0;\nexport const other = 1;\ndescribe.todo("plainRow");`,
      violations: 0,
    },
  ];
  setupPluginSuite({
    fixtures: FIXTURES,
    plugin: "testing",
    rules: [FAKE_CLOCK_RULE, ONE_HELPER_EXPORT_RULE, REQUIRE_SUITE_RULE],
  });
});
