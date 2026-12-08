// The one status the page shows at a time: what the device can do, what of the model it still needs, and what the
// Reader can do next
export const ImageStudioStatus = {
  Checking: "Checking",
  Downloading: "Downloading",
  Failed: "Failed",
  Generating: "Generating",
  Loading: "Loading",
  NeedsDownload: "NeedsDownload",
  Ready: "Ready",
  Unavailable: "Unavailable",
  Unsupported: "Unsupported",
} as const;
export type ImageStudioStatus = (typeof ImageStudioStatus)[keyof typeof ImageStudioStatus];
