import { EASING_REGEX, TIME_REGEX } from "#src/services/sweeps/motionTokens/constants";

// A transition may name neither a time nor a curve of its own
export const checkIsOwnTiming = (value: string) => TIME_REGEX.test(value) || EASING_REGEX.test(value);
