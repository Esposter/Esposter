import { setupSelectorBanSuite } from "#src/services/oxlint/selectorBan/setupSelectorBanSuite.test";
import { RESTRICTED_TEST_SYNTAXES } from "#src/services/oxlint/selectorBan/syntaxes/restrictedTestSyntaxes";
import { describe } from "vitest";

const createFixture = (importedName: string, name: string, statement: string, violations: number) => ({
  filePath: "a.test.ts",
  name,
  source: `import { ${importedName} } from "vitest";\n${statement}`,
  violations,
});

describe("restrictedTestSyntaxes", () => {
  setupSelectorBanSuite({
    entries: RESTRICTED_TEST_SYNTAXES.bans,
    fixtures: [
      createFixture("vi", "setSystemTimeCount", "vi.setSystemTime(1);", 1),
      createFixture("vi", "setSystemTimeDate", "vi.setSystemTime(new Date(0));", 1),
      createFixture("vi", "setSystemTimeNegative", "vi.setSystemTime(-1);", 1),
      createFixture("vi", "setSystemTimeArithmetic", "vi.setSystemTime(a * b);", 1),
      createFixture("vi", "setSystemTimeTotal", 'vi.setSystemTime(duration.total("milliseconds"));', 1),
      createFixture("vi", "setSystemTimeEpochMilliseconds", "vi.setSystemTime(instant.epochMilliseconds);", 1),
      createFixture("vi", "setSystemTimeInstant", "vi.setSystemTime(Temporal.Instant.fromEpochMilliseconds(1));", 0),
      createFixture("vi", "setSystemTimeIdentifier", "vi.setSystemTime(instant);", 0),
      createFixture("vi", "fakeTimersNowCount", "vi.useFakeTimers({ now: 1 });", 1),
      createFixture("vi", "fakeTimersNowDate", "vi.useFakeTimers({ now: new Date(0) });", 1),
      createFixture("vi", "fakeTimersNowNegative", "vi.useFakeTimers({ now: -1 });", 1),
      createFixture("vi", "fakeTimersNowEpochMilliseconds", "vi.useFakeTimers({ now: instant.epochMilliseconds });", 1),
      createFixture("vi", "fakeTimersNowEpoch", "vi.useFakeTimers({ now: 0 });", 0),
      createFixture(
        "vi",
        "fakeTimersNowInstant",
        "vi.useFakeTimers({ now: Temporal.Instant.fromEpochMilliseconds(1) });",
        0,
      ),
      createFixture("vi", "fakeTimersNowAbsent", 'vi.useFakeTimers({ toFake: ["Date"] });', 0),
      createFixture("test", "timeoutThirdArgumentLiteral", 'test("a", () => {}, 60_000);', 1),
      createFixture("test", "timeoutOptionLiteral", 'test("a", { timeout: 60_000 }, () => {});', 1),
      createFixture("test", "timeoutNamedConstant", 'test("a", { timeout: SLOW_MS }, () => {});', 0),
      createFixture("test", "timeoutAbsent", 'test("a", () => {});', 0),
      createFixture("vi", "clearAllMocksInAfterEach", "afterEach(() => { vi.clearAllMocks(); });", 1),
      createFixture("vi", "clearAllMocksInBeforeEach", "beforeEach(() => { vi.clearAllMocks(); });", 1),
      createFixture("vi", "clearAllMocksInTest", 'test("a", () => { vi.clearAllMocks(); });', 0),
      createFixture("vi", "resetAllMocksInHook", "afterEach(() => { vi.resetAllMocks(); });", 0),
    ],
  });
});
