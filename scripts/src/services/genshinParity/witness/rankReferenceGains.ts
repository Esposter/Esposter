import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { SetLights } from "#src/models/genshinParity/witness/SetLights";

import { sceneSkySchema } from "#src/models/genshinParity/sky/SceneSky";
import { computePixelPoint } from "#src/services/genshinParity/shared/computePixelPoint";
import {
  CHANNELS,
  FULL_FRAME_WIDTH,
  LUMINANCE,
  SKY_LAYER,
  UNNAMED_FAMILY,
} from "#src/services/genshinParity/shared/constants";
import { fetchReferences } from "#src/services/genshinParity/shared/fetchReferences";
import { openWitnessPage } from "#src/services/genshinParity/shared/openWitnessPage";
import { readFlipErrorMap } from "#src/services/genshinParity/shared/readFlipErrorMap";
import { readPageFunction } from "#src/services/genshinParity/shared/readPageFunction";
import { readRawRgb } from "#src/services/genshinParity/shared/readRawRgb";
import { readWitnessFamilies } from "#src/services/genshinParity/shared/readWitnessFamilies";
import { readWitnessGbuffer } from "#src/services/genshinParity/shared/readWitnessGbuffer";
import { setPageWitnessView } from "#src/services/genshinParity/shared/setPageWitnessView";
import { CLOUD_BRIGHTNESS_RATIO } from "#src/services/genshinParity/witness/constants";
import { readLightCeilings } from "#src/services/genshinParity/witness/readLightCeilings";
import { shootWitnessFamilies } from "#src/services/genshinParity/witness/shootWitnessFamilies";
import { BYTE } from "#src/services/shared/constants";
import { toLinear } from "#src/services/shared/toLinear";
import { getOrCreate, withFinalizerAsync } from "@esposter/shared";
import { Matrix4 } from "three";

declare global {
  interface Window {
    setSceneLights: SetLights;
  }
}
// The depths a part's pixels are split by, near, middle and far, where the light, then the haze, decides their colour
const DEPTH_BANDS: [string, number][] = [
  ["near", 20],
  ["middle", 80],
  ["far", Infinity],
];
// The sky's rows split into this many bands from the frame's top down, the zenith apart from the horizon's glow, and
// Each band's pixels into the clouds the reference shows over ours and the rest
const SKY_BAND_COUNT = 3;
// A part's face is lit where its cosine to the light passes this, turned away under its negative, and edge-on between
const FACING_COSINE = 0.3;
// How far either side of a silhouette its sides' own error is read, in the structure's pixels
const SIDE_RADIUS = 4;
// Every term of a reference's error ranked by its ceiling, the most of the frame's FLIP that term drawn exactly would
// Recover: the frame's FLIP is its pixels' mean, so a term's ceiling is its pixels' error summed over the frame's
// Pixels. Each family of parts the witness draws splits into its stand-in, the error ours carries over the game's own
// Exports on that family's pixels, and the shared terms the exports carry too (the light, the haze, the grade), split
// By depth and by how the faces turn to the light, over the parts' interiors; the silhouettes are their own terms, the
// Error either side of one carries anyway, the exports' placement and the camera's pose as the excess over it, and the
// Stand-ins' outlines over theirs; the sky splits by its rows and
// Into the clouds the reference shows over ours and the rest. One page draws the witness's layers and two shots, ours
// And the exports', and the error is mapped once over each, inside the reference's scored region
export const rankReferenceGains = async (
  referenceId: string,
  witness: DerivedAssetComponent,
): Promise<{
  frame: number;
  lightCeilings: Awaited<ReturnType<typeof readLightCeilings>>;
  terms: { ceiling: number; name: string; share: number }[];
}> => {
  await fetchReferences();
  const { checkIsScored, close, height, image, page } = await openWitnessPage(referenceId, witness, FULL_FRAME_WIDTH);
  return withFinalizerAsync(
    async () => {
      const families = await readWitnessFamilies(page);
      await setPageWitnessView(page, { families });
      const { direction } = await page.evaluate(() => window.setSceneLights({}), undefined);
      const { depth, families: layerFamilies, normal, part, width } = await readWitnessGbuffer(page);
      const sky = await readPageFunction(page, "getSceneSky", sceneSkySchema);
      const matrices = {
        matrixWorld: new Matrix4().fromArray(sky.matrixWorld),
        projectionMatrixInverse: new Matrix4().fromArray(sky.projectionMatrixInverse),
      };
      const heights = Float32Array.from({ length: width * height }, (_value, pixel) =>
        part[pixel * 4] ? computePixelPoint(pixel, { height, width }, depth[pixel * 4] ?? 0, matrices).y : 0,
      );
      const size = { height, width };
      const ourShot = await shootWitnessFamilies(page, [], size);
      const exportsShot = await shootWitnessFamilies(page, families, size);
      const [{ errorMap: witnessErrors }, { errorMap: ourErrors }] = await Promise.all([
        readFlipErrorMap(image, exportsShot, width, height),
        readFlipErrorMap(image, ourShot, width, height),
      ]);
      const readLuminances = async (shot: Buffer): Promise<Float32Array> => {
        const data = await readRawRgb(shot, width, height);
        return Float32Array.from({ length: width * height }, (_value, pixel) =>
          LUMINANCE.reduce(
            (sum, weight, channel) => sum + weight * toLinear((data[pixel * CHANNELS.length + channel] ?? 0) / BYTE),
            0,
          ),
        );
      };
      const [referenceLuminances, ourLuminances] = await Promise.all([readLuminances(image), readLuminances(ourShot)]);
      const nameTermMap = new Map<string, { count: number; error: number }>();
      const add = (name: string, error: number): void => {
        const term = getOrCreate(nameTermMap, name, () => ({ count: 0, error: 0 }));
        term.count++;
        term.error += error;
      };
      let scoredCount = 0;
      let frameError = 0;
      // A pixel on a silhouette, the sky's or a part's, where a part or a pose a pixel off reads what stands beside it:
      // Its error is the exports' placement and the camera's pose, whatever the light
      const checkIsSilhouette = (pixel: number): boolean => {
        const [column, row] = [pixel % width, Math.floor(pixel / width)];
        const firstColumn = Math.max(0, column - 1);
        const lastColumn = Math.min(width - 1, column + 1);
        const lastRow = Math.min(height - 1, row + 1);
        for (let neighbourRow = Math.max(0, row - 1); neighbourRow <= lastRow; neighbourRow++)
          for (let neighbourColumn = firstColumn; neighbourColumn <= lastColumn; neighbourColumn++) {
            if (part[(neighbourRow * width + neighbourColumn) * 4] !== part[pixel * 4]) return true;
          }
        return false;
      };
      const silhouettes = Uint8Array.from({ length: width * height }, (_value, pixel) =>
        checkIsSilhouette(pixel) ? 1 : 0,
      );
      // The error either side of a silhouette carries anyway, the mean of the exports' error over the scored pixels
      // Off every silhouette within a few pixels: what a part placed exactly would still leave on its outline
      const readSideError = (pixel: number): number => {
        const [column, row] = [pixel % width, Math.floor(pixel / width)];
        let [count, error] = [0, 0];
        const firstColumn = Math.max(0, column - SIDE_RADIUS);
        const lastColumn = Math.min(width - 1, column + SIDE_RADIUS);
        const lastRow = Math.min(height - 1, row + SIDE_RADIUS);
        for (let neighbourRow = Math.max(0, row - SIDE_RADIUS); neighbourRow <= lastRow; neighbourRow++)
          for (let neighbourColumn = firstColumn; neighbourColumn <= lastColumn; neighbourColumn++) {
            const neighbour = neighbourRow * width + neighbourColumn;
            if (silhouettes[neighbour] || !checkIsScored(neighbour, width)) continue;
            count++;
            error += witnessErrors[neighbour] ?? 0;
          }
        return count ? error / count : (witnessErrors[pixel] ?? 0);
      };
      for (let pixel = 0; pixel < width * height; pixel++) {
        if (!checkIsScored(pixel, width)) continue;
        scoredCount++;
        const ourError = ourErrors[pixel] ?? 0;
        frameError += ourError;
        if (silhouettes[pixel]) {
          const [witnessError, sideError] = [witnessErrors[pixel] ?? 0, readSideError(pixel)];
          add("silhouettes: placement and pose", witnessError - sideError);
          add("silhouettes: either side's error", sideError);
          add("silhouettes: stand-ins", ourError - witnessError);
          continue;
        }
        if (part[pixel * 4] === 0) {
          const band = Math.min(Math.floor((Math.floor(pixel / width) / height) * SKY_BAND_COUNT), SKY_BAND_COUNT - 1);
          const isCloud = (referenceLuminances[pixel] ?? 0) > (ourLuminances[pixel] ?? 0) * CLOUD_BRIGHTNESS_RATIO;
          add(
            `${SKY_LAYER}, band ${band + 1} of ${SKY_BAND_COUNT} from the top, ${isCloud ? "the reference's clouds" : "clear"}`,
            ourError,
          );
          continue;
        }
        const family = layerFamilies[part[pixel * 4 + 1] ?? 0] ?? UNNAMED_FAMILY;
        const witnessError = witnessErrors[pixel] ?? 0;
        add(`${family}: stand-in`, ourError - witnessError);
        const [band = "far"] = DEPTH_BANDS.find(([, far]) => (depth[pixel * 4] ?? 0) < far) ?? [];
        const cosine =
          (normal[pixel * 4] ?? 0) * direction[0] +
          (normal[pixel * 4 + 1] ?? 0) * direction[1] +
          (normal[pixel * 4 + 2] ?? 0) * direction[2];
        const facing = cosine > FACING_COSINE ? "lit" : cosine < -FACING_COSINE ? "turned away" : "edge-on";
        add(`${family}: light, haze and grade, ${band}, ${facing}`, witnessError);
      }
      return {
        frame: frameError / Math.max(scoredCount, 1),
        lightCeilings: await readLightCeilings({
          checkIsScored,
          direction,
          exportsShot,
          gbuffer: { depth, height, normal, part, width },
          heights,
          image,
        }),
        terms: Array.from(nameTermMap, ([name, { count, error }]) => ({
          ceiling: error / Math.max(scoredCount, 1),
          name,
          share: count / Math.max(scoredCount, 1),
        })).toSorted((firstTerm, secondTerm) => secondTerm.ceiling - firstTerm.ceiling),
      };
    },
    () => close(),
  );
};
