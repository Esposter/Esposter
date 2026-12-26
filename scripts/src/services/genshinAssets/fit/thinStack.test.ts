import type { StatueSection, StatueStack } from "genshin-engine";

import { thinStack } from "#src/services/genshinAssets/fit/thinStack";
import { describe, expect, test } from "vitest";

const createStack = (sections: StatueSection[]): StatueStack => ({
  position: [0, 0, 0],
  rotation: [0, 0, 0, 1],
  sections,
});

describe(thinStack, () => {
  const angleCount = 32;
  const createSection = (radius: number, color = 0): StatueSection => ({
    centre: [0, 0],
    colors: Array.from({ length: angleCount }, () => color),
    height: 0.05,
    radii: Array.from({ length: angleCount }, () => radius),
  });

  test("a plain shaft is one section of few angles, as tall as it was", () => {
    expect.hasAssertions();

    const { sections } = thinStack(createStack(Array.from({ length: 20 }, () => createSection(0.02))));

    expect(sections).toHaveLength(1);
    expect(sections[0]?.radii).toHaveLength(4);
    expect(sections[0]?.height).toBeCloseTo(1);
  });

  test("a ledge and a band of colour keep the sections that hold them", () => {
    expect.hasAssertions();

    const shaft = Array.from({ length: 10 }, () => createSection(0.1));
    const ledge = thinStack(createStack([...shaft, ...Array.from({ length: 10 }, () => createSection(0.3))]));
    const band = thinStack(createStack([...shaft, ...Array.from({ length: 10 }, () => createSection(0.1, 0xffffff))]));

    expect(ledge.sections.length).toBeGreaterThan(1);
    expect(band.sections.length).toBeGreaterThan(1);
  });
});
