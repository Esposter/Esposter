import type { BlueprintEntry } from "#shared/models/resource/blueprint/BlueprintEntry";

import { ResourceType } from "@esposter/db-schema";
import { describe } from "vitest";

export const createBlueprintEntry = (key: string, rest: Partial<BlueprintEntry> = {}): BlueprintEntry => ({
  content: { emailId: "", keyColumn: "", surveyId: "" },
  key,
  name: key,
  type: ResourceType.Program,
  ...rest,
});

describe.todo("createBlueprintEntry");
