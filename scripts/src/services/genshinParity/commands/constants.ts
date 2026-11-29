// A session long enough for a handful of screens and their motion, and short enough to sample quickly
export const RECORD_DEFAULT_SECONDS: number = Temporal.Duration.from({ minutes: 2 }).total("seconds");

export const NOTE_SUPPORT_MIN_DECIBELS = 0;
export const NOTE_SUPPORT_FOLDS = 6;
