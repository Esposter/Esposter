import { homedir } from "node:os";
import { isAbsolute, join } from "node:path";

// The XDG base directory spec's rule: a variable set to an absolute folder wins, and one unset, empty or relative falls
// Back to the spec's default under the home folder
export const getBaseDirectory = (variableName: string, ...defaultSegments: string[]): string => {
  const baseDirectory = process.env[variableName] ?? "";
  return isAbsolute(baseDirectory) ? baseDirectory : join(homedir(), ...defaultSegments);
};
