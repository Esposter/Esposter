/* oxlint-disable sequential-loops/no-await-in-loop -- One device: each page is opened and read in turn, so no two
   browsers run at once and one that fails leaves the opened ones to close; Each step reads the last: each round's
   heights are solved under the shares the last solved, and the shares are solved again under the heights just solved */
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { SetCloudHeights } from "#src/models/genshinParity/sky/SetCloudHeights";
import type { Page } from "playwright";

import { cloudBandNamesSchema } from "#src/models/genshinParity/sky/CloudBandNames";
import { cloudHeightsSchema } from "#src/models/genshinParity/sky/CloudHeights";
import { CLOUDS_WIDTH } from "#src/services/genshinParity/shared/constants";
import { fetchReferences } from "#src/services/genshinParity/shared/fetchReferences";
import { openWitnessPage } from "#src/services/genshinParity/shared/openWitnessPage";
import { readPageFunction } from "#src/services/genshinParity/shared/readPageFunction";
import { setPageWitnessView } from "#src/services/genshinParity/shared/setPageWitnessView";
import { computeSquaredResidual } from "#src/services/genshinParity/sky/computeSquaredResidual";
import { readCloudSky } from "#src/services/genshinParity/sky/readCloudSky";
import { toShare } from "#src/services/genshinParity/sky/toShare";
import { minimizeNelderMead } from "#src/services/recreation/solve/minimizeNelderMead";
import { withFinalizerAsync } from "@esposter/shared";

declare global {
  interface Window {
    setSceneCloudHeights: SetCloudHeights;
  }
}
// Each share starts at three in four, the simplex's first step in its logit as wide as from there to even odds and
// Past: the cover steps by whole clouds, so a search with no gradient finds its way where a descent's Jacobian stalls
const START_LOGIT = Math.log(3);
const LOGIT_STEP = 1.5;
const ITERATION_COUNT = 40;
// A band's heights are its lowest and the logarithm of its span, so its top never falls under its foot: the first step
// Moves the foot by half the band's own span and the span by about half again
const HEIGHT_SPAN_SHARE = 0.5;
const LOG_SPAN_STEP = 0.4;
const HEIGHT_ITERATION_COUNT = 60;
// The share of each band's clouds the scene should draw at each reference's hour, by the sky's cover band by band of
// Its height over the horizon: our sky drawn at each guess and its clouds read where it draws them against the same sky
// With none (`readCloudSky`), the reference's at its own split between cloud and clear sky, the shares solved by the
// Simplex in their logits so each stays between none and all. A cloud standing elsewhere than the reference's costs
// Nothing here, where a score comparing pixels charges it twice, so the cover is matched in kind rather than in place.
// The heights each band's clouds stand between are one scene's for every hour, so with `isHeightSolved` they are solved
// On every reference at once, each hour's shares held, and the shares solved again under them, by turns
export const solveReferenceCloudCover = async (
  referenceIds: readonly string[],
  witness: DerivedAssetComponent,
  { isHeightSolved, roundCount }: { isHeightSolved: boolean; roundCount: number },
): Promise<{
  heights: Record<string, [number, number]>;
  references: {
    covers: Record<string, number>;
    ours: number[];
    reference: number[];
    referenceId: string;
    residual: number;
  }[];
  residual: number;
}> => {
  await fetchReferences();
  const closes: (() => Promise<void>)[] = [];
  return withFinalizerAsync(
    async () => {
      const skies: {
        page: Page;
        readOurs: (covers: Record<string, number>, heights: Record<string, [number, number]>) => Promise<number[]>;
        reference: number[];
        referenceId: string;
      }[] = [];
      for (const referenceId of referenceIds) {
        const { checkIsScored, close, height, image, page } = await openWitnessPage(referenceId, witness, CLOUDS_WIDTH);
        closes.push(close);
        const { computeClouds, computeDrawnClouds, computeElevationCoverage, readLuminance } = await readCloudSky(
          page,
          { checkIsScored, height },
        );
        const referenceLuminance = await readLuminance(image);
        // Our sky drawn with no cloud, which each guess's clouds are read against (`computeDrawnClouds`)
        const bandNames = await readPageFunction(page, "setSceneCloudCover", cloudBandNamesSchema);
        await page.evaluate(
          (clearCovers) => {
            window.setSceneCloudCover(clearCovers);
          },
          Object.fromEntries(bandNames.map((band) => [band, 0])),
        );
        await setPageWitnessView(page, { families: [] });
        const clearLuminance = await readLuminance(await page.screenshot());
        skies.push({
          page,
          readOurs: async (covers, heights) => {
            await page.evaluate(
              ([pageCovers, pageHeights]) => {
                window.setSceneCloudCover(pageCovers);
                window.setSceneCloudHeights(pageHeights);
              },
              [covers, heights] as const,
            );
            await setPageWitnessView(page, { families: [] });
            return computeElevationCoverage(
              computeDrawnClouds(await readLuminance(await page.screenshot()), clearLuminance),
            );
          },
          reference: computeElevationCoverage(computeClouds(referenceLuminance)),
          referenceId,
        });
      }
      const [first] = skies;
      if (!first) return { heights: {}, references: [], residual: 0 };
      const bands = await readPageFunction(first.page, "setSceneCloudCover", cloudBandNamesSchema);
      let heights = await readPageFunction(first.page, "setSceneCloudHeights", cloudHeightsSchema);
      const toCovers = (logits: readonly number[]): Record<string, number> =>
        Object.fromEntries(bands.map((band, index) => [band, toShare(logits[index] ?? 0)]));
      const toHeights = (point: readonly number[]): Record<string, [number, number]> =>
        Object.fromEntries(
          bands.map((band, index): [string, [number, number]] => {
            const low = point[index * 2] ?? 0;
            return [band, [low, low + Math.exp(point[index * 2 + 1] ?? 0)]];
          }),
        );
      const fromHeights = (bandHeights: Record<string, [number, number]>): number[] =>
        bands.flatMap((band) => {
          const [low = 0, high = 1] = bandHeights[band] ?? [];
          return [low, Math.log(high - low)];
        });
      const logits = skies.map(() => bands.map(() => START_LOGIT));
      const solveCovers = async (): Promise<void> => {
        await Promise.all(
          skies.map(async (sky, index) => {
            const { point } = await minimizeNelderMead(
              async (guess) => computeSquaredResidual(await sky.readOurs(toCovers(guess), heights), sky.reference),
              logits[index] ?? [],
              bands.map(() => LOGIT_STEP),
              ITERATION_COUNT,
            );
            logits[index] = point;
          }),
        );
      };
      // The heights read on every reference's cover at once, each drawn at its own hour's shares
      const solveHeights = async (
        start: Record<string, [number, number]>,
      ): Promise<Record<string, [number, number]>> => {
        const { point } = await minimizeNelderMead(
          async (guess) => {
            const ours = await Promise.all(
              skies.map((sky, index) => sky.readOurs(toCovers(logits[index] ?? []), toHeights(guess))),
            );
            return ours.reduce(
              (sum, coverage, index) => sum + computeSquaredResidual(coverage, skies[index]?.reference ?? []),
              0,
            );
          },
          fromHeights(start),
          bands.flatMap((band) => {
            const [low = 0, high = 1] = start[band] ?? [];
            return [(high - low) * HEIGHT_SPAN_SHARE, LOG_SPAN_STEP];
          }),
          HEIGHT_ITERATION_COUNT,
        );
        return toHeights(point);
      };
      await solveCovers();
      if (isHeightSolved)
        for (let round = 0; round < roundCount; round++) {
          heights = await solveHeights(heights);
          await solveCovers();
        }
      const references = await Promise.all(
        skies.map(async ({ readOurs, reference, referenceId }, index) => {
          const covers = toCovers(logits[index] ?? []);
          const ours = await readOurs(covers, heights);
          return {
            covers,
            ours,
            reference,
            referenceId,
            residual: Math.sqrt(computeSquaredResidual(ours, reference) / Math.max(reference.length, 1)),
          };
        }),
      );
      const squaredResidual = references.reduce(
        (sum, { ours, reference }) => sum + computeSquaredResidual(ours, reference),
        0,
      );
      const residualCount = references.reduce((sum, { reference }) => sum + reference.length, 0);
      return { heights, references, residual: Math.sqrt(squaredResidual / Math.max(residualCount, 1)) };
    },
    async () => {
      await Promise.all(closes.map((close) => close()));
    },
  );
};
