import { checkIsSubsetFlag } from "#src/services/wakeCheck/checkIsSubsetFlag";

// A run covers every file only when it names no file and no subset flag: a filtered or sharded run sees only some of
// The suites that call the app's procedures, so a procedure no suite of that run calls is not yet a gap. Its arguments
// Are the vitest command line's, with the subcommand first
export const checkIsFullRun = (args: string[]): boolean =>
  args.every((arg) => arg === "run" || (arg.startsWith("-") && !checkIsSubsetFlag(arg)));
