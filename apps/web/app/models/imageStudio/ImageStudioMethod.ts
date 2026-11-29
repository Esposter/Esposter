// The requests the image studio worker takes, each named by the method it runs
export const ImageStudioMethod = { Generate: "generate", Load: "load" } as const;
export type ImageStudioMethod = (typeof ImageStudioMethod)[keyof typeof ImageStudioMethod];
