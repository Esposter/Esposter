import type { GlyphLayer } from "#src/models/hud/GlyphLayer";

// What one jump's loading screen draws: the emblem of the land it goes to, and the tip drawn for it
export interface LoadingScreen {
  description: string;
  emblemLayers: readonly GlyphLayer[];
  title: string;
}
