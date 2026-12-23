import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { ParityPassMeasure } from "#src/models/genshinParity/shared/ParityPassMeasure";
import type { CloudLayer } from "#src/models/genshinParity/sky/CloudLayer";
import type { SetCloudColors } from "#src/models/genshinParity/sky/SetCloudColors";
import type { SetCloudLayer } from "#src/models/genshinParity/sky/SetCloudLayer";

import { CLOUDS_WIDTH, WITNESS_PATH_PREFIX } from "#src/services/genshinParity/shared/constants";
import { fetchReferences } from "#src/services/genshinParity/shared/fetchReferences";
import { openWitnessPage } from "#src/services/genshinParity/shared/openWitnessPage";
import { setPageWitnessView } from "#src/services/genshinParity/shared/setPageWitnessView";
import { boundCloudSetting } from "#src/services/genshinParity/sky/boundCloudSetting";
import { BAND_SETTING_PREFIX, COMPONENT_REGEX } from "#src/services/genshinParity/sky/constants";
import { formatSkyComparison } from "#src/services/genshinParity/sky/formatSkyComparison";
import { readSkyComparison } from "#src/services/genshinParity/sky/readSkyComparison";
import { readSolvedSetting } from "#src/services/genshinParity/sky/readSolvedSetting";
import { toSkyReadings } from "#src/services/genshinParity/sky/toSkyReadings";
import { writeCloudSheet } from "#src/services/genshinParity/sky/writeCloudSheet";
import { minimizeNelderMead } from "#src/services/recreation/solve/minimizeNelderMead";
import { InvalidOperationError, Operation, typedFromEntries, withFinalizerAsync } from "@esposter/shared";
import { Color } from "three";

declare global {
  interface Window {
    setSceneCloudColors: SetCloudColors;
    setSceneCloudLayer: SetCloudLayer;
  }
}
// The game's own textures the cloud layer's program samples, by its slot (Login/Scene/Index.reference.ts, source
// `cloudLayerShader`), served from the extraction with the witness's exports: a reference the layer is drawn over to
// Read what its settings can recover before textures of ours stand in for them, never shipped
const GAME_CLOUD_LAYER_TEXTURES: NonNullable<CloudLayer["textures"]> = {
  curl: `${WITNESS_PATH_PREFIX}Texture2D/Enviro_Clouds_Curl.png`,
  density: `${WITNESS_PATH_PREFIX}Texture2D/Enviro_Clouds_Voronoi.png`,
  normal: `${WITNESS_PATH_PREFIX}Texture2D/Enviro_Clouds_Normal.png`,
  wisps: `${WITNESS_PATH_PREFIX}Texture2D/Enviro_Clouds_Wispis.png`,
};
// A setting named this sets the sky's cloud coverage, and the two after it the colours the clouds are lit and shaded
// In, each as the colour the screen shows, as a sky state holds it
const COVERAGE_SETTING = "coverage";
const COLOR_SETTINGS = ["lit", "shade"] as const;
// Each solved setting's first step, a tenth of the shares most of them are
const SETTING_STEP = 0.1;
// A reference's sky drawn with the scene's cloud layer over the game's own textures, or told to over the ones the
// Scene synthesizes, at the settings given, read against the reference's as the atmosphere pass reads it
// (`readSkyComparison`): each setting a cloud layer's uniform by its name (a number, or a vector's or a colour's
// Components), `coverage` the sky's cloud coverage, `cover.<band>` a cloud band's share, or `lit` and `shade` the
// Clouds' colours. The settings named, each a number or a vector's component as `<name>.<index>`, are solved by the
// Simplex from the values given, each held in the range the game draws it in (`boundCloudSetting`), to the least sum
// Of the readings each over its gate and squared, and the frame at the settings handed back is written beside the
// Reference with both skies' clouds (`writeCloudSheet`)
export const solveReferenceCloudLayer = async (
  referenceId: string,
  component: DerivedAssetComponent,
  settings: Record<string, number | number[]>,
  solvedNames: readonly string[],
  iterationCount: number,
  isOurTextures = false,
): Promise<{ measure: ParityPassMeasure; settings: Record<string, number | number[]> }> => {
  for (const name of solvedNames)
    if (readSolvedSetting(settings, name) === undefined)
      throw new InvalidOperationError(Operation.Read, name, "not a number among the settings given");
  for (const name of COLOR_SETTINGS) {
    const color = settings[name];
    if (
      color !== undefined &&
      (!Array.isArray(color) || color.length !== 3 || color.some((channel) => !Number.isFinite(channel)))
    )
      throw new InvalidOperationError(Operation.Read, name, "not a colour of three numbers");
  }
  await fetchReferences();
  const { checkIsScored, close, height, image, page } = await openWitnessPage(referenceId, component, CLOUDS_WIDTH);
  return withFinalizerAsync(
    async () => {
      const { camera, compareShot, reference, referenceClouds, sky, spread } = await readSkyComparison(
        page,
        referenceId,
        component,
        { checkIsScored, height, image },
      );
      if (!isOurTextures)
        await page.evaluate((textures) => window.setSceneCloudLayer({ textures }), GAME_CLOUD_LAYER_TEXTURES);
      const shoot = async (drawn: Record<string, number | number[]>): Promise<Buffer> => {
        const entries = Object.entries(drawn);
        const covers = Object.fromEntries(
          entries.flatMap(([name, value]) =>
            name.startsWith(BAND_SETTING_PREFIX) && typeof value === "number"
              ? [[name.slice(BAND_SETTING_PREFIX.length), value]]
              : [],
          ),
        );
        const coverage = drawn[COVERAGE_SETTING];
        const layer: CloudLayer = {
          ...(typeof coverage === "number" ? { coverage } : {}),
          settings: Object.fromEntries(
            entries.filter(
              ([name]) =>
                name !== COVERAGE_SETTING &&
                !name.startsWith(BAND_SETTING_PREFIX) &&
                !COLOR_SETTINGS.some((colorName) => colorName === name),
            ),
          ),
        };
        const colors = typedFromEntries<Parameters<SetCloudColors>[0]>(
          COLOR_SETTINGS.flatMap((name) => {
            const color = drawn[name];
            return Array.isArray(color) ? [[name, color] as const] : [];
          }),
        );
        await page.evaluate(
          async ([pageLayer, pageCovers, pageColors]) => {
            await window.setSceneCloudLayer(pageLayer);
            window.setSceneCloudCover(pageCovers);
            window.setSceneCloudColors(pageColors);
          },
          [layer, covers, colors] as const,
        );
        await setPageWitnessView(page, { camera, families: [] });
        return page.screenshot();
      };
      const toSettings = (point: readonly number[]): Record<string, number | number[]> => {
        const drawn = structuredClone(settings);
        for (const [index, name] of solvedNames.entries()) {
          const value = boundCloudSetting(name, point[index] ?? 0);
          const groups = typeof settings[name] === "number" ? undefined : COMPONENT_REGEX.exec(name)?.groups;
          const vector = groups?.name === undefined ? undefined : drawn[groups.name];
          if (Array.isArray(vector)) vector[Number(groups?.index)] = value;
          else drawn[name] = value;
        }
        return drawn;
      };
      const readMeasure = async (drawn: Record<string, number | number[]>) => {
        const shot = await shoot(drawn);
        const { clouds, distance, statistics } = await compareShot(shot);
        return { clouds, readings: toSkyReadings(referenceId, distance, spread), shot, statistics };
      };
      const { point } =
        solvedNames.length === 0
          ? { point: [] }
          : await minimizeNelderMead(
              async (candidate) => {
                const { readings } = await readMeasure(toSettings(candidate));
                return readings.reduce(
                  (sum, { gate, value }) => sum + (value / Math.max(gate, Number.EPSILON)) ** 2,
                  0,
                );
              },
              solvedNames.map((name) => readSolvedSetting(settings, name) ?? 0),
              solvedNames.map(() => SETTING_STEP),
              iterationCount,
            );
      const solved = toSettings(point);
      const { clouds, readings, shot, statistics } = await readMeasure(solved);
      await writeCloudSheet(`${referenceId}.layer`, {
        height,
        ourClouds: clouds,
        ourShot: shot,
        referenceClouds,
        referenceImage: image,
        sky,
      });
      return {
        measure: {
          notes: [
            `${referenceId}: ${sky.reduce((sum, isSky) => sum + isSky, 0)} pixels of sky; ${formatSkyComparison(statistics, reference)}`,
            ...COLOR_SETTINGS.flatMap((name) => {
              const color = solved[name];
              return Array.isArray(color) ? [`${name} #${new Color(...color).getHexString()}`] : [];
            }),
          ],
          readings,
        },
        settings: solved,
      };
    },
    () => close(),
  );
};
