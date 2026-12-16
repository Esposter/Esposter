import type { StereoSoundBandPowers } from "#src/models/genshinAssets/sound/StereoSoundBandPowers";

import { SOUND_HOP_LENGTH, SOUND_POWER_SCALE, SOUND_SAMPLE_RATE } from "#src/services/genshinAssets/shared/constants";
import { transformFrame } from "#src/services/genshinAssets/sound/transformFrame";
import { getSoundEffectBandBins, SOUND_EFFECT_FRAME_LENGTH } from "genshin-engine";

// Two channels' powers in each band of `SOUND_EFFECT_BAND_EDGES` every `hopLength` samples, a Hann window's band of
// Bins over the window's own power so a power is its noise's variance, split as the engine plays them
// (`computeSoundEffectSamples`): the channels' cross power is what they share, no less than none and no more than
// Either channel holds, and each channel's own is the rest of its power. So each channel's power and how alike the two
// Are both survive, which one channel's average of the two keeps neither of
export const computeStereoSoundBandPowers = (
  left: Float32Array,
  right: Float32Array,
  hopLength: number = SOUND_HOP_LENGTH,
): StereoSoundBandPowers => {
  const bandBins = getSoundEffectBandBins(SOUND_SAMPLE_RATE);
  const frameCount = Math.ceil(Math.max(left.length, right.length) / hopLength) + 1;
  const powers: StereoSoundBandPowers = { left: [], right: [], shared: [] };
  for (let frame = 0; frame < frameCount; frame++) {
    const start = frame * hopLength - SOUND_EFFECT_FRAME_LENGTH / 2;
    const [leftReal, leftImaginary] = transformFrame(left, start);
    const [rightReal, rightImaginary] = transformFrame(right, start);
    const leftBands: number[] = [];
    const rightBands: number[] = [];
    const sharedBands: number[] = [];
    for (const [lowBin, highBin] of bandBins) {
      let leftPower = 0;
      let rightPower = 0;
      let crossPower = 0;
      for (let bin = lowBin; bin <= highBin; bin++) {
        const [leftRealSample, leftImaginarySample, rightRealSample, rightImaginarySample] = [
          leftReal[bin] ?? 0,
          leftImaginary[bin] ?? 0,
          rightReal[bin] ?? 0,
          rightImaginary[bin] ?? 0,
        ];
        leftPower += leftRealSample * leftRealSample + leftImaginarySample * leftImaginarySample;
        rightPower += rightRealSample * rightRealSample + rightImaginarySample * rightImaginarySample;
        crossPower += leftRealSample * rightRealSample + leftImaginarySample * rightImaginarySample;
      }
      const shared = Math.min(Math.max(crossPower, 0), leftPower, rightPower);
      leftBands.push((leftPower - shared) * SOUND_POWER_SCALE);
      rightBands.push((rightPower - shared) * SOUND_POWER_SCALE);
      sharedBands.push(shared * SOUND_POWER_SCALE);
    }
    powers.left.push(leftBands);
    powers.right.push(rightBands);
    powers.shared.push(sharedBands);
  }
  return powers;
};
