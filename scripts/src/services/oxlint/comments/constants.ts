import { PRINT_WIDTH } from "@esposter/configuration/oxfmt";

export const MESSAGE =
  "A `//` line opens on a function or binding name, a path or a URL capitalised into one that does not exist — `capitalized-comments` uppercases every line's first letter. Rewrap so the line opens on prose, or backtick the name or path, or lowercase the URL, which the rule exempts. See the formatting skill.";
export const OPENING_CAPITALISED_WORD_REGEX: RegExp = /^\s*(?<word>[A-Z][\w$]*)/u;
// A URL's scheme, a path of two slashes or a slash before a file extension, capitalised at the line front
export const OPENING_CAPITALISED_PATH_REGEX: RegExp = /^\s*[A-Z][\w.-]*(?::\/\/|\/[\w.-]+\/|\/[\w-]+\.[a-z])/u;
// A name no prose word can be: a capital, digit, `_` or `$` past its first character. A single lowercase word
// (`result`, `value`) reads the same capitalised as the prose word does, so only this shape is decidable
export const CODE_SHAPED_REGEX: RegExp = /^.[\w$]*[A-Z\d_$]/u;
// The naming skill's function and boolean prefixes, and the composable's `use`: a word opening on one and then a
// Capital is a function or binding name wherever it is declared, since no type or proper name is spelled that way
export const FUNCTION_PREFIX_REGEX: RegExp =
  /^(?:check|compute|count|create|delete|generate|get|has|is|on|read|search|set|store|update|use)[A-Z]/u;
export const SENTENCE_END_REGEX: RegExp = /[.!?:]\s*$/u;
// A disable directive: the whole-file, next-line and same-line forms, never the `-enable` that closes one
export const DIRECTIVE_REGEX: RegExp = /^\s*oxlint-disable(?:-next-line|-line)?(?:\s|$)/u;
// The reason a directive states after ` -- `, which tells a load-bearing exception from a stale one. Both halves of the
// Directive-reason check read it: the script half in `comments/require-directive-reason`, and the template half in
// `scripts/src/workspace/templates/templateDirectiveReasons.test.ts`, so the two cannot disagree on what counts as a
// Reason
export const DIRECTIVE_REASON_REGEX: RegExp = /\s--\s+\S/u;
export const DIRECTIVE_REASON_MESSAGE =
  "A disable directive carries its reason after ` -- ` on the directive itself, so the next reader can tell a load-bearing exception from a stale one. See the oxlint skill.";
// The reason a directive states after its first ` -- `, read to the end of the comment, so a later ` -- ` stays in it
export const DIRECTIVE_REASON_TEXT_REGEX: RegExp = /\s--\s+(?<reason>\S[\s\S]*)$/u;
export const DIRECTIVE_REASON_SEPARATOR_REGEX: RegExp = /\s--\s/u;
// The closed set of kinds a reason opens with: what forces the code, and how long the force lasts
export const DIRECTIVE_KINDS = ["runtime", "upstream", "exception", "limit"] as const;
export const UPSTREAM_KIND = "upstream";
// A kind, then a colon and the text of the reason after it, so a word the reason merely starts with is not a kind
export const DIRECTIVE_KIND_REGEX: RegExp = new RegExp(`^(?<kind>${DIRECTIVE_KINDS.join("|")}): \\S`, "u");
// An upstream reason's tracker reference: a GitHub issue or pull request URL, or its `repository#number` shorthand
export const TRACKER_REFERENCE_REGEX: RegExp =
  /(?:https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/(?:issues|pull)\/|[\w.-]+(?:\/[\w.-]+)?#)\d+/u;
export const DIRECTIVE_KIND_MESSAGE = `A disable directive's reason opens with its kind and a colon, as \`<kind>: <why>\`, the kind one of ${DIRECTIVE_KINDS.join(", ")}. An \`upstream\` reason also names its GitHub issue or pull request, by URL or as \`repository#number\`. A \`no-await-in-loop\` directive opens with a sequential-loops shape instead. See the oxlint skill.`;
export const OVER_WIDTH_COMMENT_MESSAGE = `A comment line runs past the ${PRINT_WIDTH}-column print width the formatter sets. Rewrap the comment so every line fits, each continuation line of a \`//\` comment opening on a capital (\`capitalized-comments\`). See the formatting skill.`;
export const TRAILING_COMMENT_MESSAGE =
  "A `//` comment goes on its own line above the code it describes, never trailing after code on the same line. See the formatting skill.";
export const TERNARY_OPERATORS: ReadonlySet<string> = new Set([":", "?"]);
// The one directive that has to share its line: a same-line disable names the line it sits on
export const SAME_LINE_DIRECTIVE_REGEX: RegExp = /^\s*oxlint-disable-line(?:\s|$)/u;
// A next-line disable, split at its rule list. `head` runs up to the list, `rules` is the list (absent
// For a bare directive, which names none), and `tail` is the ` -- reason` text, kept as written
export const NEXT_LINE_DIRECTIVE_REGEX: RegExp =
  /^(?<head>\s*(?<prefix>oxlint)-disable-next-line)(?<rules>\s[\s\S]*?)?(?<tail>\s--(?<reason>\s[\s\S]*)?)?$/u;
// A reason that only points at the reason above it, which the collapsed file-level directive already carries
export const BACK_REFERENCE_REASON_REGEX: RegExp = /^as above$/iu;
export const buildRepeatedDisableMessage = (prefix: string, rule: string): string =>
  `\`${rule}\` is disabled on several lines of this file. Collapse them into one file-level \`/* ${prefix}-disable ${rule} -- reason */\` at the top of the file, which the autofix writes. See the oxlint skill.`;
// The separator between the reasons a file-level directive collects from the next-line ones it replaces, each of which
// A rule reading a reason may check on its own
export const REASON_CLAUSE_SEPARATOR = "; ";
// The statements a blank line may stand before even under a comment: a lifecycle hook and a watcher, which the vue
// Skill sets off from the setup above them
export const HOOK_OR_WATCHER_REGEX: RegExp = /^(?:on[A-Z]\w*|watch(?:Effect|PostEffect|SyncEffect)?)$/u;
// A comment that heads a file or a region rather than describing the line under it: a pragma (`@unocss-include`), a
// Triple-slash reference or a region's lint directive. A `@ts-` or `-next-line` directive governs the line under it, so
// A blank line there leaves it governing nothing
export const PRAGMA_COMMENT_REGEX: RegExp = /^(?:\/|\s*(?:@(?!ts-)|(?:oxlint|eslint)-(?!disable-next-line)))/u;
// A block comment a `//` comment may sit a blank line under: a file-level lint directive, never a next-line
// Or same-line one, which governs the line under or on it and so leaves no gap
export const BLOCK_DIRECTIVE_REGEX: RegExp = /^\s*(?:oxlint|eslint)-(?:disable|enable)(?!-(?:next-line|line))\b/u;
export const PADDED_BEFORE_COMMENT_MESSAGE =
  "A `//` comment is the separator above the code it describes, so no blank line goes before it — module scope, class bodies and object literals included. The only gaps a comment sits under are the import block's, a file-level `/* … */` directive's and the one before a lifecycle hook or watcher. See the formatting skill.";
export const PADDED_AFTER_COMMENT_MESSAGE =
  "A `//` comment attaches to the code it describes, so no blank line goes after it. A comment left above a blank line describes nothing: move it onto its code, or delete it. See the formatting skill.";
// The modules a file imports vitest through, which put it under the vitest padding rules
export const VITEST_MODULE_REGEX: RegExp = /^vitest(?:\/|$)/u;
