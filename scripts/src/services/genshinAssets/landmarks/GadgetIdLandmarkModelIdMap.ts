import { LandmarkModelId } from "genshin-world/definitions";

// The model of each gadget the open world's scene points stand: its row in the gadget table names the prefab the model
// Is fitted from (`LandmarkModelRootMap`), and several gadgets may stand one prefab
export const GadgetIdLandmarkModelIdMap: ReadonlyMap<unknown, LandmarkModelId> = new Map<unknown, LandmarkModelId>([
  [70110001, LandmarkModelId.StatueMondstadt],
  [70110002, LandmarkModelId.Waypoint],
  [70110004, LandmarkModelId.StatueLiyue],
  [70110006, LandmarkModelId.StatueInazuma],
  [70110007, LandmarkModelId.StatueSumeru],
  [70110009, LandmarkModelId.StatueFontaine],
  [70110010, LandmarkModelId.WaypointUnderwater],
  [70120001, LandmarkModelId.DomainDoor],
  [70120002, LandmarkModelId.DomainDoorTemple],
  [70120011, LandmarkModelId.DomainDoorTemple],
  [70120012, LandmarkModelId.DomainDoor],
  [70120015, LandmarkModelId.StatueNatlan],
  [70120016, LandmarkModelId.DomainDoorNorthern],
  [70130009, LandmarkModelId.StatueNewMoonThird],
  [70130010, LandmarkModelId.StatueNewMoonSecond],
  [70130011, LandmarkModelId.StatueNewMoonFirst],
  [70330338, LandmarkModelId.DomainDoor],
  [70330339, LandmarkModelId.DomainDoorTemple],
  [70330447, LandmarkModelId.StatueSumeruDesert],
  [70330448, LandmarkModelId.WaypointDesert],
  [73176017, LandmarkModelId.StatueSnezhnaya],
]);
