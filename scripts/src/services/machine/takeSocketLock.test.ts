import { createSocketPath } from "#src/services/machine/createSocketPath.test";
import { createWaitingAnnouncer } from "#src/services/machine/createWaitingAnnouncer.test";
import { removeSocketFiles } from "#src/services/machine/removeSocketFiles.test";
import { takeSocketLock } from "#src/services/machine/takeSocketLock";
import { noop } from "@esposter/shared";
import { spawn } from "@esposter/shared-node/child-process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { afterEach, assert, beforeEach, describe, expect, test, vi } from "vitest";

describe(takeSocketLock, () => {
  const SOCKET_PATH = createSocketPath("take-socket-lock");
  const TAKEOVER_PATH = `${SOCKET_PATH}.takeover`;

  // A child process listening at the path, returned once it is listening
  const startHolder = async () => {
    const holder = spawn(process.execPath, [
      "-e",
      "require('node:net').createServer().listen(process.argv[1], () => console.info('listening'))",
      SOCKET_PATH,
    ]);
    assert.exists(holder.stdout);
    await once(holder.stdout, "data");
    return holder;
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
  });

  afterEach(() => {
    removeSocketFiles(SOCKET_PATH, TAKEOVER_PATH);
    vi.useRealTimers();
  });

  test("waits while another holds the path, announces the wait once, and takes the path when the holder releases", async () => {
    expect.hasAssertions();

    const release = await takeSocketLock(SOCKET_PATH, TAKEOVER_PATH, noop);
    const { announced, onWaiting } = createWaitingAnnouncer();
    const taking = takeSocketLock(SOCKET_PATH, TAKEOVER_PATH, onWaiting);
    await announced;

    release();

    // The release removes its socket file as its server closes, so the waiter finds the path free rather than a dead
    // Holder's
    expect(existsSync(SOCKET_PATH)).toBe(false);

    const releaseNext = await taking;

    expect(onWaiting).toHaveBeenCalledExactlyOnceWith();

    releaseNext();
  });

  test("takes a socket file a dead holder left behind, without announcing a wait", async () => {
    expect.hasAssertions();

    const holder = await startHolder();
    holder.kill("SIGKILL");
    await once(holder, "exit");
    const onWaiting = vi.fn<() => void>();

    const release = await takeSocketLock(SOCKET_PATH, TAKEOVER_PATH, onWaiting);

    expect(onWaiting).not.toHaveBeenCalled();

    release();
  });

  // The fake clock leaves no timer to fire, so the take can only come from the holder's close
  test("wakes at once when its holder is killed while it waits, and takes the path over", async () => {
    expect.hasAssertions();

    const holder = await startHolder();
    const { announced, onWaiting } = createWaitingAnnouncer();
    const taking = takeSocketLock(SOCKET_PATH, TAKEOVER_PATH, onWaiting);
    await announced;

    holder.kill("SIGKILL");
    await once(holder, "exit");
    const release = await taking;

    expect(onWaiting).toHaveBeenCalledExactlyOnceWith();

    release();
  });
});
