import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

// The dock is a rail at the window's start on a wide window, so a fixed region anchored to the window's left edge is
// Drawn under it. Its left is the dock's inset, as the developer console and the Desmos controls take theirs
export const RESTRICTED_FIXED_SYNTAXES: SelectorBanList = {
  bans: [
    {
      message:
        'A fixed region starts past the dock: bind its left to the dock inset (`left="[var(--dock-inset-inline-start)]"`), not `left-0` — see the ui-library skill\'s app-shell page.',
      selector: "VStartTag:has(VAttribute[key.name='fixed']):has(VAttribute[key.name='left-0'])",
    },
  ],
  files: [],
  isTemplate: true,
};
