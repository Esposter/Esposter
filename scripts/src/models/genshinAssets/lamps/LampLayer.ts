import type { SerializedObject } from "#src/models/genshinAssets/lamps/SerializedObject";
import type { Vector } from "#src/models/shared/Vector";
import type { LampKey } from "genshin-engine";

// A layer of the world that holds lights, by its file (its CAB, lowercase): its lights with the objects they hang from,
// Where those stand, and the scripts beside them. `cookies` is what each picture its lights are thrown through leaves
// Of them, by its path ID: a colour for each step from its middle to its rim, or the one colour of a cube's.
// `falloffs` is each table one of its lights fades by, by its path ID
export interface LampLayer {
  cookies: Record<string, Vector[]>;
  falloffs: Record<string, LampKey[]>;
  file: string;
  objects: SerializedObject[];
}
