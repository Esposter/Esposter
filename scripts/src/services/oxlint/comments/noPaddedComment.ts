import type { Rule } from "@oxlint/plugins";

import {
  BLOCK_DIRECTIVE_REGEX,
  HOOK_OR_WATCHER_REGEX,
  PADDED_AFTER_COMMENT_MESSAGE,
  PADDED_BEFORE_COMMENT_MESSAGE,
  PRAGMA_COMMENT_REGEX,
  VITEST_MODULE_REGEX,
} from "#src/services/oxlint/comments/constants";
import { defineRule } from "@oxlint/plugins";

export const noPaddedComment: Rule = defineRule({
  create(context) {
    return {
      "Program:exit"(program) {
        const { sourceCode } = context;
        const { text } = sourceCode;
        const getLineStart = (index: number) => text.lastIndexOf("\n", index - 1) + 1;
        const imports = program.body.flatMap((statement) =>
          statement.type === "ImportDeclaration" ? [statement] : [],
        );
        // The vitest padding rules require the blank line a comment on a test, a hook or an expect group sits under,
        // In whatever file imports vitest: a suite, a setup file or a visual run
        if (imports.some(({ source }) => VITEST_MODULE_REGEX.test(source.value))) return;
        const importEnds = new Set(imports.map(({ range }) => range[1]));
        const comments = sourceCode.getAllComments();
        const blockDirectiveEnds = new Set(
          comments.flatMap(({ range, type, value }) =>
            type === "Block" && BLOCK_DIRECTIVE_REGEX.test(value) ? [range[1]] : [],
          ),
        );
        // The `//` comments on lines of their own, gathered into runs of consecutive lines, each run one comment
        const runs: (typeof comments)[] = [];
        for (const comment of comments) {
          if (comment.type !== "Line" || text.slice(getLineStart(comment.range[0]), comment.range[0]).trim()) continue;
          const run = runs.at(-1);
          if (run?.at(-1)?.loc.end.line === comment.loc.start.line - 1) run.push(comment);
          else runs.push([comment]);
        }
        for (const run of runs) {
          const [first] = run;
          const last = run.at(-1);
          if (!first || !last) continue;
          const lineStart = getLineStart(first.range[0]);
          const codeEnd = text.slice(0, lineStart).trimEnd().length;
          const lastLineBefore = text.slice(getLineStart(codeEnd), codeEnd).trim();
          const tokenBefore = sourceCode.getTokenBefore(first);
          const tokenAfter = sourceCode.getTokenAfter(last);
          // The blank lines a comment may sit under: the import block's, a file-level block directive's, and the one
          // Before a lifecycle hook or watcher. A blank under another `//` run is that run's to report
          const isAllowedGap =
            lastLineBefore.startsWith("//") ||
            blockDirectiveEnds.has(codeEnd) ||
            (tokenBefore !== null && importEnds.has(tokenBefore.range[1])) ||
            (tokenAfter !== null && HOOK_OR_WATCHER_REGEX.test(tokenAfter.value));
          if (codeEnd > 0 && text.slice(codeEnd, lineStart).split("\n").length > 2 && !isAllowedGap)
            context.report({
              fix: (fixer) => fixer.replaceTextRange([codeEnd, lineStart], "\n"),
              loc: first.loc,
              message: PADDED_BEFORE_COMMENT_MESSAGE,
            });
          // A blank line under the run leaves it describing nothing, and where it belongs is a reader's call, not a
          // Fix's. A pragma (`@unocss-include`) or a lint directive heads the file or region and describes no one line
          const lineEnd = text.indexOf("\n", last.range[1]);
          const after = lineEnd === -1 ? "" : text.slice(lineEnd + 1);
          if (after.startsWith("\n") && after.trim() && !PRAGMA_COMMENT_REGEX.test(last.value))
            context.report({ loc: last.loc, message: PADDED_AFTER_COMMENT_MESSAGE });
        }
      },
    };
  },
  meta: { fixable: "whitespace", type: "layout" },
});
