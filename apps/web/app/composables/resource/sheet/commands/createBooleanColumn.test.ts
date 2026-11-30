import type { BooleanFormat } from "#shared/models/resource/sheet/column/BooleanFormat";

import { BooleanColumn } from "#shared/models/resource/sheet/column/BooleanColumn";
import { describe } from "vitest";

export const createBooleanColumn = (name: string, format?: BooleanFormat): BooleanColumn =>
  new BooleanColumn({ format, name, size: 0, sourceName: name });

describe.todo("createBooleanColumn");
