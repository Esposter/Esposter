import type { LampLayer } from "#src/models/genshinAssets/lamps/LampLayer";
import type { LampLight } from "#src/models/genshinAssets/lamps/LampLight";
import type { Vector } from "#src/models/shared/Vector";
import type { createLampShadowBaker } from "#src/services/genshinAssets/lamps/createLampShadowBaker";
import type { Lamp, LampCone } from "genshin-engine";
import type { Matrix4 } from "three";

import { SerializedClassId } from "#src/models/genshinAssets/lamps/SerializedClassId";
import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { roundRotation } from "#src/services/genshinAssets/fit/roundRotation";
import {
  LAMP_CURVES_SCRIPT_ID,
  LAMP_EDGES_SCRIPT_ID,
  LAMP_LAYER_REGEX,
} from "#src/services/genshinAssets/lamps/constants";
import { foldLampCookie } from "#src/services/genshinAssets/lamps/foldLampCookie";
import { parseGameObject } from "#src/services/genshinAssets/lamps/parseGameObject";
import { parseLampCurves } from "#src/services/genshinAssets/lamps/parseLampCurves";
import { parseLampEdges } from "#src/services/genshinAssets/lamps/parseLampEdges";
import { parseLampLight } from "#src/services/genshinAssets/lamps/parseLampLight";
import { parseTransform } from "#src/services/genshinAssets/lamps/parseTransform";
import { readLayerObjects } from "#src/services/genshinAssets/lamps/readLayerObjects";
import { toLampKeys } from "#src/services/genshinAssets/lamps/toLampKeys";
import { composeWorldMatrices } from "#src/services/genshinAssets/shared/composeWorldMatrices";
import { ROOT_PARENT_ID } from "#src/services/genshinAssets/shared/constants";
import { readMonoBehaviourScriptId } from "#src/services/genshinAssets/shared/readMonoBehaviourScriptId";
import { readSerializedGameObject } from "#src/services/genshinAssets/shared/readSerializedGameObject";
import { toObjectKey } from "#src/services/genshinAssets/shared/toObjectKey";
import { mapVector } from "#src/services/shared/mapVector";
import { toLinear } from "#src/services/shared/toLinear";
import { MathUtils, Matrix3, Vector3 } from "three";

// A lamp whose brightest channel is dimmer than this lights nothing the eye can tell
const LEAST_LIGHT = 0.001;
const WHITE: Vector = [1, 1, 1];
const roundVector = ({ x, y, z }: Vector3, round: (value: number) => number): Vector => [round(x), round(y), round(z)];
const toCone = ({ angle, innerAngle }: LampLight, matrix: Matrix4): LampCone => ({
  // A light looks along its own z, which three's axes turn the other way
  direction: roundVector(new Vector3(0, 0, -1).transformDirection(matrix), roundRotation),
  innerCosine: Math.cos(MathUtils.degToRad(Math.min(innerAngle, angle)) / 2),
  outerCosine: Math.cos(MathUtils.degToRad(angle) / 2),
});
// The lamps of a layer round an origin given in three's axes: each of its lights that is on, wherever it hangs from, as
// The record the engine draws it by, with the shadow baked for each the game gives one. None for a layer drawn at
// Another setting or on a festival's days
export const toLayerLamps = (
  { cookies, falloffs, file, objects }: LampLayer,
  origin: Readonly<Vector3>,
  bakeShadow: ReturnType<typeof createLampShadowBaker>,
): Lamp[] => {
  const idGameObjectMap = new Map(
    readLayerObjects(objects, SerializedClassId.GameObject).map(({ bytes, pathId }) => [
      pathId,
      parseGameObject(bytes),
    ]),
  );
  const transforms = readLayerObjects(objects, SerializedClassId.Transform).map(({ bytes, pathId }) => ({
    ...parseTransform(bytes),
    file,
    parentFile: file,
    transformId: pathId,
  }));
  const root = transforms.find(({ parentId }) => parentId === ROOT_PARENT_ID);
  if (!root || !LAMP_LAYER_REGEX.test(idGameObjectMap.get(root.gameObjectId)?.name ?? "")) return [];
  const idTransformMap = new Map(transforms.map((transform) => [transform.transformId, transform]));
  const gameObjectTransformMap = new Map(transforms.map((transform) => [transform.gameObjectId, transform]));
  const checkIsActive = (transform: (typeof transforms)[number]): boolean => {
    if (!idGameObjectMap.get(transform.gameObjectId)?.isActive) return false;
    const parent = idTransformMap.get(transform.parentId);
    return !parent || checkIsActive(parent);
  };
  const scripts = readLayerObjects(objects, SerializedClassId.MonoBehaviour).map(({ bytes }) => ({
    bytes,
    gameObjectId: readSerializedGameObject(bytes, file).pathId,
    scriptId: readMonoBehaviourScriptId(bytes),
  }));
  const keyMatrixMap = composeWorldMatrices(transforms);
  return readLayerObjects(objects, SerializedClassId.Light).flatMap(({ bytes }): Lamp[] => {
    const light = parseLampLight(bytes);
    const transform = gameObjectTransformMap.get(light.gameObjectId);
    const matrix = transform && keyMatrixMap.get(toObjectKey(file, transform.transformId));
    if (!light.isEnabled || !matrix || !checkIsActive(transform)) return [];
    const readScript = (id: string): Buffer | undefined =>
      scripts.find(({ gameObjectId, scriptId }) => gameObjectId === light.gameObjectId && scriptId === id)?.bytes;
    const position = new Vector3().setFromMatrixPosition(matrix).sub(origin);
    const cookie = cookies[light.cookie.pathId];
    const plainCone = light.isSpot ? toCone(light, matrix) : undefined;
    const { cone: foldedCone, tint } =
      plainCone && cookie ? foldLampCookie(plainCone, cookie) : { cone: plainCone, tint: cookie?.[0] ?? WHITE };
    const cone = foldedCone && {
      ...foldedCone,
      innerCosine: roundRotation(foldedCone.innerCosine),
      outerCosine: roundRotation(foldedCone.outerCosine),
    };
    // A light's colour is saved as it is shown, and its strength multiplies the light that colour is
    const color = mapVector((channel) =>
      roundFitted(toLinear(light.color[channel]) * Math.max(light.intensity, 0) * tint[channel], 4),
    );
    if (Math.max(...color) < LEAST_LIGHT) return [];
    const place = roundVector(position, (value) => roundFitted(value));
    const reach = roundFitted(light.range);
    const curvesScript = readScript(LAMP_CURVES_SCRIPT_ID);
    const { distances, hours } = curvesScript ? parseLampCurves(curvesScript) : {};
    const distanceKeys = distances && toLampKeys(distances);
    const hourKeys = hours && toLampKeys(hours);
    const falloff = falloffs[light.falloff.pathId];
    const edgesScript = readScript(LAMP_EDGES_SCRIPT_ID);
    // A plane is taken out of the light's axes as a normal is, and its offset from the place the light stands
    const normalMatrix = new Matrix3().getNormalMatrix(matrix);
    const edges = (edgesScript ? parseLampEdges(edgesScript) : []).map(([x, y, z, offset]) => {
      const [normalX, normalY, normalZ] = roundVector(new Vector3(x, y, -z).applyMatrix3(normalMatrix), (value) =>
        roundFitted(value, 5),
      );
      const originOffset = new Vector3(normalX, normalY, normalZ).dot(position);
      return { offset: roundFitted(offset - originOffset, 3), x: normalX, y: normalY, z: normalZ };
    });
    return [
      {
        color,
        ...(cone && {
          cone: {
            ...cone,
            ...(light.shadow && {
              shadow: {
                depths: bakeShadow({ cone, near: light.shadow.near, position: place, reach }),
                strength: roundFitted(light.shadow.strength),
              },
            }),
          },
        }),
        ...(distanceKeys && { distances: distanceKeys }),
        ...(edges.length > 0 && { edges }),
        ...(falloff && { falloff }),
        ...(hourKeys && { hours: hourKeys }),
        position: place,
        reach,
        shine: roundFitted(light.shine, 3),
        softness: roundFitted(light.softness, 3),
        wrap: roundFitted(light.wrap, 3),
      },
    ];
  });
};
