import type { TRPCRouter } from "#server/trpc/routers/index";
import type { DecorateRouterRecord } from "@trpc/server/unstable-core-do-not-import";

import { WebpageEditor } from "#shared/models/webpageEditor/data/WebpageEditor";
import { describe } from "vitest";

// A webpage saved as an empty editor, the state the unlocks a test checks are earned by
export const createSavedWebpage = async (
  caller: DecorateRouterRecord<TRPCRouter["_def"]["procedures"]>,
  name: string,
) => {
  const newResource = await caller.webpage.createResource({ name });
  await caller.webpage.saveResourceContent({
    content: new WebpageEditor(),
    contentVersion: newResource.contentVersion,
    id: newResource.id,
  });
  return newResource;
};

describe.todo("createSavedWebpage");
