// How AnimeStudio writes an object it exports: its fields as JSON where the blocks' type data names them, its
// Serialized Bytes as they are, or its Unity YAML (`Convert`), which for an animation clip carries its ACL-compressed
// Curves decoded
export const AnimeStudioExportType = { Convert: "Convert", Json: "JSON", Raw: "Raw" } as const;
export type AnimeStudioExportType = (typeof AnimeStudioExportType)[keyof typeof AnimeStudioExportType];
