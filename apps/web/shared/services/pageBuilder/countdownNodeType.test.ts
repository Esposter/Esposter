// @vitest-environment happy-dom
import type { CountdownNode } from "#shared/models/pageBuilder/CountdownNode";

import { WebpageNodeType } from "#shared/models/pageBuilder/WebpageNodeType";
import { TEST_ID, TEST_LABEL } from "#shared/services/pageBuilder/constants.test";
import { countdownNodeType } from "#shared/services/pageBuilder/countdownNodeType";
import { serializeHtml } from "#shared/services/pageBuilder/serializeHtml";
import { runInThisContext } from "node:vm";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// Local midnight a number of days after the epoch, so every test date is computed and never typed
const localDayFromEpoch = (days: number) =>
  Temporal.Instant.fromEpochMilliseconds(0).toZonedDateTimeISO(Temporal.Now.timeZoneId()).add({ days }).startOfDay();

const toDateInput = (day: Temporal.ZonedDateTime) => day.toPlainDate().toString();

// Date reads a year from 0 to 99 as 1900 to 1999, so the year is set on the epoch rather than given to it
const endsAtOf = (year: number, month: number, day: number) => {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  return date.toISOString().slice(0, 10);
};

const createCountdown = (endsAt: string, endText = TEST_LABEL): CountdownNode => ({
  props: { elementId: "", endsAt, endText, id: TEST_ID },
  type: WebpageNodeType.Countdown,
});

// Whether a countdown's stored end date is accepted, so a test names a value by its text
const isAcceptedEndsAt = (endsAt: string) =>
  countdownNodeType.propsSchema.safeParse(createCountdown(endsAt).props).success;

// Mounts a countdown as the page does: its markup in the document, then its script run over the page
const mountCountdown = (endsAt: string, endText?: string) => {
  document.body.innerHTML = serializeHtml([countdownNodeType.render(createCountdown(endsAt, endText))]);
  countdownNodeType.script?.();
};

const readDigits = () =>
  ["day", "hour", "minute", "second"].map(
    (unit) => document.querySelector(`[data-unit="${unit}"] .countdown-value`)?.textContent,
  );

describe("countdownNodeType", () => {
  // Dates the calendar lacks, and the last minute of a real month, which the schema reads by their shape
  const impossibleDay = "1970-02-31";
  const impossibleMonth = "1970-13-01";
  const impossibleTime = "1970-02-28T24:00";
  const lastMinute = "1970-02-28T23:59";

  beforeEach(() => {
    vi.useFakeTimers({ now: 0, toFake: ["Date", "setInterval", "clearInterval"] });
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  test("does not announce each tick, and writes an empty end text as an empty attribute", () => {
    expect.hasAssertions();

    const endsAt = toDateInput(localDayFromEpoch(1));

    // An empty end text is still written, as an empty attribute, so the script has a value to show
    expect([
      serializeHtml([countdownNodeType.render(createCountdown(endsAt))]),
      serializeHtml([countdownNodeType.render(createCountdown(endsAt, ""))]),
    ]).toStrictEqual([
      `<div aria-atomic="false" aria-live="off" class="countdown" data-ends-at="${endsAt}" data-end-text="${TEST_LABEL}" role="timer"><span class="countdown-unit" data-unit="day"><span class="countdown-value"></span> days</span><span class="countdown-unit" data-unit="hour"><span class="countdown-value"></span> hours</span><span class="countdown-unit" data-unit="minute"><span class="countdown-value"></span> minutes</span><span class="countdown-unit" data-unit="second"><span class="countdown-value"></span> seconds</span><span class="countdown-end" hidden=""></span></div>`,
      `<div aria-atomic="false" aria-live="off" class="countdown" data-ends-at="${endsAt}" data-end-text="" role="timer"><span class="countdown-unit" data-unit="day"><span class="countdown-value"></span> days</span><span class="countdown-unit" data-unit="hour"><span class="countdown-value"></span> hours</span><span class="countdown-unit" data-unit="minute"><span class="countdown-value"></span> minutes</span><span class="countdown-unit" data-unit="second"><span class="countdown-value"></span> seconds</span><span class="countdown-end" hidden=""></span></div>`,
    ]);
  });

  test("the page runs the script with no module scope, so it fills in the digits", () => {
    expect.hasAssertions();

    vi.setSystemTime(localDayFromEpoch(0));
    document.body.innerHTML = serializeHtml([
      countdownNodeType.render(createCountdown(toDateInput(localDayFromEpoch(1)))),
    ]);
    // The page receives the script as its own source text, where no import of this module is in scope
    runInThisContext(`(${String(countdownNodeType.script)})();`);

    expect(readDigits()).toStrictEqual(["01", "00", "00", "00"]);
  });

  test("a countdown refuses a date and time that is not on the calendar", () => {
    expect.hasAssertions();

    expect([impossibleDay, impossibleMonth, impossibleTime].map((endsAt) => isAcceptedEndsAt(endsAt))).toStrictEqual([
      false,
      false,
      false,
    ]);
    expect(isAcceptedEndsAt(lastMinute)).toBe(true);
  });

  test("a countdown accepts a real date in a year before 100", () => {
    expect.hasAssertions();

    expect([endsAtOf(50, 0, 1), endsAtOf(0, 1, 29)].map((endsAt) => isAcceptedEndsAt(endsAt))).toStrictEqual([
      true,
      true,
    ]);
  });

  test("a countdown reads a date-only value as local midnight", () => {
    expect.hasAssertions();

    vi.setSystemTime(localDayFromEpoch(0));
    mountCountdown(toDateInput(localDayFromEpoch(1)));

    expect(readDigits()).toStrictEqual(["01", "00", "00", "00"]);
  });

  test("an end text is written as text, never as markup", () => {
    expect.hasAssertions();

    const endText = "<b>Closed</b>";
    vi.setSystemTime(localDayFromEpoch(2));
    mountCountdown(toDateInput(localDayFromEpoch(1)), endText);

    expect({
      bold: document.querySelector("b"),
      text: document.querySelector(".countdown-end")?.textContent,
    }).toStrictEqual({ bold: null, text: endText });
  });

  test("a countdown whose element left the page stops its own timer", () => {
    expect.hasAssertions();

    vi.setSystemTime(localDayFromEpoch(0));
    mountCountdown(toDateInput(localDayFromEpoch(1)));
    document.body.innerHTML = "";
    vi.advanceTimersByTime(1000);

    expect(vi.getTimerCount()).toBe(0);
  });
});
