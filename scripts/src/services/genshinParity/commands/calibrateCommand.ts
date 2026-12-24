import type { SubCommandsDef } from "citty";
import type { StoneLight } from "genshin-engine";

import { publishGameDataRecord } from "#src/services/gameData/publishGameDataRecord";
import { readGameDataLock } from "#src/services/gameData/readGameDataLock";
import { readPublishedGameData } from "#src/services/gameData/readPublishedGameData";
import { formatColor } from "#src/services/genshinParity/commands/formatColor";
import { roundColor } from "#src/services/genshinParity/commands/roundColor";
import { witnessArg } from "#src/services/genshinParity/commands/witnessArg";
import { ParityReferenceMap } from "#src/services/genshinParity/shared/ParityReferenceMap";
import { STONE_LIGHT_KEY } from "#src/services/genshinParity/witness/constants";
import { solveReferenceHaze } from "#src/services/genshinParity/witness/solveReferenceHaze";
import { solveReferenceStoneLight } from "#src/services/genshinParity/witness/solveReferenceStoneLight";
import { parseNames } from "#src/services/shared/parseNames";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { defineCommand } from "citty";

export const calibrateCommand: SubCommandsDef[string] = defineCommand({
  args: {
    darkening: {
      description:
        "The rate a metre up the light darkens at with height, held through the solve; the light published for the reference's hour keeps its own when none is given",
      type: "string",
    },
    reference: {
      description: "References' ids in ParityReferenceMap at one hour, separated by commas, solved as one",
      required: true,
      type: "positional",
    },
    haze: {
      default: false,
      description:
        "Refine the haze's density, height falloff and most opacity over every reference given, on what it leaves of the stone as the display shows it under a light free in each part's bin, and print them beside the residuals under the scene's own haze and none",
      type: "boolean",
    },
    self: {
      default: false,
      description:
        "Solve against the exports as the scene draws them under its own light rather than the reference, which should hand that light back if the solve models the renderer",
      type: "boolean",
    },
    witness: witnessArg,
    write: {
      default: false,
      description: `Publish the solved light into the world's ${STONE_LIGHT_KEY} record under the reference's time of day`,
      type: "boolean",
    },
  },
  meta: {
    description:
      "Solve a reference's stone light as the game's deferred pass casts it, its toon ramp, its sky's harmonics and its light fading with height, with the haze's colours over the stone at the scene's haze's opacity, by non-negative least squares over lights that never go below none, over the witness's G-buffer, printing the residual against the bins' spread",
    name: "calibrate",
  },
  run: async ({ args }) => {
    // The haze lives in the scene's sky state, not the world's data, so a light published beside it would be drawn
    // Under A haze it was not solved under: the haze is set first, and the light published under the scene's own
    if (args.haze && args.write)
      throw new InvalidOperationError(Operation.Update, STONE_LIGHT_KEY, "--haze solves a haze --write cannot set");
    const referenceIds = parseNames(args.reference, "reference");
    if (args.haze) {
      const { haze, noneResidual, residual, sceneResidual } = await solveReferenceHaze(referenceIds, args.witness);
      console.log(
        `haze density ${haze.density.toPrecision(4)}, height falloff ${haze.heightFalloff.toFixed(4)}, most opacity ${haze.maxOpacity.toFixed(4)}: residual ${residual.toFixed(4)}, against ${sceneResidual.toFixed(4)} under the scene's own and ${noneResidual.toFixed(4)} under none`,
      );
      return;
    }
    // A reference opened by its fixture's variant names no hour of its own, so the hour is the one the others name
    const [timeOfDay, ...otherTimesOfDay] = new Set(
      referenceIds.flatMap((referenceId) => ParityReferenceMap[referenceId]?.props?.timeOfDay ?? []),
    );
    if (otherTimesOfDay.length > 0)
      throw new InvalidOperationError(Operation.Read, STONE_LIGHT_KEY, `${args.reference} are not of one hour`);
    const lights =
      (await readGameDataLock()).objects[STONE_LIGHT_KEY] === undefined
        ? {}
        : await readPublishedGameData<Record<string, StoneLight>>(STONE_LIGHT_KEY);
    const heightDarkening =
      args.darkening === undefined
        ? ((typeof timeOfDay === "string" ? lights[timeOfDay]?.heightDarkening : undefined) ?? 0)
        : Number(args.darkening);
    // A negative rate is light growing with height, which no darkening draws
    if (!Number.isFinite(heightDarkening) || heightDarkening < 0)
      throw new InvalidOperationError(
        Operation.Read,
        "darkening",
        `${args.darkening ?? heightDarkening} is not a rate of none or more`,
      );
    const { count, deviation, light, residual } = await solveReferenceStoneLight(
      referenceIds,
      args.witness,
      args.self,
      heightDarkening,
    );
    console.log(`${count} pixels, residual ${residual.toFixed(4)} against the bins' spread ${deviation.toFixed(4)}`);
    console.log("ramp, dark end to lit end:");
    for (const knot of light.ramp) console.log(`  ${formatColor(knot)}`);
    console.log("harmonics:");
    for (const term of light.harmonics) console.log(`  ${formatColor(term)}`);
    console.log(`fading with height: ${formatColor(light.heightFade)}, darkening ${light.heightDarkening} a metre up`);
    console.log(
      `haze over the stone: ${formatColor(light.hazeColor)}, toward the sun ${formatColor(light.hazeScatterColor)}`,
    );
    if (!args.self && !args.write) return;
    if (typeof timeOfDay !== "string")
      throw new InvalidOperationError(Operation.Read, STONE_LIGHT_KEY, `${args.reference} sets no time of day`);
    if (args.self) {
      const published = lights[timeOfDay];
      if (!published)
        throw new InvalidOperationError(Operation.Read, STONE_LIGHT_KEY, `no light published for ${timeOfDay}`);
      // Every colour channel of the published light beside the one solved for it, knot by knot and term by term
      const pairs = [
        { set: published.ramp, solved: light.ramp },
        { set: published.harmonics, solved: light.harmonics },
        { set: [published.heightFade], solved: [light.heightFade] },
        { set: [published.hazeColor, published.hazeScatterColor], solved: [light.hazeColor, light.hazeScatterColor] },
      ].flatMap(({ set, solved }) =>
        set.flatMap((colors, index) =>
          colors.map((value, channel) => ({ solved: solved[index]?.[channel] ?? 0, value })),
        ),
      );
      const pairCount = Math.max(pairs.length, 1);
      const scale = Math.sqrt(pairs.reduce((sum, { value }) => sum + value ** 2, 0) / pairCount);
      const error = Math.sqrt(pairs.reduce((sum, { solved, value }) => sum + (solved - value) ** 2, 0) / pairCount);
      console.log(`against the light published for ${timeOfDay}: ${error.toFixed(4)} off over its ${scale.toFixed(4)}`);
      return;
    }
    lights[timeOfDay] = {
      harmonics: light.harmonics.map((color) => roundColor(color)),
      hazeColor: roundColor(light.hazeColor),
      hazeScatterColor: roundColor(light.hazeScatterColor),
      heightDarkening: light.heightDarkening,
      heightFade: roundColor(light.heightFade),
      ramp: light.ramp.map((color) => roundColor(color)),
    };
    console.log(await publishGameDataRecord(STONE_LIGHT_KEY, lights));
  },
});
