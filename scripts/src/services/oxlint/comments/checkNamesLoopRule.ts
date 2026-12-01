import { DIRECTIVE_REASON_SEPARATOR_REGEX } from "#src/services/oxlint/comments/constants";
import { NO_AWAIT_IN_LOOP_REGEX } from "#src/services/oxlint/sequentialLoops/constants";

// A directive whose rule list, the text before its reason, names `no-await-in-loop` under either linter's spelling
export const checkNamesLoopRule = (value: string): boolean => {
  const [rules = ""] = value.split(DIRECTIVE_REASON_SEPARATOR_REGEX, 1);
  return NO_AWAIT_IN_LOOP_REGEX.test(rules);
};
