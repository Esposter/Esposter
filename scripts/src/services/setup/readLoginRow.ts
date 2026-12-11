import type { SetupEnvironment } from "#src/models/setup/SetupEnvironment";
import type { SetupLogin } from "#src/models/setup/SetupLogin";
import type { SetupRow } from "#src/models/setup/SetupRow";

import { checkIsProbeMet } from "#src/services/setup/checkIsProbeMet";
import { getStepRow } from "#src/services/setup/getStepRow";

// A login's row: the probe succeeds only while the machine is logged in, and the row prints the login command when not.
// The status is read here and never changed, since a login is the person's to make
export const readLoginRow = (login: SetupLogin, environment: SetupEnvironment): SetupRow =>
  getStepRow(`${login.name} login`, checkIsProbeMet(login.probe, environment), login.login);
