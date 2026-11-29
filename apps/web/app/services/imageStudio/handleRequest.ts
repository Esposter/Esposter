import type { ImageStudioQueuedRequest } from "#src/models/imageStudio/ImageStudioQueuedRequest";

import { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import { generate } from "#src/services/imageStudio/generate";
import { load } from "#src/services/imageStudio/load";
import { getSynchronizedFunction } from "@esposter/shared";

export const handleRequest = getSynchronizedFunction(async (request: ImageStudioQueuedRequest) => {
  if (request.method === ImageStudioMethod.Load) await load(request);
  else await generate(request);
});
