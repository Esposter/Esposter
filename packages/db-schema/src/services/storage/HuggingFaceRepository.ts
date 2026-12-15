/* oxlint-disable naming/no-site-name-literal -- runtime: the Nuxt configuration loads this file before any package is
   built, so it cannot import `SITE_NAME` */
// The Hugging Face model repository the image studio's model and runtime files are served from, one copy for every
// Environment: the weights are public, the same in each, and far past what the free R2 tier holds
export const IMAGE_STUDIO_REPOSITORY = "Esposter/image-studio";
// The url a repository's files resolve under, to which a file's path is joined. The branch is `main`, and every path is
// Named by the hash of its bytes, so a path never changes what it serves
export const getHuggingFaceOrigin = (repository: string): string => `https://huggingface.co/${repository}/resolve/main`;
export const IMAGE_STUDIO_ORIGIN: string = getHuggingFaceOrigin(IMAGE_STUDIO_REPOSITORY);
