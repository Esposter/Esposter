import type { GetChildProps } from "#src/internal/util/types/GetChildProps";
import type { GetPropertyPath } from "#src/internal/util/types/GetPropertyPath";

export type GetArrayProps<T extends unknown[], P extends string, D extends unknown[], R extends boolean> =
  | { path: GetPropertyPath<P, "length", R>; value: T["length"] }
  | GetChildProps<T[number], R extends true ? `${P}[number]` : `${P}.[number]`, D>;
