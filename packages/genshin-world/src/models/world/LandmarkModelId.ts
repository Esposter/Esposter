// The model a landmark at one of the scene's points is drawn as, one for each prefab the game stands there: a
// Waypoint's, each nation's statue, the three Statues of the New Moon, a domain's door, and a Kresnik's Torch
export const LandmarkModelId = {
  DomainDoor: "DomainDoor",
  DomainDoorNorthern: "DomainDoorNorthern",
  DomainDoorTemple: "DomainDoorTemple",
  KresnikTorch: "KresnikTorch",
  StatueFontaine: "StatueFontaine",
  StatueInazuma: "StatueInazuma",
  StatueLiyue: "StatueLiyue",
  StatueMondstadt: "StatueMondstadt",
  StatueNatlan: "StatueNatlan",
  StatueNewMoonFirst: "StatueNewMoonFirst",
  StatueNewMoonSecond: "StatueNewMoonSecond",
  StatueNewMoonThird: "StatueNewMoonThird",
  StatueSnezhnaya: "StatueSnezhnaya",
  StatueSumeru: "StatueSumeru",
  StatueSumeruDesert: "StatueSumeruDesert",
  Waypoint: "Waypoint",
  WaypointDesert: "WaypointDesert",
  WaypointUnderwater: "WaypointUnderwater",
} as const;
export type LandmarkModelId = (typeof LandmarkModelId)[keyof typeof LandmarkModelId];
