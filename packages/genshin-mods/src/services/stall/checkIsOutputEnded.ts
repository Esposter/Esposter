// Whether a command's output ends with the line the engine writes when it ends the command: its exit code, a kill, a
// Stop for printing too much, or the ten-minute limit. A command still running has written none of them
export const checkIsOutputEnded = (text: string): boolean =>
  /\[(?:exited with code -?\d+|killed|stopped: [^\]\n]*|timed out after [^\]\n]*)\]\s*$/u.test(text);
