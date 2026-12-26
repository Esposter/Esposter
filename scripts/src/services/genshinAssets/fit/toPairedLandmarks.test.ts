import type { InteractiveMapPoint } from "#src/models/genshinAssets/points/InteractiveMapPoint";
import type { SceneTransportPoint } from "#src/models/genshinAssets/world/SceneTransportPoint";
import type { GroundPoint } from "genshin-engine";

import { toPairedLandmarks } from "#src/services/genshinAssets/fit/toPairedLandmarks";
import {
  GROUND_LAYER,
  INTERACTIVE_MAP_STATUE_LABEL_ID,
  INTERACTIVE_MAP_WAYPOINT_LABEL_ID,
} from "#src/services/genshinAssets/points/constants";
import { LandmarkKind, LandmarkModelId, RegionId } from "genshin-world/definitions";
import { describe, expect, test } from "vitest";

const createMapPoint = (overrides: Partial<InteractiveMapPoint>): InteractiveMapPoint => ({
  area_id: 1,
  id: 11,
  label_id: INTERACTIVE_MAP_WAYPOINT_LABEL_ID,
  x_pos: 150,
  y_pos: 300,
  z_level: GROUND_LAYER,
  ...overrides,
});

describe(toPairedLandmarks, () => {
  const ORIGIN = [100, 20, 200] as const;
  const IDENTITY_TRANSFORM = { mirrored: false, offset: { x: 0, z: 0 }, scale: 1, turn: 0 };
  const AREA_OUTLINE: GroundPoint[] = [
    { x: -100, z: -300 },
    { x: 200, z: -300 },
    { x: 200, z: 100 },
    { x: -100, z: 100 },
  ];
  const TRANSPORT_POINT: SceneTransportPoint = {
    gadgetId: 70110002,
    height: 30,
    id: "7",
    position: { x: 150, z: 300 },
    stand: { height: 32, position: { x: 145, z: 300 }, turnDegrees: 0 },
    turnDegrees: 90,
  };
  const landmarksAt = (mapPoints: InteractiveMapPoint[]) =>
    toPairedLandmarks({
      areas: [],
      getFloorOffset: (height) => height - 25,
      kind: LandmarkKind.TeleportWaypoint,
      mapPoints,
      origin: ORIGIN,
      region: RegionId.NodKrai,
      transform: IDENTITY_TRANSFORM,
      transportPoints: [TRANSPORT_POINT],
    });

  test("a waypoint's map point is paired with its transport point, standing at its place and landed at beside it", () => {
    expect.hasAssertions();

    expect(
      toPairedLandmarks({
        areas: [{ id: "a", outline: AREA_OUTLINE }],
        getFloorOffset: (height) => height - 25,
        kind: LandmarkKind.TeleportWaypoint,
        mapPoints: [createMapPoint({})],
        origin: ORIGIN,
        region: RegionId.NodKrai,
        transform: IDENTITY_TRANSFORM,
        transportPoints: [TRANSPORT_POINT],
      }),
    ).toStrictEqual([
      {
        areaId: "a",
        arrival: { heightOffset: 5, position: { x: 50, z: -100 }, rotation: -1.5708 },
        heightOffset: 7,
        id: "nod-krai-waypoint-7",
        kind: LandmarkKind.TeleportWaypoint,
        modelId: LandmarkModelId.Waypoint,
        position: { x: 45, z: -100 },
        rotation: 0,
      },
    ]);
  });

  test("a landmark is of the area it stands in, not the one a jump to it lands in", () => {
    expect.hasAssertions();

    const [landmark] = toPairedLandmarks({
      areas: [
        { id: "landing", outline: AREA_OUTLINE.map(({ x, z }) => ({ x: Math.max(x, 47), z })) },
        { id: "stand", outline: AREA_OUTLINE.map(({ x, z }) => ({ x: Math.min(x, 47), z })) },
      ],
      getFloorOffset: () => 0,
      kind: LandmarkKind.TeleportWaypoint,
      mapPoints: [createMapPoint({})],
      origin: ORIGIN,
      region: RegionId.NodKrai,
      transform: IDENTITY_TRANSFORM,
      transportPoints: [TRANSPORT_POINT],
    });

    expect(landmark?.areaId).toBe("stand");
  });

  test("a Statue of the New Moon is paired from the Statue of The Seven's label", () => {
    expect.hasAssertions();

    expect(
      toPairedLandmarks({
        areas: [{ id: "a", outline: AREA_OUTLINE }],
        getFloorOffset: (height) => height - 25,
        kind: LandmarkKind.StatueOfTheNewMoon,
        mapPoints: [createMapPoint({ label_id: INTERACTIVE_MAP_STATUE_LABEL_ID })],
        origin: ORIGIN,
        region: RegionId.NodKrai,
        transform: IDENTITY_TRANSFORM,
        transportPoints: [TRANSPORT_POINT],
      }),
    ).toStrictEqual([
      {
        areaId: "a",
        arrival: { heightOffset: 5, position: { x: 50, z: -100 }, rotation: -1.5708 },
        heightOffset: 7,
        id: "nod-krai-new-moon-statue-7",
        kind: LandmarkKind.StatueOfTheNewMoon,
        modelId: LandmarkModelId.Waypoint,
        position: { x: 45, z: -100 },
        rotation: 0,
      },
    ]);
  });

  test("a transport point with no paired map waypoint is not a waypoint", () => {
    expect.hasAssertions();

    expect({
      beyondBar: landmarksAt([createMapPoint({ x_pos: 175 })]),
      statueLabel: landmarksAt([createMapPoint({ label_id: INTERACTIVE_MAP_STATUE_LABEL_ID })]),
    }).toStrictEqual({ beyondBar: [], statueLabel: [] });
  });
});
