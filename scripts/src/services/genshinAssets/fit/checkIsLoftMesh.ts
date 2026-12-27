import { createMeshFamilyCheck } from "#src/services/genshinAssets/fit/createMeshFamilyCheck";
import { LOFT_MESH_REGEX } from "genshin-world/definitions";

// A mesh fitted as lofts, by the families the world draws so
export const checkIsLoftMesh = createMeshFamilyCheck(LOFT_MESH_REGEX);
