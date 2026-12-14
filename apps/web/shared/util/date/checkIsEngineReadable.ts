import { checkIsDayRolled } from "#shared/util/date/checkIsDayRolled";
import { ISO_DATE_FORMAT, ISO_LEADING_DATE_REGEX, LETTER_REGEX } from "#shared/util/date/constants";
import { parseDate } from "#shared/util/date/parseDate";

// The engine guesses the order of a bare number's parts, so it reads only what names its date: text with a letter in
// It, A month or a weekday, whose day its month has, or a leading ISO date that exists
export const checkIsEngineReadable = (value: string) =>
  ISO_LEADING_DATE_REGEX.test(value)
    ? parseDate(value.slice(0, ISO_DATE_FORMAT.length), ISO_DATE_FORMAT) !== undefined
    : LETTER_REGEX.test(value) && !checkIsDayRolled(value);
