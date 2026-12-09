import type { UserConfig } from "tsdown";

import { LATENT_CHANNELS, LATENT_DOWNSCALE } from "#src/constants";
import { getLinearQuadraticSigmas } from "#src/sampler/getLinearQuadraticSigmas";
import { SessionTensor } from "#src/services/SessionTensor";
import { getTsdownConfiguration } from "@esposter/configuration";
import { generateBarrels } from "@esposter/configuration/generate-barrels";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { mergeConfig } from "tsdown";

// The steps the converter measures the schedule at. It takes its timesteps from the sigmas the contract carries rather
// Than computing them, so the schedule has one copy, this package's function
const MEASURE_SCHEDULE_STEPS = 20;
// The values the converter reads beside the TypeScript constants, written by each build into the committed file the
// Converter's constants read, so the two sides read the same numbers and tensor names
const writeContract = (packageDirectory: string): void => {
  const directory = join(packageDirectory, "src", "generated", "contract");
  mkdirSync(directory, { recursive: true });
  const contract = {
    latentChannels: LATENT_CHANNELS,
    latentDownscale: LATENT_DOWNSCALE,
    linearQuadraticSigmas: getLinearQuadraticSigmas(MEASURE_SCHEDULE_STEPS),
    tensorNames: SessionTensor,
  };
  writeFileSync(join(directory, "contract.json"), `${JSON.stringify(contract, null, 2)}\n`);
};

const tsdownConfiguration: UserConfig = mergeConfig(getTsdownConfiguration(), {
  hooks: {
    // The hook replaces the base's, so it writes the contract first and then the barrels the base would have written
    "build:prepare": ({ options: { cwd } }) => {
      writeContract(cwd);
      generateBarrels(cwd);
    },
  },
});

export default tsdownConfiguration;
