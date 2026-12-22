import type { Browser } from "playwright";

import { readProbePage } from "#src/services/engineProbe/readProbePage";
import { withFinalizerAsync } from "@esposter/shared";

export const drawScene = async (browser: Browser, origin: string, quality: string, outlines: boolean) => {
  const page = await browser.newPage();
  return withFinalizerAsync(
    () => readProbePage(page, origin, outlines, quality),
    () => page.close(),
  );
};
