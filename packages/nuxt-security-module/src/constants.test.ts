import { describe } from "vitest";

// The development server the module's suites give the module as its origin, shared so every suite reads one value
export const DEV_SERVER_URL = "http://localhost:3000";
// The subresource integrity hash of the fixture script both suites write, whose content is "entry"
export const SCRIPT_HASH = "sha384-62uBgnG6+YTGQNMl+obi6qVkdGZnlhGcgfthFhDiF516gWydfNbHtTpyulxi7Aeh";

describe.todo("constants");
