import type { MailSave } from "#src/models/mail/MailSave";

import { MAX_STORED_MAIL_COUNT } from "#src/services/mail/constants";
import { deliverBirthdayMail } from "#src/services/mail/deliverBirthdayMail";
import { GAME_TIME_ZONE } from "#src/services/time/constants";
import { describe, expect, test } from "vitest";

describe(deliverBirthdayMail, () => {
  const epochZoned = Temporal.Instant.fromEpochMilliseconds(0).toZonedDateTimeISO(GAME_TIME_ZONE);
  const BIRTHDAY = { day: epochZoned.day, month: epochZoned.month };
  const BIRTHDAY_NOON = epochZoned.add({ years: 1 }).with({ hour: 12 }).toInstant();
  const birthdayYear = BIRTHDAY_NOON.toZonedDateTimeISO(GAME_TIME_ZONE).year;
  const epoch = epochZoned.toPlainDateTime();
  const BIRTHDAY_ROWS = [
    { effectiveDate: epoch, mailId: 9 },
    { effectiveDate: epoch.add({ days: 100 }), mailId: 35 },
  ];

  // The birthday mail in force on the birthday is delivered on it, the latest row taking effect by then
  test("the Traveler's birthday mail is delivered on the birthday", () => {
    expect.hasAssertions();

    expect(deliverBirthdayMail({ mails: [] }, BIRTHDAY, BIRTHDAY_ROWS, BIRTHDAY_NOON)).toStrictEqual({
      lastBirthdayMailYear: birthdayYear,
      mails: [{ deliveredAt: BIRTHDAY_NOON.toString(), id: 35, isClaimed: false, isPinned: false, isRead: false }],
    });
  });

  test("a full save defers birthday delivery until there is room", () => {
    expect.hasAssertions();

    const mails = Array.from({ length: MAX_STORED_MAIL_COUNT }, (_value, index) => ({
      deliveredAt: epochZoned.toInstant().toString(),
      id: index + 1,
      isClaimed: true,
      isPinned: false,
      isRead: true,
    }));
    const full = deliverBirthdayMail({ mails }, BIRTHDAY, BIRTHDAY_ROWS, BIRTHDAY_NOON);

    expect(full.mails).toHaveLength(MAX_STORED_MAIL_COUNT);
    expect(full.lastBirthdayMailYear).toBeUndefined();

    const withRoom = { ...full, mails: full.mails.slice(1) };
    const delivered = deliverBirthdayMail(withRoom, BIRTHDAY, BIRTHDAY_ROWS, BIRTHDAY_NOON);

    expect(delivered.mails).toHaveLength(MAX_STORED_MAIL_COUNT);
    expect(delivered.lastBirthdayMailYear).toBe(birthdayYear);
  });

  test("delivery at the start of a new game year covers the whole birthday", () => {
    expect.hasAssertions();

    const midnight = BIRTHDAY_NOON.toZonedDateTimeISO(GAME_TIME_ZONE).startOfDay().toInstant();
    const delivered = deliverBirthdayMail({ mails: [] }, BIRTHDAY, BIRTHDAY_ROWS, midnight);
    const afterDeletion = { ...delivered, mails: [] };

    expect(deliverBirthdayMail(afterDeletion, BIRTHDAY, BIRTHDAY_ROWS, BIRTHDAY_NOON)).toStrictEqual({
      lastBirthdayMailYear: birthdayYear,
      mails: [],
    });
  });

  // The day after the birthday, no mail is due
  test("the birthday mail is not delivered off the birthday", () => {
    expect.hasAssertions();

    expect(deliverBirthdayMail({ mails: [] }, BIRTHDAY, BIRTHDAY_ROWS, BIRTHDAY_NOON.add({ hours: 24 }))).toStrictEqual(
      { mails: [] },
    );
  });

  // A birthday mail already delivered on this birthday is not delivered again
  test("the birthday mail is delivered once a birthday", () => {
    expect.hasAssertions();

    const delivered: MailSave[] = [
      { deliveredAt: BIRTHDAY_NOON.toString(), id: 35, isClaimed: false, isPinned: false, isRead: false },
    ];

    expect(deliverBirthdayMail({ mails: delivered }, BIRTHDAY, BIRTHDAY_ROWS, BIRTHDAY_NOON)).toStrictEqual({
      lastBirthdayMailYear: birthdayYear,
      mails: delivered,
    });
  });

  // The next birthday delivers its own copy beside the one claimed on an earlier birthday, which the Gift Mail Box
  // Keeps
  test("the birthday mail is delivered again on a later birthday beside the copy claimed on an earlier one", () => {
    expect.hasAssertions();

    const claimed: MailSave[] = [
      { deliveredAt: BIRTHDAY_NOON.toString(), id: 35, isClaimed: true, isPinned: false, isRead: true },
    ];
    const nextBirthdayNoon = BIRTHDAY_NOON.toZonedDateTimeISO(GAME_TIME_ZONE).add({ years: 1 }).toInstant();

    const mailbox = { lastBirthdayMailYear: birthdayYear, mails: claimed };

    expect(deliverBirthdayMail(mailbox, BIRTHDAY, BIRTHDAY_ROWS, nextBirthdayNoon)).toStrictEqual({
      lastBirthdayMailYear: birthdayYear + 1,
      mails: [
        ...claimed,
        { deliveredAt: nextBirthdayNoon.toString(), id: 35, isClaimed: false, isPinned: false, isRead: false },
      ],
    });
  });

  // A player who has not set a birthday has no birthday mail due
  test("no birthday set delivers nothing", () => {
    expect.hasAssertions();

    expect(deliverBirthdayMail({ mails: [] }, undefined, BIRTHDAY_ROWS, BIRTHDAY_NOON)).toStrictEqual({ mails: [] });
  });
});
