import type { Peer } from "#src/models/fleet/data/Peer";

import { SUCCESS_EXIT_CODE } from "#src/services/fleet/data/constants";
import { getSshArguments } from "#src/services/fleet/data/getSshArguments";
import { waitForExit } from "#src/services/fleet/data/waitForExit";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { spawn } from "@esposter/shared-node/child-process";
import { createInterface } from "node:readline";

// The lines a fleet command prints on the peer, one at a time, with the input written to its stdin and then closed.
// A non-zero exit throws once the lines are read, with the failure as its message
export const readRemoteLines = async function* (
  peer: Peer,
  command: string,
  failure: string,
  input = "",
): AsyncGenerator<string> {
  const child = spawn("ssh", getSshArguments(peer, command), { stdio: ["pipe", "pipe", "inherit"] });
  const exitCode = waitForExit(child);
  child.stdin.end(input);
  for await (const line of createInterface({ crlfDelay: Infinity, input: child.stdout })) yield line;
  if ((await exitCode) !== SUCCESS_EXIT_CODE) throw new InvalidOperationError(Operation.Read, peer.host, failure);
};
