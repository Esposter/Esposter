import type { BirthdayMailRow } from "#src/models/mail/BirthdayMailRow";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { TravelerBirthdaySave } from "#src/models/save/TravelerBirthdaySave";

import { MAX_STORED_MAIL_COUNT } from "#src/services/mail/constants";
import { GAME_TIME_ZONE } from "#src/services/time/constants";

const getEffectiveAt = ({ effectiveDate }: BirthdayMailRow): Temporal.Instant =>
  effectiveDate.toZonedDateTime(GAME_TIME_ZONE).toInstant();
// The held mails with the Traveler's birthday mail added when it is due: on the birthday's day in the game's time zone,
// The mail in force by then, the latest row taking effect by the birthday, and only once in a birthday. Without a
// Birthday set nothing is due
export const deliverBirthdayMail = (
  mailbox: Pick<GenshinSave, "lastBirthdayMailYear" | "mails">,
  birthday: TravelerBirthdaySave | undefined,
  birthdayMailRows: readonly BirthdayMailRow[],
  now: Temporal.Instant,
): Pick<GenshinSave, "lastBirthdayMailYear" | "mails"> => {
  if (birthday === undefined) return mailbox;
  const today = now.toZonedDateTimeISO(GAME_TIME_ZONE).toPlainDate();
  if (mailbox.lastBirthdayMailYear !== undefined && mailbox.lastBirthdayMailYear >= today.year) return mailbox;
  const birthdayDate = Temporal.PlainDate.from(
    { day: birthday.day, month: birthday.month, year: today.year },
    { overflow: "constrain" },
  );
  if (!today.equals(birthdayDate)) return mailbox;
  const birthdayStart = birthdayDate.toZonedDateTime(GAME_TIME_ZONE).toInstant();
  const inForce = birthdayMailRows
    .filter((row) => Temporal.Instant.compare(getEffectiveAt(row), birthdayStart) <= 0)
    .toSorted((firstRow, secondRow) =>
      Temporal.Instant.compare(getEffectiveAt(secondRow), getEffectiveAt(firstRow)),
    )[0];
  if (inForce === undefined) return mailbox;
  // A save without a delivery year can still hold this birthday's letter.
  const isDelivered = mailbox.mails.some(
    ({ deliveredAt, id }) =>
      id === inForce.mailId && Temporal.Instant.compare(Temporal.Instant.from(deliveredAt), birthdayStart) >= 0,
  );
  if (isDelivered) return { ...mailbox, lastBirthdayMailYear: today.year };
  if (mailbox.mails.length >= MAX_STORED_MAIL_COUNT) return mailbox;
  return {
    lastBirthdayMailYear: today.year,
    mails: [
      ...mailbox.mails,
      { deliveredAt: now.toString(), id: inForce.mailId, isClaimed: false, isPinned: false, isRead: false },
    ],
  };
};
