import { INSTALL_LOCK_PATH, INSTALL_LOCK_TAKEOVER_PATH } from "#src/services/machine/constants";
import { createWaitingAnnouncer } from "#src/services/machine/createWaitingAnnouncer.test";
import { removeSocketFiles } from "#src/services/machine/removeSocketFiles.test";
import { takeSocketLock } from "#src/services/machine/takeSocketLock";
import { withInstallLock } from "#src/services/machine/withInstallLock";
import { afterEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/machine/constants"), async (importOriginal) => {
  const { createSocketPath } = await import("#src/services/machine/createSocketPath.test");
  const { createTempDirectorySync } = await import("@esposter/shared-node/cache");
  const socketPath = createSocketPath("with-install-lock");
  return {
    ...(await importOriginal<typeof import("#src/services/machine/constants")>()),
    INSTALL_LOCK_PATH: socketPath,
    INSTALL_LOCK_TAKEOVER_PATH: `${socketPath}.takeover`,
    MACHINE_STATE_DIRECTORY: createTempDirectorySync("machine-state-"),
  };
});

describe(withInstallLock, () => {
  afterEach(() => {
    removeSocketFiles(INSTALL_LOCK_PATH, INSTALL_LOCK_TAKEOVER_PATH);
  });

  test("holds the lock until its run resolves, so another taker waits for it", async () => {
    expect.hasAssertions();

    const { promise: acquired, resolve: acquire } = Promise.withResolvers<void>();
    const { promise: runEnds, resolve: endRun } = Promise.withResolvers<void>();
    const running = withInstallLock(() => {
      acquire();
      return runEnds;
    });
    await acquired;
    const { announced, onWaiting } = createWaitingAnnouncer();
    const taking = takeSocketLock(INSTALL_LOCK_PATH, INSTALL_LOCK_TAKEOVER_PATH, onWaiting);
    await announced;

    endRun();
    await running;
    const release = await taking;

    expect(onWaiting).toHaveBeenCalledExactlyOnceWith();

    release();
  });

  test("releases the lock when its run fails, so the next run takes it", async () => {
    expect.hasAssertions();

    await expect(
      withInstallLock(() => {
        throw new Error(" ");
      }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error:  ]`);

    await expect(withInstallLock(() => "next")).resolves.toBe("next");
  });
});
