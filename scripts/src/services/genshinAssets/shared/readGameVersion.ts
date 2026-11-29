import { GAME_EXECUTABLE_PATH } from "#src/services/genshinParity/shared/constants";
import { matchNotFoundAsync } from "#src/services/shared/matchNotFoundAsync";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const CONFIGURATION_FILE_NAME = "config.ini";

// The installed game's version, as its own config keeps it beside the executable
export const readGameVersion = async (): Promise<string> => {
  const configurationPath = join(dirname(GAME_EXECUTABLE_PATH), CONFIGURATION_FILE_NAME);
  const configurationText = await matchNotFoundAsync(
    () => readFile(configurationPath, "utf8"),
    (text) => text,
    () => {
      throw new InvalidOperationError(
        Operation.Read,
        CONFIGURATION_FILE_NAME,
        "is missing: the install root needs config.ini with game_version=<version>, as the launcher writes it, and a hand-copied install must carry it beside GenshinImpact_Data",
      );
    },
  );
  const version = /^game_version=(?<version>.+)$/mu.exec(configurationText)?.groups?.version;
  if (!version) throw new InvalidOperationError(Operation.Read, CONFIGURATION_FILE_NAME, "has no game_version");
  return version.trim();
};
