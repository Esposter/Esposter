import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

// A type bench case is a read of its type, not the alias itself: the checker resolves a mapped type's members lazily,
// So a bare reference to one counts only its head, and the bench measures almost nothing. A case reads through an
// Index down to a leaf, as `DeepOmit<…>["members"][number]` does. The rule reaches every bench file by its name, so a
// New case cannot be written bare.
export const RESTRICTED_TYPE_BENCH_SYNTAXES: SelectorBanList = {
  bans: [
    {
      message:
        "Read a type bench case down to a leaf: a bare reference measures only the alias's head, since a mapped type's members resolve lazily. Index it, as `DeepOmit<…>[\"members\"][number]` does. See the bench skill's type-benches page.",
      selector: "TSTypeAliasDeclaration > TSTypeReference",
    },
  ],
  files: ["**/*.typebench.ts"],
};
