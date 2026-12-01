import type { ElementalSight } from "#src/models/sight/ElementalSight";
import type { GroundPoint } from "genshin-engine";

import { SIGHT_REACH, SIGHT_TRAIL_CAPACITY } from "#src/services/elementalSight/constants";
import { createRibbon } from "#src/services/elementalSight/createRibbon.test";
import { getGroundHeight } from "#src/services/elementalSight/getGroundHeight.test";
import { writeSightTrails } from "#src/services/elementalSight/writeSightTrails";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

const createCourts = (count: number, courtDistance: number): GroundPoint[] =>
  Array.from({ length: count }, (_value, index) => {
    const angle = (index / count) * 2 * Math.PI;
    return { x: courtDistance * Math.cos(angle), z: courtDistance * Math.sin(angle) };
  });

describe(writeSightTrails, () => {
  // The trails a frame draws, a single court and the sight's whole capacity, each court half the reach away
  const BENCH_TRAIL_COUNTS = [1, SIGHT_TRAIL_CAPACITY];
  const COURT_DISTANCE = SIGHT_REACH / 2;
  const ORIGIN: GroundPoint = { x: 0, z: 0 };
  const elementalSight: ElementalSight = { isOn: true, origin: ORIGIN, spreadSeconds: 0 };

  test.for(BENCH_TRAIL_COUNTS)("%i trails", async (count, { bench }) => {
    const courts = createCourts(count, COURT_DISTANCE);
    let ribbon = createRibbon();
    const beforeEach = () => {
      ribbon = createRibbon();
    };
    await bench("write", { beforeEach }, () => {
      writeSightTrails(ribbon, elementalSight, ORIGIN, courts, getGroundHeight);
    }).run(BENCHMARK_RUN_OPTIONS);
  });
});
