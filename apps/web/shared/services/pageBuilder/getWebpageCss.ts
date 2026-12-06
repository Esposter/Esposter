import type { WebpageDocument } from "#shared/models/pageBuilder/WebpageDocument";
import type { WebpageNodeDefinition } from "#shared/models/pageBuilder/WebpageNodeDefinition";

import { getTokenCss } from "#shared/services/pageBuilder/getWebpageCss/getTokenCss";
import { getWebpageStyleCss } from "#shared/services/pageBuilder/getWebpageStyleCss";

// The css of a page: its tokens, then each present type contributing its structural css once, in registry order, then
// The rules of its styled nodes. The published render and the canvas both draw the page with it
export const getWebpageCss = (document: WebpageDocument, definitions: WebpageNodeDefinition[]): string => {
  const tokenCss = getTokenCss(document.root.props.tokens);
  const structuralCss = definitions.map((definition) => definition.css).join("\n");

  return [tokenCss, structuralCss, getWebpageStyleCss(document)].filter(Boolean).join("\n");
};
