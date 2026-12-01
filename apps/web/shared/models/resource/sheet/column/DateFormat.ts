import { z } from "zod";

export const DateFormat = {
  "D/M/YYYY": "D/M/YYYY",
  "DD-MM-YYYY": "DD-MM-YYYY",
  "DD/MM/YYYY": "DD/MM/YYYY",
  "M/D/YYYY": "M/D/YYYY",
  "MM-DD-YYYY": "MM-DD-YYYY",
  "MM/DD/YYYY": "MM/DD/YYYY",
  "YYYY-MM-DD": "YYYY-MM-DD",
  "YYYY-MM-DDTHH:mm:ss": "YYYY-MM-DDTHH:mm:ss",
  "YYYY-MM-DDTHH:mm:ssZ": "YYYY-MM-DDTHH:mm:ssZ",
  "YYYY/MM/DD": "YYYY/MM/DD",
} as const;
export type DateFormat = (typeof DateFormat)[keyof typeof DateFormat];
// The order the picker lists them in, which the schema's options follow too
export const DateFormats = [
  // Slash-separated
  DateFormat["D/M/YYYY"],
  DateFormat["DD/MM/YYYY"],
  DateFormat["M/D/YYYY"],
  DateFormat["MM/DD/YYYY"],
  DateFormat["YYYY/MM/DD"],
  // Dash-separated
  DateFormat["DD-MM-YYYY"],
  DateFormat["MM-DD-YYYY"],
  DateFormat["YYYY-MM-DD"],
  // ISO datetime
  DateFormat["YYYY-MM-DDTHH:mm:ss"],
  DateFormat["YYYY-MM-DDTHH:mm:ssZ"],
] as const;

export const dateFormatSchema = z.enum(DateFormats) satisfies z.ZodType<DateFormat>;
