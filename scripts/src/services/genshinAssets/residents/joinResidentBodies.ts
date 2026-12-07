import type { ResidentBodies } from "genshin-world";

import { checkIsEnumValue } from "@esposter/shared";
import { ResidentBodyType } from "genshin-world/definitions";

// Each resident's body type, from the body type its NPC row names. A row that names none, or a name the body set lacks,
// Gives the resident "", and so does a resident with no row, since the dump's rows are the only source of a body
export const joinResidentBodies = (
  residentIds: readonly string[],
  bodyTypeMap: ReadonlyMap<string, string>,
): ResidentBodies =>
  Object.fromEntries(
    residentIds.map((residentId): [string, ResidentBodyType | ""] => {
      const bodyType = bodyTypeMap.get(residentId) ?? "";
      return [residentId, checkIsEnumValue(ResidentBodyType, bodyType) ? bodyType : ""];
    }),
  );
