import { DAYLIGHT_END_HOUR, DAYLIGHT_START_HOUR } from "#src/services/time/constants";

// Whether an hour of the game's day is in its daylight
export const checkIsDaylight = (hour: number): boolean => hour >= DAYLIGHT_START_HOUR && hour < DAYLIGHT_END_HOUR;
