import {
  CONVERT_CAP_BYTES,
  DECODER_DIRECTORY,
  DENOISER_DIRECTORY,
  TEXT_ENCODER_DIRECTORY,
} from "#src/services/imageStudio/constants";
import { runConvertStep } from "#src/services/imageStudio/runConvertStep";
import { join } from "node:path";

// The denoiser and the text encoder are quantized to the width, and the decoder, which stays fp32, is sharded beside them
export const quantizeConvertBuild = async (buildDirectory: string, bits: number): Promise<void> => {
  const outputArguments = ["--out-dir", buildDirectory, "--cap-bytes", String(CONVERT_CAP_BYTES)];
  await runConvertStep("quantize.py", [
    "--src",
    join(DENOISER_DIRECTORY, "denoiser.onnx"),
    "--stem",
    "denoiser",
    "--bits",
    String(bits),
    ...outputArguments,
  ]);
  await runConvertStep("quantize.py", [
    "--src",
    join(TEXT_ENCODER_DIRECTORY, "text_encoder.onnx"),
    "--stem",
    "text_encoder",
    "--bits",
    String(bits),
    ...outputArguments,
  ]);
  await runConvertStep("shardOnnxData.py", [
    "--src",
    join(DECODER_DIRECTORY, "decoder.onnx"),
    "--stem",
    "decoder",
    ...outputArguments,
  ]);
};
