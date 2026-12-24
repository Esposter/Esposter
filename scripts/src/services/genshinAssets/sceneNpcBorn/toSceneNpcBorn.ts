import type { DumpedSceneNpcBorn } from "#src/models/genshinAssets/sceneNpcBorn/DumpedSceneNpcBorn";
import type { SceneNpcBorn } from "genshin-world";

// One birth as the dataset holds it: its place and turn kept, and an unset turn or suite list left out or empty rather
// Than written as a value
export const toSceneNpcBorn = ({
  configId,
  groupId,
  id,
  pos,
  rot,
  suiteIdList = [],
}: DumpedSceneNpcBorn): SceneNpcBorn => ({
  configId,
  groupId,
  id,
  position: { x: pos.x, y: pos.y, z: pos.z },
  ...(rot?.y === undefined ? {} : { rotationY: rot.y }),
  suiteIds: suiteIdList,
});
