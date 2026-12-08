import { TOKENIZER_FILE_NAME, TOKENIZER_RELATIVE_PATH } from "#src/services/imageStudio/constants";
import { gzipFile } from "#src/services/imageStudio/gzipFile";
import { quantizeConvertBuild } from "#src/services/imageStudio/quantizeConvertBuild";
import { join } from "node:path";

// One build at a width: its quantized graphs, then the tokenizer beside them, gzipped, since the page reads the build
// Complete only with it
export const quantizeConvertBuildWithTokenizer = async (
  snapshot: string,
  buildDirectory: string,
  bits: number,
): Promise<void> => {
  await quantizeConvertBuild(buildDirectory, bits);
  await gzipFile(join(snapshot, TOKENIZER_RELATIVE_PATH), join(buildDirectory, TOKENIZER_FILE_NAME));
};
