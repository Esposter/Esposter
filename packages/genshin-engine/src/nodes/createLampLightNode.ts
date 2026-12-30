import type { LampUniforms } from "#src/models/lamps/LampUniforms";
import type { Node } from "three/webgpu";

import {
  LAMP_CELL_SIZE,
  LAMP_CELL_TEXTURE_WIDTH,
  LAMP_FALLOFF_WIDTH,
  LAMP_GLINT_LIMIT,
  LAMP_GLINT_ROUGHNESS,
  LAMP_GLINT_SHARE,
  LAMP_ROW_STEP,
  LAMP_TEXEL_COUNT,
  LAMPS_PER_ROW,
} from "#src/lamps/constants";
import { LampTexel } from "#src/models/lamps/LampTexel";
import { createLampShadowNode } from "#src/nodes/createLampShadowNode";
import {
  all,
  cameraPosition,
  diffuseColor,
  float,
  Fn,
  If,
  int,
  ivec2,
  Loop,
  normalWorld,
  positionWorld,
  smoothstep,
  textureLoad,
  textureSize,
  vec2,
  vec3,
} from "three/tsl";

// The light the lamps throw off a surface where it stands, as the game's deferred pass sums it: each lamp's own falls
// By its falloff over its reach, runs straight from whole to none across its cone's fade and eases to none at each of
// Its edges, and lights a face by how far it is turned to the lamp, wrapped round it as far as the lamp wraps. The
// Surface's own colour takes the share its softness leaves, and the lamp glints off it besides. Only the lamps its cube
// Lists are read, and none past the cubes. A lamp with a shadow lights nothing past what stands in its way. What of its
// Light passes through a leaf is not drawn
export const createLampLightNode = ({
  cellCounts,
  cellOrigin,
  cells,
  falloffs,
  lamps,
  origin,
  shadows,
}: LampUniforms): Node<"vec3"> => {
  const readCells = (index: Node<"int">): Node<"int"> =>
    int(textureLoad(cells, ivec2(index.mod(LAMP_CELL_TEXTURE_WIDTH), index.div(LAMP_CELL_TEXTURE_WIDTH))).x);
  return Fn(() => {
    const light = vec3(0).toVar();
    const place = positionWorld.add(origin).toVar();
    const cell = place.sub(cellOrigin).div(LAMP_CELL_SIZE).floor().toVar();
    If(all(cell.greaterThanEqual(vec3(0))).and(all(cell.lessThan(cellCounts))), () => {
      const eyeSide = cameraPosition.sub(positionWorld).normalize().toVar();
      const cellIndex = int(cell.z.mul(cellCounts.y).add(cell.y).mul(cellCounts.x).add(cell.x)).toVar();
      Loop({ condition: "<", end: readCells(cellIndex.add(1)), start: readCells(cellIndex), type: "int" }, ({ i }) => {
        const lamp = readCells(i).toVar();
        const column = lamp.mod(LAMPS_PER_ROW).mul(LAMP_TEXEL_COUNT).toVar();
        const row = lamp.div(LAMPS_PER_ROW).toVar();
        const lampPlace = textureLoad(lamps, ivec2(column.add(LampTexel.Place), row)).toVar();
        const lampLight = textureLoad(lamps, ivec2(column.add(LampTexel.Light), row)).toVar();
        const lampDirection = textureLoad(lamps, ivec2(column.add(LampTexel.Direction), row)).toVar();
        const lampShape = textureLoad(lamps, ivec2(column.add(LampTexel.Shape), row)).toVar();
        const toLamp = lampPlace.xyz.sub(place).toVar();
        const squaredDistance = toLamp.dot(toLamp).toVar();
        const lampSide = toLamp.mul(squaredDistance.inverseSqrt()).toVar();
        const share = squaredDistance.mul(lampPlace.w);
        const edgeCount = int(lampShape.y).mod(LAMP_ROW_STEP).toVar();
        const falloffRow = int(lampShape.y).div(LAMP_ROW_STEP);
        const falloffPlace = vec2(
          share
            .mul(LAMP_FALLOFF_WIDTH - 1)
            .add(0.5)
            .div(LAMP_FALLOFF_WIDTH),
          float(falloffRow)
            .add(0.5)
            .div(float(textureSize(falloffs, int(0)).y)),
        );
        const falloff = share.lessThan(1).select(falloffs.sample(falloffPlace).level(float(0)).x, float(0));
        const coneShare = lampSide.negate().dot(lampDirection.xyz).mul(lampLight.w).add(lampDirection.w).saturate();
        const strength = falloff.mul(coneShare).toVar();
        Loop({ condition: "<", end: edgeCount, start: int(0), type: "int" }, ({ i: edge }) => {
          const plane = textureLoad(lamps, ivec2(column.add(LampTexel.Edges).add(edge), row)).toVar();
          strength.mulAssign(smoothstep(0, 1, plane.xyz.dot(place).add(plane.w)));
        });
        const shadow = textureLoad(lamps, ivec2(column.add(LampTexel.Shadow), row)).toVar();
        If(shadow.w.greaterThanEqual(0).and(strength.greaterThan(0)), () => {
          strength.mulAssign(
            createLampShadowNode({
              direction: lampDirection.xyz,
              fromLamp: toLamp.negate(),
              shadow,
              shadows,
              squaredReachShare: lampPlace.w,
            }),
          );
        });
        const halfway = lampSide.add(eyeSide).normalize();
        const spread = normalWorld
          .dot(halfway)
          .saturate()
          .pow2()
          .mul(LAMP_GLINT_ROUGHNESS - 1)
          .add(1);
        const glint = float(LAMP_GLINT_ROUGHNESS / Math.PI)
          .div(spread.pow2())
          .min(LAMP_GLINT_LIMIT);
        const facing = normalWorld.dot(lampSide).toVar();
        const wrap = lampShape.w;
        const diffuse = facing.add(wrap).div(wrap.add(1).pow2()).saturate().mul(strength).mul(lampShape.x);
        // However strongly it glints, a lamp's glint takes no more than the whole of its light
        const glintShare = facing.mul(strength).mul(lampShape.z).saturate().mul(LAMP_GLINT_SHARE);
        light.addAssign(lampLight.xyz.mul(diffuseColor.rgb.mul(diffuse).add(glint.mul(glintShare))));
      });
    });
    return light;
  })();
};
