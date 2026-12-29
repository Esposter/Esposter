import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { Vector } from "#src/models/shared/Vector";
import type { Loft } from "genshin-engine";

import { createSurfaceDistance } from "#src/services/genshinAssets/fit/createSurfaceDistance";
import { fitMeshLofts } from "#src/services/genshinAssets/fit/fitMeshLofts";
import { toLoftMesh } from "#src/services/genshinAssets/fit/toLoftMesh";
import { takeOne } from "@esposter/shared";
import { BoxGeometry, ExtrudeGeometry, PlaneGeometry, Shape } from "three";
import { describe, expect, test } from "vitest";

const readWhite = (): SurfacePaint => ({ colour: [1, 1, 1], glow: [0, 0, 0] });
// A geometry's corners and triangles, its index followed where it has one
const toMesh = (geometry: BoxGeometry | ExtrudeGeometry | PlaneGeometry): { faces: Vector[]; vertices: Vector[] } => {
  const { array } = geometry.toNonIndexed().getAttribute("position");
  const vertices = Array.from({ length: array.length / 3 }, (_vertex, index): Vector => [
    takeOne(array, index * 3),
    takeOne(array, index * 3 + 1),
    takeOne(array, index * 3 + 2),
  ]);
  return {
    faces: Array.from({ length: vertices.length / 3 }, (_face, face): Vector => [face * 3, face * 3 + 1, face * 3 + 2]),
    vertices,
  };
};

describe(fitMeshLofts, () => {
  test("reads a box as one loft of two rings, drawn whole in its colour", () => {
    expect.hasAssertions();

    const { faces, vertices } = toMesh(new BoxGeometry(4, 10, 6));
    const lofts = fitMeshLofts(vertices, faces, () => ({ colour: [1, 0, 0], glow: [0, 0, 0] }));

    expect(
      lofts.map(({ color, faces: drawnFaces, rings }) => ({ color, drawnFaces, ringCount: rings.length })),
    ).toStrictEqual([{ color: 0xff0000, drawnFaces: undefined, ringCount: 2 }]);
  });

  test("draws a sheet's one side alone, facing as the sheet does", () => {
    expect.hasAssertions();

    const { faces, vertices } = toMesh(new PlaneGeometry(8, 4));
    const { faces: loftFaces } = toLoftMesh(fitMeshLofts(vertices, faces, readWhite));

    expect(loftFaces).toHaveLength(2);
  });

  test("leaves the opening of an arch open", () => {
    expect.hasAssertions();

    const shape = new Shape().moveTo(-10, 0).lineTo(-10, 16).lineTo(10, 16).lineTo(10, 0).lineTo(4, 0);
    shape.lineTo(4, 8).absarc(0, 8, 4, 0, Math.PI, false).lineTo(-4, 0).closePath();
    const { faces, vertices } = toMesh(new ExtrudeGeometry(shape, { bevelEnabled: false, depth: 2 }));
    const getDistance = createSurfaceDistance(toLoftMesh(fitMeshLofts(vertices, faces, readWhite)));

    // The middle of the doorway, three metres up, stands clear of every drawn face by most of its half width
    expect(getDistance([0, 3, 1]).distance).toBeGreaterThan(3);
    // And the wall over it is drawn
    expect(getDistance([0, 14, 2]).distance).toBeLessThan(0.5);
  });

  test("leaves no hole in a rolling sheet, which one loft lies on only here and there", () => {
    expect.hasAssertions();

    const sheet = new PlaneGeometry(40, 40, 16, 16).rotateX(-Math.PI / 2);
    const position = sheet.getAttribute("position");
    for (let index = 0; index < position.count; index++)
      position.setY(index, 4 * Math.sin(position.getX(index) / 4) * Math.cos(position.getZ(index) / 4));
    const { faces, vertices } = toMesh(sheet);
    const getDistance = createSurfaceDistance(toLoftMesh(fitMeshLofts(vertices, faces, readWhite)));
    const bareVertices = vertices.filter((vertex) => getDistance(vertex).distance > 2);

    expect(bareVertices).toStrictEqual([]);
  });

  test("draws what looks up in its own colour, and a face that glows as a loft of its own", () => {
    expect.hasAssertions();

    // The box's first face, along its positive x, glows
    const { faces, vertices } = toMesh(new BoxGeometry(4, 10, 6));
    const lofts = fitMeshLofts(vertices, faces, (face, _weights, up) => ({
      colour: up > 0.5 ? [1, 1, 1] : [1, 0, 0],
      glow: face < 2 ? [2, 1, 0] : [0, 0, 0],
    }));

    expect(lofts.filter(({ glow }) => glow).map(({ color, glow }) => ({ color, glow }))).toStrictEqual([
      { color: 0xff0000, glow: [2, 1, 0] },
    ]);
    expect(lofts.filter(({ glow }) => !glow).map(({ color, upColor }) => ({ color, upColor }))).toStrictEqual([
      { color: 0xff0000, upColor: 0xffffff },
    ]);
  });

  test("holds a crystal's shine on the lofts of its own faces alone", () => {
    expect.hasAssertions();

    const { faces, vertices } = toMesh(new BoxGeometry(4, 10, 6));
    const shine: Loft["shine"] = { color: [0, 1, 2], rimColor: [1, 2, 3], rimPower: 2 };
    const lofts = fitMeshLofts(vertices, faces, (face) => ({
      ...readWhite(),
      ...(face >= faces.length / 2 && { shine }),
    }));
    const shines = lofts.map((loft) => loft.shine);

    expect(new Set(shines)).toStrictEqual(new Set([shine, undefined]));
  });

  test("paints a crystal's arm from its colour at its foot to its colour at its tip", () => {
    expect.hasAssertions();

    // A tall box whose paint runs from black at its foot to red at its head
    const { faces, vertices } = toMesh(new BoxGeometry(2, 20, 2));
    const [loft] = fitMeshLofts(vertices, faces, (face, weights) => {
      const height = takeOne(faces, face).reduce(
        (sum, vertex, corner) => sum + takeOne(vertices, vertex)[1] * takeOne(weights, corner),
        0,
      );
      return { colour: [(height + 10) / 20, 0, 0], glow: [0, 0, 0] };
    });
    const reds = [loft?.color, loft?.headPaint?.color].map((color) => (color ?? 0) >> 16);

    expect(Math.min(...reds)).toBeLessThan(0x40);
    expect(Math.max(...reds)).toBeGreaterThan(0xf0);
  });
});
