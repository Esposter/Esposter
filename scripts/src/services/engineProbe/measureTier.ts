import type { Browser } from "playwright";

import { compareOutlineTimings } from "#src/services/engineProbe/compareOutlineTimings";
import { drawScene } from "#src/services/engineProbe/drawScene";

export const measureTier = async (
  browser: Browser,
  origin: string,
  quality: string,
  outlines: boolean,
  compareOutlines: boolean,
) =>
  compareOutlines
    ? compareOutlineTimings(quality, outlines, (enabled) => drawScene(browser, origin, quality, enabled))
    : drawScene(browser, origin, quality, outlines);
