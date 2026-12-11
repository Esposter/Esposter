import type { SetupEnvironment } from "#src/models/setup/SetupEnvironment";
import type { SetupLogin } from "#src/models/setup/SetupLogin";

import { SetupStatus } from "#src/models/setup/SetupStatus";
import { createSetupEnvironment } from "#src/services/setup/createSetupEnvironment.test";
import { readLoginRow } from "#src/services/setup/readLoginRow";
import { describe, expect, test, vi } from "vitest";

describe(readLoginRow, () => {
  test("a login is in place when its probe exits 0 and prints what its pattern matches", () => {
    expect.hasAssertions();

    const login: SetupLogin = {
      login: "claude auth login",
      name: "claude",
      probe: { args: ["auth", "status"], file: "claude", output: /"loggedIn": true/u },
    };
    const environment = createSetupEnvironment({
      run: vi.fn<SetupEnvironment["run"]>(() => ({ status: 0, stdout: '{\n  "loggedIn": true\n}' })),
    });

    expect(readLoginRow(login, environment)).toStrictEqual({ next: "", status: SetupStatus.Ok, step: "claude login" });
    expect(environment.run).toHaveBeenCalledExactlyOnceWith("claude", ["auth", "status"]);
  });

  test("a probe that exits 0 without its pattern is not logged in, and the row prints the login command", () => {
    expect.hasAssertions();

    const login: SetupLogin = {
      login: "claude auth login",
      name: "claude",
      probe: { args: ["auth", "status"], file: "claude", output: /"loggedIn": true/u },
    };
    const environment = createSetupEnvironment({
      run: vi.fn<SetupEnvironment["run"]>(() => ({ status: 0, stdout: '{\n  "loggedIn": false\n}' })),
    });

    expect(readLoginRow(login, environment)).toStrictEqual({
      next: "claude auth login",
      status: SetupStatus.NeedsYou,
      step: "claude login",
    });
  });
});
