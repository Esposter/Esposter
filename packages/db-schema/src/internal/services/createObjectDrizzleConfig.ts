import type { OBJECT_NAMES } from "#src/internal/services/constants";
import type { Config } from "drizzle-kit";

import { defineConfig } from "drizzle-kit";

// The drizzle-kit config of one object's SQLite storage: its schema and its migrations live in the object's own folder
// Under `src/objects`. It lives under `internal`, which no barrel lists, so the build never bundles drizzle-kit into a
// Consumer of the package
export const createObjectDrizzleConfig = (
  objectName: (typeof OBJECT_NAMES)[number],
): Config<"sqlite", "durable-sqlite"> =>
  defineConfig({
    dialect: "sqlite",
    driver: "durable-sqlite",
    out: `./src/objects/${objectName}/migrations`,
    schema: `./src/objects/${objectName}/schema.ts`,
  });
