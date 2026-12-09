// The folder names the layer-placement rule gives a layer, each holding one kind of file
export const LayerFolderName = {
  Composables: "composables",
  Models: "models",
  Services: "services",
  Store: "store",
  Util: "util",
} as const;
export type LayerFolderName = (typeof LayerFolderName)[keyof typeof LayerFolderName];
