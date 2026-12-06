import type { Context } from "@oxlint/plugins";

import { OxlintDirective } from "#src/models/oxlint/sorting/OxlintDirective";
import { checkIsRuleCovered } from "#src/services/oxlint/sorting/getOxlintDisabledLines/checkIsRuleCovered";
import { parseOxlintDirective } from "#src/services/oxlint/sorting/parseOxlintDirective";
import { exhaustiveGuard } from "@esposter/shared";

// The lines a directive for the rule disables: its own line, or the line below it for a next-line one.
// A block disables the lines after it up to its enable, or to the end of the file when it is never enabled.
export const getOxlintDisabledLines = (context: Context): Set<number> => {
  // The rule's bare name, off its `<plugin>/<rule>` id, which a directive names with or without the plugin
  const ruleName = context.id.slice(context.id.indexOf("/") + 1);
  const disabledLines = new Set<number>();
  const addBlockLines = (disabledFromLine: number, lastLine: number): void => {
    for (let line = disabledFromLine + 1; line <= lastLine; line++) disabledLines.add(line);
  };
  let disabledFromLine: number | undefined;
  for (const comment of context.sourceCode.getAllComments()) {
    const directive = parseOxlintDirective(comment.value);
    if (directive === undefined || !checkIsRuleCovered(directive.rules, ruleName)) continue;
    switch (directive.directive) {
      case OxlintDirective.Disable:
        disabledFromLine ??= comment.loc.start.line;
        break;
      case OxlintDirective.DisableLine:
        disabledLines.add(comment.loc.start.line);
        break;
      case OxlintDirective.DisableNextLine:
        disabledLines.add(comment.loc.end.line + 1);
        break;
      case OxlintDirective.Enable:
        if (disabledFromLine !== undefined) {
          addBlockLines(disabledFromLine, comment.loc.start.line);
          disabledFromLine = undefined;
        }
        break;
      default:
        exhaustiveGuard(directive.directive);
    }
  }
  if (disabledFromLine !== undefined) addBlockLines(disabledFromLine, context.sourceCode.lines.length);
  return disabledLines;
};
