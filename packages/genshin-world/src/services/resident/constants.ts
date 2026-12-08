import type { ResidentShape } from "#src/models/world/ResidentShape";

import { ResidentBodyType } from "#src/models/world/ResidentBodyType";

// The day's hours a resident keeps their day spot in, from six in the morning to seven at night, as the wiki's resident
// Pages give them. Before the first and from the second on, the night spot holds
export const DAY_START_MINUTES = 6 * 60;
export const DAY_END_MINUTES = 19 * 60;
// Each body type's stand-in, in metres. The Girl's is read off her rig: its head's top stands 1.57 above her feet, and
// Her shoulder joints sit 0.10 either side of her centre. The other four avatar bodies have no rig on this machine, so
// They stand as the capsule until theirs is read. Each NPC body is a fixed provisional estimate
export const RESIDENT_BODY_SHAPES: Partial<Record<ResidentBodyType, ResidentShape>> = {
  [ResidentBodyType.AvatarGirl]: { height: 1.57, radius: 0.1 },
  [ResidentBodyType.NpcBoy]: { height: 1.4, radius: 0.12 },
  [ResidentBodyType.NpcChild]: { height: 1, radius: 0.1 },
  [ResidentBodyType.NpcElder]: { height: 1.5, radius: 0.12 },
  [ResidentBodyType.NpcFemale]: { height: 1.6, radius: 0.12 },
  [ResidentBodyType.NpcGirl]: { height: 1.4, radius: 0.12 },
  [ResidentBodyType.NpcMale]: { height: 1.7, radius: 0.14 },
  [ResidentBodyType.NpcMuscleman]: { height: 1.7, radius: 0.2 },
  [ResidentBodyType.NpcOthers]: { height: 1.6, radius: 0.12 },
};
