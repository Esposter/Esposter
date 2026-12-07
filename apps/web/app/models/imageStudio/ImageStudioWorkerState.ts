import type { ImageStudioLoadedModel } from "#src/models/imageStudio/ImageStudioLoadedModel";
import type { ImageStudioLoraFeeds } from "#src/models/imageStudio/ImageStudioLoraFeeds";
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";

export interface ImageStudioWorkerState {
  // The generations running, by their request id, so a cancel reaches the one it names
  generations: Map<number, AbortController>;
  // The files the last load named, which a generation creates its sessions from again once a device has lost them
  loadedFiles?: ImageStudioSessionFiles | undefined;
  loadedModel?: ImageStudioLoadedModel | undefined;
  // The LoRA feeds of the last generation, and the files and strengths they were combined from
  loraFeeds?: ({ key: string } & ImageStudioLoraFeeds) | undefined;
  // Settles once the last load or generation has answered, which the next one waits on
  queue: Promise<void>;
}
