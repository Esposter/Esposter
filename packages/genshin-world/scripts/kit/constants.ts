import { join } from "node:path";

// The `src`-relative directory of the kit modules, which the kit map loads each of on demand and the barrel leaves out
export const KIT_MODULE_DIRECTORY = "services/kit/characters";
// The name of the generated kit map, its module and its file alike
export const CHARACTER_KIT_MAP_NAME = "CharacterIdCreateKitBehaviourMap";
// The package-relative directory the generated kit map is written to
export const CHARACTER_KIT_MAP_DIRECTORY = join("src", "generated", "characterKitMap");
// The file name of the generated kit map
export const CHARACTER_KIT_MAP_FILE_NAME = `${CHARACTER_KIT_MAP_NAME}.ts`;
