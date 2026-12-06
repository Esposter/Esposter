import type { OrderedValueSet } from "@esposter/shared";

// How much of time an event calendar shows at once: a day, the working days of a week or the whole week in hours, or a
// Month of days. Outlook's order, the shortest span first, which its shortcuts number one to four
export const UiCalendarView = {
  Day: "Day",
  WorkWeek: "Work week",
  Week: "Week",
  Month: "Month",
} as const satisfies OrderedValueSet;
export type UiCalendarView = (typeof UiCalendarView)[keyof typeof UiCalendarView];
export const UiCalendarViews = Object.values(UiCalendarView);
