import { UV_COMMAND } from "#src/services/imageStudio/constants";
import { readLastLine } from "#src/services/imageStudio/readLastLine";
import { runConvertStep } from "#src/services/imageStudio/runConvertStep";
import { jsonDateParse } from "@esposter/shared";
import { spawnSync } from "@esposter/shared-node/child-process";
import { describe, expect, test } from "vitest";

describe("image-studio convert self-test", () => {
  // Measured warm over two runs: the test body took 35 to 46 seconds on the converter's machine.
  // The bound leaves room for a cold uv cache, which downloads the scripts' dependencies before the self-test starts.
  // That download is not measured.
  const SELF_TEST_TIMEOUT_MS = Temporal.Duration.from({ minutes: 10 }).total("milliseconds");
  // The converter's scripts run under uv, so without uv on PATH the self-test is skipped with that reason, not failed.
  const isUvOnPath = spawnSync(UV_COMMAND, ["--version"]).status === 0;

  test.skipIf(!isUvOnPath)(
    "the converter's export, slot, quantize, shard and measure steps pass on tiny models",
    async () => {
      expect.hasAssertions();

      const report = jsonDateParse<{ ok: boolean }>(readLastLine(await runConvertStep("selfTest.py", [])));

      expect(report.ok).toBe(true);
    },
    SELF_TEST_TIMEOUT_MS,
  );
});
