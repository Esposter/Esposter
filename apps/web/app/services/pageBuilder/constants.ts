import type { StyleProperty } from "#shared/models/pageBuilder/StyleProperty";
import type { WebpageNode } from "#shared/models/pageBuilder/WebpageNode";
import type { PageBuilderPaletteCategory } from "#src/models/pageBuilder/PageBuilderPaletteCategory";

import { PageBuilderDevice } from "#shared/models/pageBuilder/PageBuilderDevice";
import { StyleBreakpoint } from "#shared/models/pageBuilder/StyleBreakpoint";
import { WebpageNodeType } from "#shared/models/pageBuilder/WebpageNodeType";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";

// The most edits one open resource's undo history keeps, the oldest dropping first
export const MAX_PAGE_BUILDER_HISTORY_SIZE = 100;
// The palette group every page builder command is listed under
export const PAGE_BUILDER_COMMAND_GROUP = "Page builder";
// The announcement for a block that a paste or insert cannot place where it was aimed
export const CANNOT_GO_HERE_MESSAGE = "This block cannot go here";
// The reasons a move the selected node cannot take gives, shown on the move while it is unavailable
export const FIRST_IN_SLOT_MESSAGE = "It is first in its slot";
export const LAST_IN_SLOT_MESSAGE = "It is last in its slot";
export const TOP_LEVEL_MESSAGE = "It is already at the top level";
// The title each webpage node type is shown by
export const WEBPAGE_NODE_TYPE_TITLE_MAP: Readonly<Record<WebpageNodeType, string>> = Object.freeze({
  [WebpageNodeType.Button]: "Button",
  [WebpageNodeType.Column]: "Column",
  [WebpageNodeType.Columns]: "Columns",
  [WebpageNodeType.Countdown]: "Countdown",
  [WebpageNodeType.CustomHtml]: "Custom HTML",
  [WebpageNodeType.Image]: "Image",
  [WebpageNodeType.Section]: "Section",
  [WebpageNodeType.SurveyInvite]: "Survey invite",
  [WebpageNodeType.Tab]: "Tab",
  [WebpageNodeType.Tabs]: "Tabs",
  [WebpageNodeType.Text]: "Text",
  [WebpageNodeType.Tooltip]: "Tooltip",
  [WebpageNodeType.TypedText]: "Typed text",
  [WebpageNodeType.Video]: "Video",
});
// The icon each webpage node type is drawn by in the palette, by the meaning it stands for
export const WEBPAGE_NODE_TYPE_ICON_MAP: Readonly<Record<WebpageNodeType, UiIconMeaning>> = Object.freeze({
  [WebpageNodeType.Button]: UiIconMeaning.Button,
  [WebpageNodeType.Column]: UiIconMeaning.Columns,
  [WebpageNodeType.Columns]: UiIconMeaning.Columns,
  [WebpageNodeType.Countdown]: UiIconMeaning.Timer,
  [WebpageNodeType.CustomHtml]: UiIconMeaning.Terminal,
  [WebpageNodeType.Image]: UiIconMeaning.Image,
  [WebpageNodeType.Section]: UiIconMeaning.Section,
  [WebpageNodeType.SurveyInvite]: UiIconMeaning.Survey,
  [WebpageNodeType.Tab]: UiIconMeaning.Tabs,
  [WebpageNodeType.Tabs]: UiIconMeaning.Tabs,
  [WebpageNodeType.Text]: UiIconMeaning.ReadableText,
  [WebpageNodeType.Tooltip]: UiIconMeaning.Info,
  [WebpageNodeType.TypedText]: UiIconMeaning.Keyboard,
  [WebpageNodeType.Video]: UiIconMeaning.Play,
});
// The thickness of the line a drop indicator draws between two children
export const LINE_THICKNESS = 2;
// The palette's categories in the order shown, each with the node types it lists in the order shown. Column and Tab are
// Listed too, though only a Columns or a Tabs slot takes them, so the palette offers each one only where its container
// Is the place
export const WEBPAGE_PALETTE_CATEGORIES: readonly PageBuilderPaletteCategory<WebpageNode>[] = Object.freeze([
  Object.freeze({
    category: "Layout",
    types: Object.freeze([WebpageNodeType.Section, WebpageNodeType.Columns, WebpageNodeType.Column]),
  }),
  Object.freeze({
    category: "Content",
    types: Object.freeze([
      WebpageNodeType.Text,
      WebpageNodeType.Button,
      WebpageNodeType.Image,
      WebpageNodeType.Video,
      WebpageNodeType.CustomHtml,
    ]),
  }),
  Object.freeze({
    category: "Extra",
    types: Object.freeze([
      WebpageNodeType.Countdown,
      WebpageNodeType.Tabs,
      WebpageNodeType.Tab,
      WebpageNodeType.Tooltip,
      WebpageNodeType.TypedText,
    ]),
  }),
  Object.freeze({ category: "Survey", types: Object.freeze([WebpageNodeType.SurveyInvite]) }),
]);
// The pointer and history interaction of the root, whose props are edited when no node is selected
export const ROOT_POINTER = "/root";
export const ROOT_INTERACTION_ID = "content:root";
// The colour a new theme colour starts as, until the colour field changes it
export const DEFAULT_THEME_COLOR = "#000000";
// The stack a new font-stack token starts as, until its field changes it
export const DEFAULT_FONT_STACK = "system-ui, sans-serif";
// The name each breakpoint's override is shown under, where the base is the desktop
export const STYLE_BREAKPOINT_TITLE_MAP = {
  [StyleBreakpoint.Base]: "Desktop",
  [StyleBreakpoint.Mobile]: "Mobile",
  [StyleBreakpoint.Tablet]: "Tablet",
} satisfies Record<StyleBreakpoint, string>;
// The breakpoint each device's edits write their overrides to
export const DEVICE_BREAKPOINT_MAP = {
  [PageBuilderDevice.Desktop]: StyleBreakpoint.Base,
  [PageBuilderDevice.Mobile]: StyleBreakpoint.Mobile,
  [PageBuilderDevice.Tablet]: StyleBreakpoint.Tablet,
} satisfies Record<PageBuilderDevice, StyleBreakpoint>;
// The properties the style panel draws as a colour field, which offers the page's theme colours as swatches
export const STYLE_COLOR_PROPERTIES: readonly StyleProperty[] = ["color", "background-color", "border-color"];
// The properties the style panel draws as a choice of a few values, each value a segment of a toggle group
export const STYLE_CHOICES: Partial<Record<StyleProperty, string[]>> = {
  "align-items": ["flex-start", "center", "flex-end", "stretch"],
  "flex-direction": ["row", "column"],
  "justify-content": ["flex-start", "center", "flex-end", "space-between"],
  "text-align": ["left", "center", "right", "justify"],
};
// The properties the style panel draws as a length, a number with a unit its select offers
export const STYLE_LENGTH_PROPERTIES: readonly StyleProperty[] = [
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "width",
  "height",
  "max-width",
  "min-height",
  "top",
  "right",
  "bottom",
  "left",
  "gap",
  "font-size",
  "letter-spacing",
  "border-width",
  "border-radius",
];
// The units a length's select offers, and the one a number with none is shown in
export const STYLE_LENGTH_UNITS = ["px", "rem", "em", "%", "vw", "dvh"];
// A border is never a share of its box, so its width leaves the percentage out of its unit select and its text
export const STYLE_BORDER_WIDTH_UNITS = STYLE_LENGTH_UNITS.filter((lengthUnit) => lengthUnit !== "%");
export const DEFAULT_LENGTH_UNIT = "px";
// The sectors the style panel groups its properties in, in the order it draws them
export const STYLE_SECTORS = [
  {
    properties: ["display", "flex-direction", "flex-wrap", "justify-content", "align-items", "gap", "float"],
    title: "Layout",
  },
  {
    properties: [
      "margin-top",
      "margin-right",
      "margin-bottom",
      "margin-left",
      "padding-top",
      "padding-right",
      "padding-bottom",
      "padding-left",
    ],
    title: "Spacing",
  },
  { properties: ["width", "height", "max-width", "min-height", "overflow"], title: "Size" },
  { properties: ["position", "top", "right", "bottom", "left", "z-index"], title: "Position" },
  {
    properties: [
      "font-family",
      "font-size",
      "font-weight",
      "font-style",
      "line-height",
      "letter-spacing",
      "text-align",
      "text-decoration",
      "text-transform",
      "color",
    ],
    title: "Typography",
  },
  { properties: ["background-color", "background-image"], title: "Background" },
  { properties: ["border-width", "border-style", "border-color", "border-radius"], title: "Border" },
  { properties: ["opacity", "box-shadow", "transform", "transition", "cursor"], title: "Effects" },
] satisfies { properties: StyleProperty[]; title: string }[];
// The title of the sector an email attribute that no webpage sector names is drawn under, after every sector that holds
// One
export const OTHER_STYLE_SECTOR_TITLE = "Other";
// The accent every box the overlay draws is coloured by, read from the layer's own custom property
const OVERLAY_ACCENT = "var(--ui-accent, currentColor)";
const OVERLAY_HAIRLINE_WIDTH = "0.0625rem";
const OVERLAY_LINE_WIDTH = "0.125rem";
// The frame's document holds only the page's own sheet, so the utilities the rest of the editor is styled with do not
// Reach the layer teleported into it: the layer and each box it draws carry their styles inline
export const OVERLAY_LAYER_STYLE = { inset: "0", pointerEvents: "none", position: "absolute" } as const;
export const OVERLAY_HOVER_STYLE = {
  opacity: "0.5",
  outline: `${OVERLAY_HAIRLINE_WIDTH} solid ${OVERLAY_ACCENT}`,
  position: "absolute",
} as const;
// The name a hovered node's outline carries, set at the outline's top left inside it, so a node at the top of the frame
// Keeps its name
export const OVERLAY_HOVER_LABEL_STYLE = {
  background: OVERLAY_ACCENT,
  color: "var(--ui-background, white)",
  fontSize: "0.75rem",
  lineHeight: "1",
  padding: "0.125rem 0.25rem",
  position: "absolute",
  whiteSpace: "nowrap",
} as const;
export const OVERLAY_DROP_LINE_STYLE = { background: OVERLAY_ACCENT, position: "absolute" } as const;
export const OVERLAY_DROP_OUTLINE_STYLE = {
  border: `${OVERLAY_LINE_WIDTH} dashed ${OVERLAY_ACCENT}`,
  boxSizing: "border-box",
  position: "absolute",
} as const;
export const OVERLAY_SELECTION_STYLE = {
  border: `${OVERLAY_LINE_WIDTH} solid ${OVERLAY_ACCENT}`,
  boxSizing: "border-box",
  outline: `${OVERLAY_HAIRLINE_WIDTH} solid white`,
  position: "absolute",
} as const;
// The prefix a palette item's kind carries when it names a merge field's column rather than a block type, so a click or
// A drag tells the two apart
export const MERGE_FIELD_KIND_PREFIX = "merge-field:";
