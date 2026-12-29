import { LAMP_FADE_START, LAMP_FALLOFF } from "#src/lamps/constants";
import { MathUtils } from "three";

// How much of a plain lamp's light reaches a place, by the square of the way there as a share of its reach's
export const getLampFalloff = (share: number): number =>
  MathUtils.clamp((1 - share) / (1 - LAMP_FADE_START), 0, 1) / (1 + LAMP_FALLOFF * share);
