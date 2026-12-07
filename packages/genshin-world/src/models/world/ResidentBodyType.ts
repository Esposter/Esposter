import { z } from "zod";

// The body a resident is drawn with, spelt as the game's NPC table spells it, so the record publishes the table's own
// Name. The avatar bodies are the five the playable characters share, with Paimon's own, and the NPC bodies are the
// Rest of the world's people
export const ResidentBodyType = {
  AvatarBoy: "AVATAR_BOY",
  AvatarGirl: "AVATAR_GIRL",
  AvatarLady: "AVATAR_LADY",
  AvatarLoli: "AVATAR_LOLI",
  AvatarMale: "AVATAR_MALE",
  AvatarPaimon: "AVATAR_PAIMON",
  NpcBoy: "NPC_BOY",
  NpcChild: "NPC_CHILD",
  NpcElder: "NPC_ELDER",
  NpcFemale: "NPC_FEMALE",
  NpcGirl: "NPC_GIRL",
  NpcMale: "NPC_MALE",
  NpcMuscleman: "NPC_MUSCLEMAN",
  NpcOthers: "NPC_Others",
} as const;
export type ResidentBodyType = (typeof ResidentBodyType)[keyof typeof ResidentBodyType];

export const residentBodyTypeSchema = z.enum(ResidentBodyType) satisfies z.ZodType<ResidentBodyType>;
