import { computeChromaSpectrogram } from "#src/services/genshinParity/music/computeChromaSpectrogram";
import { scoreMusicSegment } from "#src/services/genshinParity/music/scoreMusicSegment";
import { LISTEN_BAND_CENTRES, LISTEN_SAMPLE_RATE } from "#src/services/genshinParity/shared/constants";
import { describe, expect, test } from "vitest";

describe(scoreMusicSegment, () => {
  // A chord across every band: A in each octave from the lowest band's to the highest's
  const chord = Float32Array.from({ length: 2 * LISTEN_SAMPLE_RATE }, (_value, index) =>
    LISTEN_BAND_CENTRES.reduce(
      (sum, _centre, octave) => sum + Math.sin((2 * Math.PI * 55 * 2 ** octave * index) / LISTEN_SAMPLE_RATE) / 16,
      0,
    ),
  );

  test("scores a render identical to the game's as agreeing wholly, no band apart", () => {
    expect.hasAssertions();

    const { distance, pitchAgreement } = scoreMusicSegment(
      computeChromaSpectrogram(chord, LISTEN_SAMPLE_RATE),
      computeChromaSpectrogram(chord, LISTEN_SAMPLE_RATE),
    );

    expect(pitchAgreement).toBeCloseTo(1);
    expect(distance).toBeCloseTo(0);
  });

  test("counts audible frames missing from the end of a render as silence", () => {
    expect.hasAssertions();

    const game = computeChromaSpectrogram(chord, LISTEN_SAMPLE_RATE);
    const ours = computeChromaSpectrogram(chord.subarray(0, LISTEN_SAMPLE_RATE), LISTEN_SAMPLE_RATE);
    const { distance, pitchAgreement } = scoreMusicSegment(ours, game);

    expect(pitchAgreement).toBeCloseTo(ours.frameCount / game.frameCount);
    expect(distance).toBeGreaterThan(0);
  });

  test("charges a render half as loud six decibels in every band, signed under 0", () => {
    expect.hasAssertions();

    const louder = chord.map((sample) => sample * 2);
    const { bandBiases, bandDistances, pitchAgreement } = scoreMusicSegment(
      computeChromaSpectrogram(chord, LISTEN_SAMPLE_RATE),
      computeChromaSpectrogram(louder, LISTEN_SAMPLE_RATE),
    );

    expect(pitchAgreement).toBeCloseTo(1);
    expect(bandDistances.map((distance) => Number(distance.toFixed(1)))).toStrictEqual(
      LISTEN_BAND_CENTRES.map(() => 6),
    );
    expect(bandBiases.map((bias) => Number(bias.toFixed(1)))).toStrictEqual(LISTEN_BAND_CENTRES.map(() => -6));
  });
});
