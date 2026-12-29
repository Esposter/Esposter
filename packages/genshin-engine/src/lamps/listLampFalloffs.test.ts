import { createLamp } from "#src/lamps/createLamp.test";
import { listLampFalloffs } from "#src/lamps/listLampFalloffs";
import { describe, expect, test } from "vitest";

const createFalloff = () => [{ at: 0, strength: 1 }];

describe(listLampFalloffs, () => {
  test("lamps that fade alike share one falloff, and a plain lamp takes the first", () => {
    expect.hasAssertions();

    const lamps = [createLamp({ falloff: createFalloff() }), createLamp(), createLamp({ falloff: createFalloff() })];

    expect(listLampFalloffs(lamps)).toStrictEqual({ falloffs: [undefined, createFalloff()], rows: [1, 0, 1] });
  });
});
