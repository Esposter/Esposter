import type { Peer } from "#src/models/fleet/data/Peer";

import { readField } from "#src/services/fleet/data/readField";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The peers file: a map from each peer's name to its host, user, key, repository and parity directory
export const parsePeers = (text: string): Record<string, Peer> => {
  const value: unknown = parseMachineJson(text);
  if (typeof value !== "object" || value === null || Array.isArray(value))
    throw new InvalidOperationError(Operation.Read, "peers", "the peers file is not a map of peers");
  const peers: Record<string, Peer> = {};
  for (const [name, entry] of Object.entries(value)) {
    if (typeof entry !== "object" || entry === null)
      throw new InvalidOperationError(Operation.Read, name, "the peer is not an object");
    const values = new Map<string, unknown>(Object.entries(entry));
    peers[name] = {
      host: readField(name, values, "host"),
      identityFile: readField(name, values, "identityFile"),
      parityDirectory: readField(name, values, "parityDirectory"),
      repository: readField(name, values, "repository"),
      user: readField(name, values, "user"),
    };
  }
  return peers;
};
