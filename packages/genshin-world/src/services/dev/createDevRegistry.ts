import type { DevCommand } from "#src/models/dev/DevCommand";
import type { DevHandle } from "#src/models/dev/DevHandle";
import type { DevRegistry } from "#src/models/dev/DevRegistry";
import type { DevResult } from "#src/models/dev/DevResult";

import { formatDevUsage } from "#src/services/dev/formatDevUsage";
import { runDevCommand } from "#src/services/dev/runDevCommand";
import { splitDevLine } from "#src/services/dev/splitDevLine";

// The table an owner's handles are registered into. A disposed command moves to the unmounted table rather than
// Leaving, so a line naming it says the command is not available here instead of that it is unknown
export const createDevRegistry = (): DevRegistry => {
  const commands = new Map<string, DevCommand>();
  const unmountedCommands = new Map<string, DevCommand>();
  const runLine = (line: string): DevResult => {
    const [name, ...words] = splitDevLine(line);
    if (name === undefined) return { error: "empty line", ok: false, usage: "" };

    const command = commands.get(name);
    if (command) return runDevCommand(command, words);

    const unmountedCommand = unmountedCommands.get(name);
    if (unmountedCommand) return { error: "not available here", ok: false, usage: formatDevUsage(unmountedCommand) };

    const suggestions = [...commands.keys()].filter((commandName) => commandName.includes(name));
    if (suggestions.length === 0) return { error: `unknown command ${name}`, ok: false, usage: "" };

    return { error: `unknown command ${name}; did you mean ${suggestions.join(", ")}?`, ok: false, usage: "" };
  };

  const register = ({ commands: handleCommands }: DevHandle): (() => void) => {
    for (const command of handleCommands) {
      commands.set(command.name, command);
      unmountedCommands.delete(command.name);
    }

    return () => {
      for (const command of handleCommands)
        if (commands.get(command.name) === command) {
          commands.delete(command.name);
          unmountedCommands.set(command.name, command);
        }
    };
  };

  return { register, run: runLine };
};
