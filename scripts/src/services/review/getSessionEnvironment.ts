import type { SessionCredential } from "#src/models/review/SessionCredential";

import { SECRET_VARIABLE_REGEX } from "#src/services/review/constants";

// Every secret-shaped variable is dropped from the child, except the one that authenticates its CLI. A session
// Reads repository text it cannot trust, and `gh` is authenticated in the parent alone.
export const getSessionEnvironment = (credential: SessionCredential): NodeJS.ProcessEnv =>
  Object.fromEntries(
    Object.entries(process.env).filter(([key]) => key === credential || !SECRET_VARIABLE_REGEX.test(key)),
  );
