import type { TMXFrame } from "#src/internal/models/tmx/TMXFrame";
import type { TMXTagName } from "#src/internal/models/tmx/TMXTagName";

export type TMXLayerChildParent = Extract<
  TMXFrame,
  {
    tag:
      | typeof TMXTagName.Chunk
      | typeof TMXTagName.Data
      | typeof TMXTagName.Group
      | typeof TMXTagName.ImageLayer
      | typeof TMXTagName.Layer;
  }
>;
