import { CONVERT_CAP_BYTES, FP32_DIRECTORY } from "#src/services/imageStudio/constants";
import { runConvertStep } from "#src/services/imageStudio/runConvertStep";
import { mkdir, rm } from "node:fs/promises";
import { join } from "node:path";

// The denoiser and the text encoder are quantized to the width. The decoder and the encoder, which stay fp32, are
// sharded beside them
export const quantizeConvertBuild = async (buildDirectory: string, bits: number): Promise<void> => {
  // A build folder holds one run's files, so the shards an earlier run left are cleared rather than counted into
  // This build
  await rm(buildDirectory, { force: true, recursive: true });
  await mkdir(buildDirectory, { recursive: true });
  const outputArguments = ["--out-dir", buildDirectory, "--cap-bytes", String(CONVERT_CAP_BYTES)];
  await runConvertStep("quantize.py", [
    "--src",
    join(FP32_DIRECTORY, "denoiser.onnx"),
    "--stem",
    "denoiser",
    "--bits",
    String(bits),
    ...outputArguments,
  ]);
  await runConvertStep("quantize.py", [
    "--src",
    join(FP32_DIRECTORY, "text_encoder.onnx"),
    "--stem",
    "text_encoder",
    "--bits",
    String(bits),
    ...outputArguments,
  ]);
  await runConvertStep("shardOnnxData.py", [
    "--src",
    join(FP32_DIRECTORY, "decoder.onnx"),
    "--stem",
    "decoder",
    ...outputArguments,
  ]);
  await runConvertStep("shardOnnxData.py", [
    "--src",
    join(FP32_DIRECTORY, "encoder.onnx"),
    "--stem",
    "encoder",
    ...outputArguments,
  ]);
};
