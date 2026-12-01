import type { Peer } from "#src/models/fleet/data/Peer";

import { TransferDirection } from "#src/models/fleet/data/TransferDirection";
import { getTransferCommands } from "#src/services/fleet/data/getTransferCommands";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { getSystemTarPath } from "#src/services/shared/getSystemTarPath";
import { describe, expect, test } from "vitest";

describe(getTransferCommands, () => {
  const PEER: Peer = {
    host: "192.168.0.2",
    identityFile: `/keys/${TEST_FILENAME}`,
    parityDirectory: `~/${TEST_FILENAME}`,
    repository: `/${TEST_FILENAME}`,
    user: "me",
  };
  const LOCAL_DIRECTORY = `/${TEST_FILENAME}`;

  test("a pull archives on the peer over ssh and unpacks here", () => {
    expect.hasAssertions();

    const [source, target] = getTransferCommands(TransferDirection.Pull, PEER, LOCAL_DIRECTORY, PEER.parityDirectory);

    expect(source).toStrictEqual({
      args: [
        "-i",
        `/keys/${TEST_FILENAME}`,
        "-o",
        "IdentitiesOnly=yes",
        "-o",
        "BatchMode=yes",
        "me@192.168.0.2",
        `tar -c -f - -C "$HOME"/'${TEST_FILENAME}' -T -`,
      ],
      file: "ssh",
    });
    expect(target).toStrictEqual({ args: ["-x", "-f", "-", "-C", LOCAL_DIRECTORY], file: getSystemTarPath() });
  });

  test("a push archives here and unpacks on the peer over ssh", () => {
    expect.hasAssertions();

    const [source, target] = getTransferCommands(TransferDirection.Push, PEER, LOCAL_DIRECTORY, PEER.parityDirectory);

    expect(source).toStrictEqual({
      args: ["-c", "-f", "-", "-C", LOCAL_DIRECTORY, "-T", "-"],
      file: getSystemTarPath(),
    });
    expect(target.file).toBe("ssh");
    expect(target.args.at(-1)).toBe(`tar -x -f - -C "$HOME"/'${TEST_FILENAME}'`);
  });

  test("leaves out the identity file when the peer names none", () => {
    expect.hasAssertions();

    const [, target] = getTransferCommands(
      TransferDirection.Push,
      { ...PEER, identityFile: "" },
      LOCAL_DIRECTORY,
      PEER.parityDirectory,
    );

    expect(target.args.slice(0, 2)).toStrictEqual(["-o", "BatchMode=yes"]);
  });
});
