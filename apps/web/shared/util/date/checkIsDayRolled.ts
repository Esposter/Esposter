import {
  DAY_CANDIDATE_REGEX,
  ENGINE_DEFAULT_YEAR,
  MONTH_NAME_REGEX,
  MONTH_NAMES,
  TIME_ZONE_OFFSET_REGEX,
  YEAR_REGEX,
} from "#shared/util/date/constants";

// The engine rolls a day its named month lacks into the next month, so "30 Feb 2026" reads as 2 March. The text names
// Its month, so it is refused when none of its numbers that could be its day fits that month. It is never judged by the
// Engine's own day, which a time zone or a time moves across a month's edge without the text being wrong
export const checkIsDayRolled = (value: string) => {
  const month = MONTH_NAME_REGEX.exec(value)?.groups?.month;
  if (!month) return false;

  const { daysInMonth } = Temporal.PlainYearMonth.from({
    month: MONTH_NAMES.indexOf(month.toLowerCase()) + 1,
    year: Number(YEAR_REGEX.exec(value.replaceAll(TIME_ZONE_OFFSET_REGEX, " "))?.[0] ?? ENGINE_DEFAULT_YEAR),
  });
  const days = Array.from(value.matchAll(DAY_CANDIDATE_REGEX), ([day]) => Number(day));
  return days.length > 0 && days.every((day) => day > daysInMonth);
};
