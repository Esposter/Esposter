import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { FogSample } from "#src/models/genshinParity/sky/FogSample";
import type { Vector } from "#src/models/shared/Vector";

import { sceneSkySchema } from "#src/models/genshinParity/sky/SceneSky";
import { sceneFogSchema } from "#src/models/genshinParity/witness/SceneFog";
import { getToneSlope } from "#src/services/genshinParity/display/getToneSlope";
import { readUnbloomedRgb } from "#src/services/genshinParity/display/readUnbloomedRgb";
import { computePixelPoint } from "#src/services/genshinParity/shared/computePixelPoint";
import { fetchReferences } from "#src/services/genshinParity/shared/fetchReferences";
import { readPageFunction } from "#src/services/genshinParity/shared/readPageFunction";
import { readRawRgb } from "#src/services/genshinParity/shared/readRawRgb";
import { readWitnessTargets } from "#src/services/genshinParity/shared/readWitnessTargets";
import { setPageWitnessView } from "#src/services/genshinParity/shared/setPageWitnessView";
import { withReferencePage } from "#src/services/genshinParity/shared/withReferencePage";
import { checkIsPartInterior } from "#src/services/genshinParity/sky/checkIsPartInterior";
import { computeFogOpacity } from "#src/services/genshinParity/sky/computeFogOpacity";
import { FOG_DEPTH_BANDS } from "#src/services/genshinParity/sky/constants";
import { getPixelSceneColor } from "#src/services/genshinParity/sky/getPixelSceneColor";
import { solveFogColors } from "#src/services/genshinParity/sky/solveFogColors";
import { toDisplayHex } from "#src/services/genshinParity/sky/toDisplayHex";
import { computeUpperMedian } from "#src/services/recreation/statistics/computeUpperMedian";
import { mapVector } from "#src/services/shared/mapVector";
import { getOrCreate } from "@esposter/shared";
import { WitnessTarget } from "genshin-world/sceneExport";
import { Matrix4, Vector3 } from "three";

// The densities the refinement brackets, and how many golden-section steps narrow it, each a fixed share of the last
const DENSITY_RANGE: [number, number] = [0.0001, 3];
const GOLDEN_STEPS = 40;
const GOLDEN_SHARE = (Math.sqrt(5) - 1) / 2;
// The pixels are binned by their depth band (`DEPTH_BANDS`), and by how far they look toward the sun, in shares of its
// Scatter weight, each bin read by its medians, so a frame whose texels do not line up with ours prices the fog's mix
// By distance and angle rather than rewarding a fog that washes every texel to the mean
const SCATTER_BIN_COUNT = 4;
const MIN_BIN_COUNT = 100;
// A reference's haze solved over the parts the witness draws: each part's interior pixel past the fog's start, its
// Reference colour and ours drawn without the fog or the bloom both taken back through the tone mapping into the
// Scene's own colour (`toSceneColor`), so the fog's mix is linear in them. For a density, each pixel's opacity follows
// From its depth, its height and the eye's (`computeFogOpacity`), and the fog's own and sunward colours are then a
// Linear solve over the pixels binned by depth and by angle to the sun, each bin's medians weighted by its pixels
// (`solveFogColors`); the density is refined from the bracket by golden section on that solve's residual. The sunward
// Weight is read toward the fog's own direction, solved at its current density and at the refined one, and toward the
// Sky's sun at the refined one, so the two directions are told apart by their residuals
export const solveReferenceFog = async (
  referenceId: string,
  witness: DerivedAssetComponent,
): Promise<{
  count: number;
  solutions: { color: string; density: number; direction: string; residual: number; scatterColor: string }[];
}> => {
  await fetchReferences();
  return withReferencePage(
    referenceId,
    witness,
    async ({ checkIsScored, height, image, page }) => {
      await setPageWitnessView(page, {});
      const {
        targets: { depth = new Float32Array(), part = new Float32Array() },
        width,
      } = await readWitnessTargets(page, [WitnessTarget.Depth, WitnessTarget.Part]);
      const sky = await readPageFunction(page, "getSceneSky", sceneSkySchema);
      const fog = await readPageFunction(page, "getSceneFog", sceneFogSchema);
      await setPageWitnessView(page, { isAlone: true });
      const litShot = await readRawRgb(await page.screenshot(), width, height);
      const { reference: referenceShot } = await readUnbloomedRgb(page, image, { checkIsScored, height, width });
      const matrixWorld = new Matrix4().fromArray(sky.matrixWorld);
      const projectionMatrixInverse = new Matrix4().fromArray(sky.projectionMatrixInverse);
      const eye = new Vector3().setFromMatrixPosition(matrixWorld).toArray();
      const points: FogSample[] = [];
      for (let pixel = 0; pixel < width * height; pixel++) {
        const pixelDepth = depth[pixel * 4] ?? 0;
        if (
          pixelDepth <= fog.startDistance ||
          !checkIsPartInterior(part, width, height, pixel) ||
          !checkIsScored(pixel, width)
        )
          continue;
        const point = computePixelPoint(pixel, { height, width }, pixelDepth, {
          matrixWorld,
          projectionMatrixInverse,
        }).toArray();
        points.push({
          lit: getPixelSceneColor(litShot, pixel),
          point,
          reference: getPixelSceneColor(referenceShot, pixel),
        });
      }
      // Each direction's bins: their pixels, the medians of their lit and reference colours and their mean scatter
      const computeBins = (direction: Vector) => {
        const binMap = new Map<number, { points: FogSample[]; scatters: number[] }>();
        for (const entry of points) {
          const ray = new Vector3(...entry.point).sub(new Vector3(...eye));
          const band = FOG_DEPTH_BANDS.findIndex((far) => ray.length() < far);
          const scatter = Math.min(
            Math.max(ray.normalize().dot(new Vector3(...direction)), 0) ** fog.scatterPower * fog.scatterStrength,
            1,
          );
          const key =
            band * SCATTER_BIN_COUNT + Math.min(Math.floor(scatter * SCATTER_BIN_COUNT), SCATTER_BIN_COUNT - 1);
          const bin = getOrCreate(binMap, key, () => ({ points: [], scatters: [] }));
          bin.points.push(entry);
          bin.scatters.push(scatter);
        }
        return [...binMap.values()].flatMap(({ points: binPoints, scatters }) =>
          binPoints.length < MIN_BIN_COUNT
            ? []
            : [
                {
                  lit: mapVector((channel) => computeUpperMedian(binPoints.map(({ lit }) => lit[channel]))),
                  points: binPoints.map(({ point }) => point),
                  reference: mapVector((channel) =>
                    computeUpperMedian(binPoints.map(({ reference: color }) => color[channel])),
                  ),
                  scatter: scatters.reduce((sum, value) => sum + value, 0) / scatters.length,
                },
              ],
        );
      };
      const solve = (density: number, bins: ReturnType<typeof computeBins>): ReturnType<typeof solveFogColors> =>
        solveFogColors(
          bins.map(({ lit, points: binPoints, reference, scatter }) => ({
            lit,
            opacity:
              binPoints.reduce((sum, point) => sum + computeFogOpacity(eye, point, { ...fog, density }), 0) /
              binPoints.length,
            reference,
            scatter,
            slope: getToneSlope(reference),
            weight: binPoints.length,
          })),
        );
      const refine = (
        bins: ReturnType<typeof computeBins>,
      ): { density: number } & ReturnType<typeof solveFogColors> => {
        let [low, high] = [Math.log(DENSITY_RANGE[0]), Math.log(DENSITY_RANGE[1])];
        for (let step = 0; step < GOLDEN_STEPS; step++) {
          const first = high - GOLDEN_SHARE * (high - low);
          const second = low + GOLDEN_SHARE * (high - low);
          if (solve(Math.exp(first), bins).residual < solve(Math.exp(second), bins).residual) high = second;
          else low = first;
        }
        const density = Math.exp((low + high) / 2);
        return { density, ...solve(density, bins) };
      };
      const directions: [string, Vector, number?][] = [
        ["the fog's own, at its density", fog.scatterDirection, fog.density],
        ["the fog's own", fog.scatterDirection],
        ["the sky's sun", sky.sunDirection],
      ];
      return {
        count: points.length,
        solutions: directions.map(([name, direction, fixedDensity]) => {
          const bins = computeBins(direction);
          const solved =
            fixedDensity === undefined ? refine(bins) : { density: fixedDensity, ...solve(fixedDensity, bins) };
          return {
            color: toDisplayHex(solved.color),
            density: solved.density,
            direction: name,
            residual: solved.residual,
            scatterColor: toDisplayHex(solved.scatterColor),
          };
        }),
      };
    },
    undefined,
    undefined,
    { isBloomed: false },
  );
};
