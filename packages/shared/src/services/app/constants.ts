export const MAX_READ_LIMIT = 1000;
// oxlint-disable-next-line naming/no-site-name-literal -- the one spelling every other use derives from
export const SITE_NAME = "Esposter";
// What the site says it is, read by the site config, the manifest, the page heads and the GitHub repository
/* oxlint-disable-next-line typescript/no-inferrable-types -- `isolatedDeclarations` demands the annotation a template
   literal would otherwise infer */
export const SITE_DESCRIPTION: string = `${SITE_NAME} is a nice and casual place for posting random things.`;
// The binary byte units, derived rather than written as literals so the relationship between them is the definition.
// Every runtime realm that formats or budgets bytes reads them from here, `apps/web`'s nuxt config included: it imports
// This file by its path, since the barrel there drags the whole runtime graph into config evaluation
export const KIBIBYTE: number = 2 ** 10;
export const MEBIBYTE: number = KIBIBYTE ** 2;
export const GIBIBYTE: number = MEBIBYTE * KIBIBYTE;
// The largest file a request may declare, which upload validation and the presigned upload both hold to
export const MAX_FILE_REQUEST_SIZE: number = 10 * MEBIBYTE;
