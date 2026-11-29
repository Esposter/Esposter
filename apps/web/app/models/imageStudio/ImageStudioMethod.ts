export const ImageStudioMethod = { Cancel: "cancel", Generate: "generate", Load: "load" } as const;
export type ImageStudioMethod = (typeof ImageStudioMethod)[keyof typeof ImageStudioMethod];
