import { FleetDataVerb } from "#src/models/fleet/data/FleetDataVerb";
import { TransferDirection } from "#src/models/fleet/data/TransferDirection";
import { createTransferCommand } from "#src/services/fleet/data/commands/createTransferCommand";
import { filesCommand } from "#src/services/fleet/data/commands/filesCommand";
import { manifestCommand } from "#src/services/fleet/data/commands/manifestCommand";
import { replaceLinksCommand } from "#src/services/fleet/data/commands/replaceLinksCommand";
import { stampsCommand } from "#src/services/fleet/data/commands/stampsCommand";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";

// `pnpm ai:fleet:data` — the game data each machine of the fleet holds, copied over ssh on the local network only
// (the throughput skill, `references/fleet.md`, "Game data crosses the local network only")
await runCommand(
  defineCommand({
    meta: {
      description: "Copy the game data between machines of the fleet over ssh on the local network",
      name: "ai:fleet:data",
    },
    subCommands: {
      [FleetDataVerb.Files]: filesCommand,
      [FleetDataVerb.Manifest]: manifestCommand,
      pull: createTransferCommand(TransferDirection.Pull, "Copy the files this machine lacks from a peer"),
      push: createTransferCommand(TransferDirection.Push, "Copy the files a peer lacks from this machine"),
      [FleetDataVerb.ReplaceLinks]: replaceLinksCommand,
      [FleetDataVerb.Stamps]: stampsCommand,
    },
  }),
);
