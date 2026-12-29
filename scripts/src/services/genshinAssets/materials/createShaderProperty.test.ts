import type { ShaderPropertyType } from "#src/models/genshinAssets/materials/ShaderPropertyType";

import { createInt32 } from "#src/services/genshinAssets/materials/createInt32.test";
import { createString } from "#src/services/genshinAssets/materials/createString.test";
import { describe } from "vitest";

// One property of a shader's table in the layout the parser reads, from synthetic values only, so no game bytes are in
// The repo
export const createShaderProperty = (
  name: string,
  type: ShaderPropertyType,
  flags: number,
  attributes: readonly string[] = [],
): Buffer =>
  Buffer.concat([
    createString(name),
    createString("a"),
    createInt32(attributes.length),
    ...attributes.map((attribute) => createString(attribute)),
    createInt32(type),
    createInt32(flags),
    Buffer.alloc(16),
    createString(""),
    createInt32(1),
  ]);

describe.todo("createShaderProperty");
