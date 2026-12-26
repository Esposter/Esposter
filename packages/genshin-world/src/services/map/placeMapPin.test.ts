import { MapPinKind } from "#src/models/map/MapPinKind";
import { placeMapPin } from "#src/services/map/placeMapPin";
import { MAX_MAP_PIN_COUNT } from "#src/services/save/constants";
import { describe, expect, test } from "vitest";

describe(placeMapPin, () => {
  const pin = { kind: MapPinKind.Star, name: "", x: 0, z: 0 };
  const fullPins = Array.from({ length: MAX_MAP_PIN_COUNT }, (_value, index) => ({ ...pin, x: index }));

  test("a pin placed where one stands takes its place", () => {
    expect.hasAssertions();

    const nextPin = { ...pin, kind: MapPinKind.Quest };

    expect(placeMapPin([pin], nextPin)).toStrictEqual([nextPin]);
  });

  test("a full map takes no more pins, and still changes the ones it holds", () => {
    expect.hasAssertions();

    const nextPin = { ...pin, kind: MapPinKind.Quest };

    expect(placeMapPin(fullPins, { ...pin, z: 1 })).toStrictEqual(fullPins);
    expect(placeMapPin(fullPins, nextPin).at(-1)).toStrictEqual(nextPin);
  });
});
