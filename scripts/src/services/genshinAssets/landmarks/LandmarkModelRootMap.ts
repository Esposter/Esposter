import type { AssetRoot } from "#src/models/genshinAssets/shared/AssetRoot";

import { LandmarkModelId } from "genshin-world/definitions";

// The prefab each landmark model is fitted from: the one the path hash of its gadget's row in the gadget table names
export const LandmarkModelRootMap: Record<LandmarkModelId, AssetRoot> = {
  [LandmarkModelId.DomainDoor]: {
    block: "00/06703886.blk",
    name: "SceneObj_Gear_Property_Build_DungeonEntery_03",
    pathId: "242811906035893307",
  },
  [LandmarkModelId.DomainDoorNorthern]: {
    block: "00/15051749.blk",
    name: "SceneObj_Gear_Property_Build_DungeonEntery_05",
    pathId: "-2219011114007547793",
  },
  [LandmarkModelId.DomainDoorTemple]: {
    block: "00/06703886.blk",
    name: "SceneObj_Area_Common_Property_Ani_Build_DungeonEntery_01",
    pathId: "2388272084426518121",
  },
  [LandmarkModelId.KresnikTorch]: {
    block: "00/05532206.blk",
    name: "SceneObj_Area_Zd_Property_Ani_Prop_Campingstove_01",
    pathId: "7801606614037620746",
  },
  [LandmarkModelId.StatueFontaine]: {
    block: "00/16702276.blk",
    name: "SceneObj_Area_Fd_Property_Ani_Build_FDGoddess_01",
    pathId: "-1757136337979715623",
  },
  [LandmarkModelId.StatueInazuma]: {
    block: "00/16702276.blk",
    name: "SceneObj_Property_Ani_Build_DQGoddess",
    pathId: "7657743237965019763",
  },
  [LandmarkModelId.StatueLiyue]: {
    block: "00/04803507.blk",
    name: "SceneObj_NPC_Goddess_LY",
    pathId: "2255521236202207689",
  },
  [LandmarkModelId.StatueMondstadt]: {
    block: "00/04803507.blk",
    name: "SceneObj_NPC_Goddess",
    pathId: "1660930449232041872",
  },
  [LandmarkModelId.StatueNatlan]: {
    block: "00/16702276.blk",
    name: "SceneObj_Area_Nt_Property_Ani_Build_NTGoddess_01",
    pathId: "8262496532595255932",
  },
  [LandmarkModelId.StatueNewMoonFirst]: {
    block: "00/07675577.blk",
    name: "SceneObj_Area_NodKrai_Property_Ani_Build_NKGoddess_01",
    pathId: "-3744725856564673677",
  },
  [LandmarkModelId.StatueNewMoonSecond]: {
    block: "00/07675577.blk",
    name: "SceneObj_Area_NodKrai_Property_Ani_Build_NKGoddess_02",
    pathId: "6549769883187736895",
  },
  [LandmarkModelId.StatueNewMoonThird]: {
    block: "00/07675577.blk",
    name: "SceneObj_Area_NodKrai_Property_Ani_Build_NKGoddess_03",
    pathId: "5192702137174624484",
  },
  [LandmarkModelId.StatueSnezhnaya]: {
    block: "00/16702276.blk",
    name: "SceneObj_Area_Zd_Property_Ani_Build_ZDGoddess_01",
    pathId: "6035708901692833961",
  },
  [LandmarkModelId.StatueSumeru]: {
    block: "00/16702276.blk",
    name: "SceneObj_Area_Xm_Property_Ani_Build_XuMiGoddess_01",
    pathId: "-875051094230778792",
  },
  [LandmarkModelId.StatueSumeruDesert]: {
    block: "00/16702276.blk",
    name: "SceneObj_Area_Xm_Property_Ani_Build_XuMiDesertGoddess_01",
    pathId: "-6900967467689533931",
  },
  [LandmarkModelId.Waypoint]: {
    block: "00/06703886.blk",
    name: "SceneObj_Gear_Property_Prop_Teleport",
    pathId: "-7023935725591549985",
  },
  [LandmarkModelId.WaypointDesert]: {
    block: "00/15051749.blk",
    name: "SceneObj_Gear_Property_Prop_DesertTeleport",
    pathId: "1898240646318377815",
  },
  [LandmarkModelId.WaypointUnderwater]: {
    block: "00/15051749.blk",
    name: "SceneObj_Gear_Property_Prop_Teleport_UW",
    pathId: "6315769764217854987",
  },
};
