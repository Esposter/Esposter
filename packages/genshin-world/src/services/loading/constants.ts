import { GAME_CREAM, GAME_GOLD } from "genshin-interface/constants";

// Measured from a 60-frame recording of the game's window: the marks fade in linearly over this long when the screen
// Starts and fade out over the same once loading completes, the white then holds for this long, and the world cuts in
// With no crossfade. Each wipe step lands within one frame, with no easing
export const MARKS_FADE_MS = 280;
export const MARKS_FADE_DURATION = `${MARKS_FADE_MS}ms`;
export const WHITE_HOLD_MS = 700;
// The prefix of each load step's performance measure, which DevTools' Timings track shows and the parity page's `load`
// Reads
export const LOAD_STEP_MEASURE_PREFIX = "genshin:load:";
// A jump's loading screen's colours by day and by night, read off the two clips the map's design cites
export const TELEPORT_DAY_COLORS = {
  background: "#e9ebe8",
  ink: "#87919c",
  line: "#d7d9d6",
  litMark: "#4b4c51",
  paleMark: "#dcdcdc",
} as const;
export const TELEPORT_NIGHT_COLORS = {
  background: "#1d1c23",
  ink: GAME_GOLD,
  line: "#3a393f",
  litMark: GAME_CREAM,
  paleMark: "#303036",
} as const;
