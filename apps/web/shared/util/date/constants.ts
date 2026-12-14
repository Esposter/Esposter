import { DateTokens } from "#shared/models/date/DateToken";

// The ISO 8601 calendar date, which is what a date means everywhere it is not being displayed to a choice the
// User made: `<input type="date">` reads and writes it, a query param serializes to it, a JSON round trip keeps
// It (a full datetime would be revived into a Date), and a change description prints it.
//
// Not `DateFormat["YYYY-MM-DD"]`, which spells the same thing and means something else — that is one option in
// The menu a sheet column's owner picks a display format from, and dropping it from that menu may not change
// What the wire carries.
export const ISO_DATE_FORMAT = "YYYY-MM-DD";
// The longest datetime a client writes as `z.iso.datetime({ offset: true })` reads it: a date, a time with a
// Nanosecond fraction, and a numeric offset
export const ISO_DATETIME_MAX_LENGTH = 35;
// Built from the token enum rather than written out, so a token added there is scanned for without a second
// Edit here. Longest first, because an alternation takes the first branch that matches: a token listed before a
// Longer one it prefixes (`M` before `MMMM`) would claim the first letter and leave the rest as literal text
export const DATE_TOKEN_REGEX = new RegExp(
  DateTokens.toSorted((firstDateToken, secondDateToken) => secondDateToken.length - firstDateToken.length).join("|"),
  "gu",
);
export const ISO_LEADING_DATE_REGEX = /^\d{4}-\d{2}-\d{2}/u;
export const LETTER_REGEX = /\p{L}/u;
export const MONTH_NAMES = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
// The engine reads a word by its first three letters, so the check does too
export const MONTH_NAME_REGEX = new RegExp(String.raw`\b(?<month>${MONTH_NAMES.join("|")})[a-z]*\b`, "iu");
export const YEAR_REGEX = /\b\d{4}\b/u;
// A zone's offset, which a four-digit run would read as a year: `GMT-0400`, `UTC+0530` or a space before a `+0400`
export const TIME_ZONE_OFFSET_REGEX = /(?:\b(?:gmt|utc)|\s)[+-]\d{2}:?\d{2}\b/giu;
// A number of one or two digits that no colon joins to a time
export const DAY_CANDIDATE_REGEX = /(?<![\d:])\d{1,2}(?![\d:])/gu;
// The year the engine gives a text with none, a common one, so a yearless 29 February reads as 1 March
export const ENGINE_DEFAULT_YEAR = 2001;
