import type { ConvertBuild } from "#src/models/imageStudio/ConvertBuild";

import { selectBuild } from "#src/services/imageStudio/selectBuild";
import { describe, expect, test } from "vitest";

describe(selectBuild, () => {
  const MEASURED_UNDER_THE_BAR: ConvertBuild = {
    bits: 0,
    bytes: 1,
    decoderMaxRelativeDifference: 0,
    denoiserMaxRelativeDifference: 0,
    encoderMaxRelativeDifference: 0,
    encoderRoundTripMaxRelativeDifference: 0,
    textEncoderMaxRelativeDifference: 0,
  };

  test("a build whose decoder measures over the bar is not selected", () => {
    expect.hasAssertions();

    const decoderOverBar = { ...MEASURED_UNDER_THE_BAR, decoderMaxRelativeDifference: 0.1 };

    expect(selectBuild([decoderOverBar])).toBeUndefined();
  });

  test("a build whose encoder's round trip measures over the bar is not selected", () => {
    expect.hasAssertions();

    const roundTripOverBar = { ...MEASURED_UNDER_THE_BAR, encoderRoundTripMaxRelativeDifference: 0.1 };

    expect(selectBuild([roundTripOverBar])).toBeUndefined();
  });
});
