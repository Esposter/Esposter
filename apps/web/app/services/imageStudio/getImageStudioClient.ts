import { createImageStudioClient } from "#src/services/imageStudio/createImageStudioClient";
import { takeOne } from "@esposter/shared";

const ImageStudioWorker = takeOne(
  Object.values(
    import.meta.glob<new () => Worker>("#src/workers/imageStudio", {
      eager: true,
      import: "default",
      query: "?worker",
    }),
  ),
);
let client: ReturnType<typeof createImageStudioClient> | undefined;

// The worker is made on first use, since a server render loads this module with no Worker to make
export const getImageStudioClient = (): ReturnType<typeof createImageStudioClient> => {
  client ??= createImageStudioClient(new ImageStudioWorker());
  return client;
};
