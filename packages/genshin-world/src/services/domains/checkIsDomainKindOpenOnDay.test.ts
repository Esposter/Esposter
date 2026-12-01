import { DomainKind } from "#src/models/domains/DomainKind";
import { checkIsDomainKindOpenOnDay } from "#src/services/domains/checkIsDomainKindOpenOnDay";
import { MONDAY, SUNDAY, TUESDAY } from "#src/services/domains/constants.test";
import { describe, expect, test } from "vitest";

describe(checkIsDomainKindOpenOnDay, () => {
  const SCHEDULED_DAYS_OF_WEEK = [1, 4];

  test("a Domain of Trounce is open every day, whatever its set days are", () => {
    expect.hasAssertions();

    expect(checkIsDomainKindOpenOnDay(DomainKind.Trounce, TUESDAY, [])).toBe(true);
  });

  test("a Domain of Blessing is open on its set days and on every Sunday, and closed on any other day", () => {
    expect.hasAssertions();

    expect(checkIsDomainKindOpenOnDay(DomainKind.Blessing, MONDAY, SCHEDULED_DAYS_OF_WEEK)).toBe(true);
    expect(checkIsDomainKindOpenOnDay(DomainKind.Blessing, TUESDAY, SCHEDULED_DAYS_OF_WEEK)).toBe(false);
    expect(checkIsDomainKindOpenOnDay(DomainKind.Blessing, SUNDAY, SCHEDULED_DAYS_OF_WEEK)).toBe(true);
    expect(checkIsDomainKindOpenOnDay(DomainKind.Blessing, TUESDAY, [])).toBe(false);
  });

  test("a Domain of Forgery or Mastery is open on its set days and on every Sunday, and closed on any other day", () => {
    expect.hasAssertions();

    expect(checkIsDomainKindOpenOnDay(DomainKind.Forgery, MONDAY, SCHEDULED_DAYS_OF_WEEK)).toBe(true);
    expect(checkIsDomainKindOpenOnDay(DomainKind.Forgery, TUESDAY, SCHEDULED_DAYS_OF_WEEK)).toBe(false);
    expect(checkIsDomainKindOpenOnDay(DomainKind.Forgery, SUNDAY, SCHEDULED_DAYS_OF_WEEK)).toBe(true);
    expect(checkIsDomainKindOpenOnDay(DomainKind.Mastery, TUESDAY, [2, 6])).toBe(true);
    expect(checkIsDomainKindOpenOnDay(DomainKind.Mastery, MONDAY, [2, 6])).toBe(false);
  });

  test("a moment before the reset takes the previous game day's opening", () => {
    expect.hasAssertions();

    expect(checkIsDomainKindOpenOnDay(DomainKind.Mastery, TUESDAY.subtract({ milliseconds: 1 }), [2, 6])).toBe(false);
  });

  test("a moment at the reset takes the new game day's opening", () => {
    expect.hasAssertions();

    expect(checkIsDomainKindOpenOnDay(DomainKind.Mastery, TUESDAY, [2, 6])).toBe(true);
  });
});
