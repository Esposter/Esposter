import type { DirectiveScopeCount } from "#src/models/sweeps/directives/DirectiveScopeCount";

import { NODE_MODULES_FOLDER } from "#src/services/shared/constants";
import { join } from "node:path";

// The findings of the rule whose entries are attributed one by one
export const SELECTOR_BAN_RULE_CODE = "selector-ban(no-restricted-syntax)";
// The comment rules report on the neutralised text, so the census leaves their findings out
export const NEUTRALISED_CODE_PREFIX = "comments(";
export const CORE_PLUGIN_NAME = "eslint";
// A reason is listed once this many directives carry it
export const MIN_REPEATED_REASON_COUNT = 2;
export const GENERATED_PATH_SEGMENT = "/generated/";
// Every category the root configuration sets is "error", so each off rule is probed at that severity
export const OFF_SEVERITY = "off";
export const ROOT_OXLINT_CONFIGURATION_FILE = "oxlint.config.ts";
export const DEFINE_CONFIG_FUNCTION = "defineConfig";
export const RULES_PROPERTY = "rules";
export const MESSAGE_PROPERTY = "message";
export const SELECTOR_PROPERTY = "selector";
export const NO_RULE_LABEL = "(no rule)";
export const LINT_ARGUMENTS = ["lint", "--format=json", "--disable-nested-config"];
// The `.bin/vp` shim is a POSIX script on Windows, so the entry it runs is started under node directly
export const VITE_PLUS_ENTRY_PATH = join(NODE_MODULES_FOLDER, "vite-plus", "bin", "vp");
export const COPY_DIRECTORY_PREFIX = "directive-census-";
export const TREE_DIRECTORY_NAME = "tree";
export const ARCHIVE_FILENAME = "tree.tar";
export const CENSUS_LINT_NAME = "directive census lint";
export const CENSUS_EXPORT_NAME = "directive census export";
export const CENSUS_COPY_NAME = "directive census copy";
// One pattern both the git grep (POSIX extended) and the neutralising regex read, so the two cannot disagree
export const DIRECTIVE_KEYWORD_PATTERN = "(oxlint|eslint)-(disable|enable)";
export const DIRECTIVE_KEYWORD_REGEX = new RegExp(DIRECTIVE_KEYWORD_PATTERN, "gu");
// A disable or enable directive opening a comment, after the gutter of a block comment is stripped
export const DIRECTIVE_REGEX =
  /^(?<tool>oxlint|eslint)-(?<action>disable|enable)(?<suffix>-next-line|-line)?(?=\s|$)(?<rest>[\s\S]*)$/u;
export const SCRIPT_PATH_REGEX = /\.(?:[cm]?[jt]sx?|vue)$/u;
export const VUE_PATH_REGEX = /\.vue$/u;
export const VUE_SCRIPT_FILENAME = "script.ts";
export const TEST_PATH_REGEX = /\.test\.ts$/u;
export const SELECTOR_BAN_DIRECTORY = join("scripts", "src", "services", "oxlint", "selectorBan");
export const EMPTY_DIRECTIVE_SCOPE_COUNT: DirectiveScopeCount = { block: 0, file: 0, line: 0, total: 0 };
