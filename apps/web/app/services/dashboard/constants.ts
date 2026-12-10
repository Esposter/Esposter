import type { UiCommand } from "#src/models/ui/UiCommand";

import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";

// The grid the editor lays visuals out on. The published dashboard reflows from the same cells, so a visual's stored
// X/w lands where it was placed the moment it is viewed, and only a narrower screen takes fewer columns
export const DASHBOARD_NO_COLUMNS = 12;
export const DASHBOARD_EDITOR_ROW_HEIGHT = 40;
export const DASHBOARD_PUBLISHED_ROW_HEIGHT = 50;
// The space before, between and after the cells, on both axes
export const DASHBOARD_GRID_MARGIN = 10;
// Widest first, so the first breakpoint the width reaches is the one a screen takes
export const DASHBOARD_BREAKPOINTS = [
  { columnNumber: DASHBOARD_NO_COLUMNS, minimumWidth: 1200 },
  { columnNumber: 10, minimumWidth: 996 },
  { columnNumber: 6, minimumWidth: 768 },
  { columnNumber: 4, minimumWidth: 480 },
  { columnNumber: 2, minimumWidth: 0 },
] as const;
// The key a dashboard dataset's category column is read under, and a table visual totals it under
export const DASHBOARD_TABLE_CATEGORY_KEY = "category";
// The title the category column shows under when no dataset names it, and the category's entry in the order menu
export const DASHBOARD_TABLE_CATEGORY_TITLE = "Category";
// The name a group shows while it has no title, in its header, its menu's move list and its delete confirm
export const DASHBOARD_UNTITLED_GROUP_TITLE = "Untitled group";
// The move list's option for the dashboard's own list, which is the one a visual outside any group moves to
export const DASHBOARD_OPTION_TITLE = "Dashboard";
// The editor's regions, in the pixels a resize handle reports. The bar is one control row of 8 steps with its padding
// Either side, so it is held at that height, and the two side regions are sized to hold their content between their
// Limits
export const DASHBOARD_EDITOR_BAR_HEIGHT = 48;
export const DASHBOARD_EDITOR_PALETTE_WIDTH = 256;
export const DASHBOARD_EDITOR_PALETTE_MINIMUM_WIDTH = 192;
export const DASHBOARD_EDITOR_PALETTE_MAXIMUM_WIDTH = 384;
export const DASHBOARD_EDITOR_INSPECTOR_WIDTH = 320;
export const DASHBOARD_EDITOR_INSPECTOR_MINIMUM_WIDTH = 288;
export const DASHBOARD_EDITOR_INSPECTOR_MAXIMUM_WIDTH = 512;
// The keys a focused visual takes, listed as the grid's shortcuts. The grid binds them itself, so no command runs them
export const DASHBOARD_GRID_COMMANDS: UiCommand[] = [
  {
    group: "Dashboard",
    id: "dashboard-visual-open",
    meaning: UiIconMeaning.Edit,
    shortcut: "Enter",
    title: "Open the focused visual",
  },
  {
    group: "Dashboard",
    id: "dashboard-visual-move",
    meaning: UiIconMeaning.Drag,
    shortcut: "Arrow keys",
    title: "Move the focused visual one cell",
  },
  {
    group: "Dashboard",
    id: "dashboard-visual-resize",
    meaning: UiIconMeaning.Expand,
    shortcut: "Shift+Arrow keys",
    title: "Resize the focused visual one cell",
  },
];
