import { checkIsDateToken, DateToken } from "#shared/models/date/DateToken";
import { DATE_TOKEN_REGEX } from "#shared/util/date/constants";
import { DateTokenPatternMap } from "#shared/util/date/DateTokenPatternMap";
import { getResult, InvalidOperationError, Operation } from "@esposter/shared";

const UTC_DESIGNATOR = "Z";
const UTC_OFFSET = "+00:00";
// The field each numeric token writes. The offset token names a zone, so it is read apart from these
const DATE_TOKEN_FIELD_MAP: Partial<Record<DateToken, "day" | "hour" | "minute" | "month" | "second" | "year">> = {
  [DateToken.D]: "day",
  [DateToken.DD]: "day",
  [DateToken.H]: "hour",
  [DateToken.HH]: "hour",
  [DateToken.M]: "month",
  [DateToken.MM]: "month",
  [DateToken.mm]: "minute",
  [DateToken.ss]: "second",
  [DateToken.YYYY]: "year",
};
// Dayjs's strict "customParseFormat", over Temporal: the format is compiled to an anchored regex, so a value
// With anything before, after or between its parts fails rather than being read partially, and the fields are
// Handed to Temporal with `overflow: "reject"` so a real calendar decides whether 31 February is a date.
export const parseDate = (value: string, format: string): Date | undefined => {
  const tokens: DateToken[] = [];
  let pattern = "";
  let literalIndex = 0;
  for (const match of format.matchAll(DATE_TOKEN_REGEX)) {
    const token = match[0];
    // The tokenizer matches only the enum's members, so a token that is not one has no pattern either
    if (!checkIsDateToken(token) || DateTokenPatternMap[token] === undefined)
      throw new InvalidOperationError(Operation.Read, parseDate.name, `"${format}" is a display-only format`);

    pattern += RegExp.escape(format.slice(literalIndex, match.index)) + DateTokenPatternMap[token];
    tokens.push(token);
    literalIndex = match.index + token.length;
  }

  const matched = new RegExp(`^${pattern}${RegExp.escape(format.slice(literalIndex))}$`, "u").exec(value);
  if (!matched) return undefined;

  const fields = { day: 1, hour: 0, minute: 0, month: 1, second: 0, year: 1970 };
  let offset: string | undefined;
  for (const [index, token] of tokens.entries()) {
    const part = matched[index + 1];
    if (part === undefined) return undefined;
    if (token === DateToken.Z) offset = part === UTC_DESIGNATOR ? UTC_OFFSET : part;
    else {
      const field = DATE_TOKEN_FIELD_MAP[token];
      if (field === undefined) return undefined;
      fields[field] = Number(part);
    }
  }

  return getResult(() => {
    const plainDateTime = Temporal.PlainDateTime.from(fields, { overflow: "reject" });
    // An offset in the value names the zone its wall clock was written in; without one the value is the
    // Reader's own wall clock, which is the zone every caller goes on to render it back in.
    return plainDateTime.toZonedDateTime(offset ?? Temporal.Now.timeZoneId()).epochMilliseconds;
  }).match(
    (epochMilliseconds) => new Date(epochMilliseconds),
    () => undefined,
  );
};
