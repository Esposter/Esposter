// Resolved by package specifier rather than by relative path: this is the one consumer of the augmentation that
// Sits outside `packages/`, so only the package's own `exports` map can name it without counting directories
import "@esposter/configuration/types/global.d.ts";
