import type { Layout } from "vue-editor-layout-headless";

import { EmailContentKey } from "#src/models/emailEditor/EmailContentKey";
import { EmailView } from "#src/models/pageBuilder/EmailView";
import {
  DOCKED_REGION_PRESENTATION_MAP,
  SIDE_REGION_PRESENTATION_MAP,
  SIDE_REGION_SIZE,
} from "#src/services/editor/constants";
import {
  PAGE_BUILDER_PANEL_ID_MAP,
  PAGE_BUILDER_PANEL_NAME_MAP,
  PAGE_BUILDER_REGION_ID_MAP,
  PAGE_BUILDER_SELECTION_KIND_MAP,
} from "#src/services/pageBuilder/pageBuilderLayout";
import { RegionEdge, RegionOpening } from "vue-editor-layout-headless";

// The bar is one row as tall as its preview text field, which stacks a label, an input and a counter. A narrow window
// Scrolls the row sideways, so the bar is held at that one size and its handle has nothing to move
const EMAIL_BAR_SIZE = 112;
const BAR_SIZE = { defaultSize: EMAIL_BAR_SIZE, maximumSize: EMAIL_BAR_SIZE, minimumSize: EMAIL_BAR_SIZE };
// The blocks region holds the layers tree as its structure tab, so a text edit's end shows that tab before it returns
// Focus to the tree. The ids are named here, so the editor's reveal and the layout name the same panel
export const EMAIL_BLOCKS_REGION_ID = PAGE_BUILDER_REGION_ID_MAP.Blocks;
export const EMAIL_STRUCTURE_PANEL_ID = "structure";
// The email's arrangement: the bar over the canvas, the blocks at the start and the inspector at the end. The blocks
// And the inspector are drawn in Design alone, so Preview shows the compiled message with nothing editing beside it.
// With nothing selected the inspector asks for a selection and offers the email's settings beside that request
export const emailLayout: Layout = {
  canvasId: "canvas",
  panels: [
    {
      condition: {},
      id: PAGE_BUILDER_PANEL_ID_MAP.Bar,
      regionId: PAGE_BUILDER_REGION_ID_MAP.Bar,
      selectionKindContentKeyMap: {},
      wildcardContentKey: EmailContentKey.Bar,
    },
    {
      condition: { modes: [EmailView.Design] },
      id: "blocks",
      regionId: EMAIL_BLOCKS_REGION_ID,
      selectionKindContentKeyMap: {},
      wildcardContentKey: EmailContentKey.Palette,
    },
    {
      condition: { modes: [EmailView.Design] },
      id: EMAIL_STRUCTURE_PANEL_ID,
      regionId: EMAIL_BLOCKS_REGION_ID,
      selectionKindContentKeyMap: {},
      wildcardContentKey: EmailContentKey.Layers,
    },
    {
      condition: { modes: [EmailView.Design], selectionKinds: [PAGE_BUILDER_SELECTION_KIND_MAP.Nothing] },
      id: "prompt",
      regionId: PAGE_BUILDER_REGION_ID_MAP.Inspector,
      selectionKindContentKeyMap: {},
      wildcardContentKey: EmailContentKey.Prompt,
    },
    {
      condition: { modes: [EmailView.Design], selectionKinds: [PAGE_BUILDER_SELECTION_KIND_MAP.Nothing] },
      id: "settings",
      regionId: PAGE_BUILDER_REGION_ID_MAP.Inspector,
      selectionKindContentKeyMap: {},
      wildcardContentKey: EmailContentKey.Content,
    },
    {
      condition: { modes: [EmailView.Design], selectionKinds: [PAGE_BUILDER_SELECTION_KIND_MAP.Node] },
      id: "content",
      regionId: PAGE_BUILDER_REGION_ID_MAP.Inspector,
      selectionKindContentKeyMap: {},
      wildcardContentKey: EmailContentKey.Content,
    },
    {
      condition: { modes: [EmailView.Design], selectionKinds: [PAGE_BUILDER_SELECTION_KIND_MAP.Node] },
      id: "style",
      regionId: PAGE_BUILDER_REGION_ID_MAP.Inspector,
      selectionKindContentKeyMap: {},
      wildcardContentKey: EmailContentKey.Style,
    },
  ],
  regions: [
    {
      ...BAR_SIZE,
      edge: RegionEdge.Top,
      id: PAGE_BUILDER_REGION_ID_MAP.Bar,
      opening: RegionOpening.WithContent,
      sizeClassEdgeMap: {},
      sizeClassPresentationMap: DOCKED_REGION_PRESENTATION_MAP,
    },
    {
      ...SIDE_REGION_SIZE,
      edge: RegionEdge.Start,
      id: EMAIL_BLOCKS_REGION_ID,
      opening: RegionOpening.OnDemand,
      sizeClassEdgeMap: {},
      sizeClassPresentationMap: SIDE_REGION_PRESENTATION_MAP,
    },
    {
      ...SIDE_REGION_SIZE,
      edge: RegionEdge.End,
      id: PAGE_BUILDER_REGION_ID_MAP.Inspector,
      opening: RegionOpening.WithContent,
      sizeClassEdgeMap: {},
      sizeClassPresentationMap: SIDE_REGION_PRESENTATION_MAP,
    },
  ],
};
// The name each region is announced by, and each panel's tab is labelled by. A panel with no tab of its own is named
// Too
export const emailRegionNameMap: Record<string, string> = {
  bar: "Email bar",
  [EMAIL_BLOCKS_REGION_ID]: "Blocks",
  inspector: "Inspector",
};
export const emailPanelNameMap: Record<string, string> = {
  bar: "Email bar",
  blocks: "Blocks",
  content: PAGE_BUILDER_PANEL_NAME_MAP[PAGE_BUILDER_PANEL_ID_MAP.Content],
  [EMAIL_STRUCTURE_PANEL_ID]: "Structure",
  prompt: "Nothing selected",
  settings: "Settings",
  style: PAGE_BUILDER_PANEL_NAME_MAP[PAGE_BUILDER_PANEL_ID_MAP.Style],
};
