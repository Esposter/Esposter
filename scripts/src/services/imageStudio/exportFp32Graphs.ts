import {
  CONVERT_CAP_BYTES,
  FP32_DIRECTORY,
  TEXT_ENCODER_CONFIG_RELATIVE_PATH,
  TEXT_ENCODER_RELATIVE_PATH,
  UNET_RELATIVE_PATH,
  VAE_CONFIG_RELATIVE_PATH,
  VAE_RELATIVE_PATH,
} from "#src/services/imageStudio/constants";
import { runConvertStep } from "#src/services/imageStudio/runConvertStep";
import { runUnfinishedStep } from "#src/services/imageStudio/runUnfinishedStep";
import { join } from "node:path";

// Exports the four graphs in fp32 into one folder. Each PyTorch run is its own process, since the text encoder and the
// Denoiser each take most of a machine's memory at fp32
export const exportFp32Graphs = async (snapshot: string, isFresh: boolean): Promise<void> => {
  await runUnfinishedStep(join(FP32_DIRECTORY, "denoiser.onnx"), isFresh, () =>
    runConvertStep("exportDenoiser.py", [
      "--checkpoint",
      join(snapshot, UNET_RELATIVE_PATH),
      "--out-dir",
      FP32_DIRECTORY,
    ]),
  );
  await runUnfinishedStep(join(FP32_DIRECTORY, "text_encoder.onnx"), isFresh, () =>
    runConvertStep("exportTextEncoder.py", [
      "--checkpoint",
      join(snapshot, TEXT_ENCODER_RELATIVE_PATH),
      "--config",
      join(snapshot, TEXT_ENCODER_CONFIG_RELATIVE_PATH),
      "--out-dir",
      FP32_DIRECTORY,
      "--cap-bytes",
      String(CONVERT_CAP_BYTES),
    ]),
  );
  await runUnfinishedStep(join(FP32_DIRECTORY, "decoder.onnx"), isFresh, () =>
    runConvertStep("exportDecoder.py", [
      "--checkpoint",
      join(snapshot, VAE_RELATIVE_PATH),
      "--config",
      join(snapshot, VAE_CONFIG_RELATIVE_PATH),
      "--out-dir",
      FP32_DIRECTORY,
    ]),
  );
  await runUnfinishedStep(join(FP32_DIRECTORY, "encoder.onnx"), isFresh, () =>
    runConvertStep("exportEncoder.py", [
      "--checkpoint",
      join(snapshot, VAE_RELATIVE_PATH),
      "--config",
      join(snapshot, VAE_CONFIG_RELATIVE_PATH),
      "--out-dir",
      FP32_DIRECTORY,
    ]),
  );
};
