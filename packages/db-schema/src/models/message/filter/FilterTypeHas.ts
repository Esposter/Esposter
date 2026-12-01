export const FilterTypeHas = {
  Embed: "Embed",
  File: "File",
  Forward: "Forward",
  Image: "Image",
  Link: "Link",
  Sound: "Sound",
  Video: "Video",
} as const;
export type FilterTypeHas = (typeof FilterTypeHas)[keyof typeof FilterTypeHas];
// Discord's order, which the has-filter menu lists
export const FilterTypeHases = [
  FilterTypeHas.Link,
  FilterTypeHas.Embed,
  FilterTypeHas.File,
  FilterTypeHas.Image,
  FilterTypeHas.Video,
  FilterTypeHas.Sound,
  FilterTypeHas.Forward,
] as const;
