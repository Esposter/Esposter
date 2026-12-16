import type { TMXGroupLayerShared } from "#src/internal/models/tmx/shared/TMXGroupLayerShared";
import type { TMXAttributes } from "#src/internal/models/tmx/TMXAttributes";
import type { TMXFrame } from "#src/internal/models/tmx/TMXFrame";
import type { TMXGroupLayerParsed } from "#src/models/tmx/parsed/TMXGroupLayerParsed";
import type { TMXLayerParsed } from "#src/models/tmx/parsed/TMXLayerParsed";

import { AttributeKind } from "#src/internal/models/tmx/AttributeKind";
import { TMXTagName } from "#src/internal/models/tmx/TMXTagName";
import { readTmxAttributes } from "#src/internal/services/readTmxAttributes";

const groupAttributeKindMap = {
  class: AttributeKind.String,
  id: AttributeKind.RequiredNumber,
  name: AttributeKind.RequiredString,
  offsetx: AttributeKind.Number,
  offsety: AttributeKind.Number,
  opacity: AttributeKind.Number,
  parallaxx: AttributeKind.Number,
  parallaxy: AttributeKind.Number,
  tintcolor: AttributeKind.String,
  visible: AttributeKind.Number,
} as const satisfies Record<Exclude<keyof TMXGroupLayerShared, "type">, AttributeKind>;
const layerAttributeKindMap = {
  ...groupAttributeKindMap,
  color: AttributeKind.String,
  draworder: AttributeKind.String,
  height: AttributeKind.Number,
  locked: AttributeKind.Number,
  width: AttributeKind.Number,
  x: AttributeKind.Number,
  y: AttributeKind.Number,
} as const satisfies Record<
  Exclude<keyof TMXLayerParsed, "chunks" | "data" | "flips" | "image" | "objects" | "properties" | "type">,
  AttributeKind
>;
// A layer or group joins the list its parent keeps, in the order the document gives them, which is the draw order
export const openTmxLayer = (
  layers: (TMXGroupLayerParsed | TMXLayerParsed)[],
  tag: typeof TMXTagName.Group | typeof TMXTagName.ImageLayer | typeof TMXTagName.Layer | typeof TMXTagName.Objectgroup,
  attributes: TMXAttributes,
): TMXFrame => {
  if (tag === TMXTagName.Group) {
    const group: TMXGroupLayerParsed = {
      ...readTmxAttributes(attributes, groupAttributeKindMap),
      layers: [],
      type: tag,
    };
    layers.push(group);
    return { tag, target: group, text: "" };
  }

  const layer: TMXLayerParsed = { ...readTmxAttributes(attributes, layerAttributeKindMap), type: tag };
  layers.push(layer);
  return { tag, target: layer, text: "" };
};
