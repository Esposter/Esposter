import type { GetChildProps } from "#src/internal/util/types/GetChildProps";
import type { GetPropertyPath } from "#src/internal/util/types/GetPropertyPath";
import type { FunctionLike } from "#src/util/types/FunctionLike";
import type { OmitIndexSignature } from "type-fest";

export type GetObjectProps<T, P extends string, D extends unknown[], R extends boolean> = {
  [K in keyof OmitIndexSignature<T> & (number | string)]: K extends `${number}`
    ? never
    : NonNullable<T[K]> extends FunctionLike
      ? never
      : { path: GetPropertyPath<P, `${K}`, R>; value: T[K] } | GetChildProps<T[K], GetPropertyPath<P, `${K}`, R>, D>;
}[keyof OmitIndexSignature<T> & (number | string)];
