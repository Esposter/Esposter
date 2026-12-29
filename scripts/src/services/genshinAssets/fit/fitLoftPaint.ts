import type { AxisTrend } from "#src/models/genshinAssets/fit/AxisTrend";
import type { LoftPaintSample } from "#src/models/genshinAssets/fit/LoftPaintSample";
import type { Vector } from "#src/models/shared/Vector";
import type { Loft, LoftPaint } from "genshin-engine";

import { NONE } from "#src/services/genshinAssets/fit/constants";
import { fitAxisTrend } from "#src/services/genshinAssets/fit/fitAxisTrend";
import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { LOFT_MIN_TREND } from "#src/services/genshinAssets/shared/constants";
import { mapVector } from "#src/services/shared/mapVector";
import { Color } from "three";

const color = new Color();
const toHex = (channels: Readonly<Vector>): number => color.setRGB(...channels).getHex();
const toLight = (channels: Readonly<Vector>): Vector => mapVector((channel) => roundFitted(channels[channel]));
const readTrend = (
  points: readonly LoftPaintSample[],
  read: (sample: LoftPaintSample) => Readonly<Vector>,
): AxisTrend => fitAxisTrend(points.map((point) => ({ color: read(point), share: point.share })));
// A loft's paint from what is drawn at points of its piece: its sides in their mean colour, the faces that look up in
// The mean of their own, where snow lies, and the mean of the light its piece gives off. Where any of them runs up the
// Loft's axis by more than `LOFT_MIN_TREND`, as a crystal's arm does from its heart to its tip, the loft is painted by
// The line through each, at its foot and at its head
export const fitLoftPaint = (samples: readonly LoftPaintSample[]): Pick<Loft, "headPaint" | keyof LoftPaint> => {
  const sides = samples.filter(({ isUp }) => !isUp);
  const ups = samples.filter(({ isUp }) => isUp);
  const trends = {
    glow: readTrend(samples, ({ glow }) => glow),
    rim: readTrend(samples, ({ shine }) => shine?.rimColor ?? NONE),
    shine: readTrend(samples, ({ shine }) => shine?.color ?? NONE),
    side: readTrend(sides.length > 0 ? sides : ups, ({ colour }) => colour),
    up: readTrend(ups.length > 0 ? ups : sides, ({ colour }) => colour),
  };
  const rimPower = samples.find(({ shine }) => shine)?.shine?.rimPower;
  const toPaint = (part: keyof AxisTrend): LoftPaint => {
    const sideColor = toHex(trends.side[part]);
    const upColor = toHex(trends.up[part]);
    const glow = toLight(trends.glow[part]);
    return {
      color: sideColor,
      ...(upColor !== sideColor && { upColor }),
      ...(glow.some((channel) => channel > 0) && { glow }),
      ...(rimPower && { shine: { color: toLight(trends.shine[part]), rimColor: toLight(trends.rim[part]), rimPower } }),
    };
  };
  const isTrending = Object.values(trends).some(({ foot, head: [red, green, blue] }) =>
    [red, green, blue].some((value, channel) => Math.abs(value - (foot[channel] ?? 0)) > LOFT_MIN_TREND),
  );
  return isTrending ? { ...toPaint("foot"), headPaint: toPaint("head") } : toPaint("mean");
};
