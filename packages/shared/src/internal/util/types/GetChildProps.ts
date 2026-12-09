import type { GetProperties } from "#src/internal/util/types/GetProperties";

// The props one level down, taken while the depth budget still has a step to spend
export type GetChildProps<T, P extends string, D extends unknown[]> = D extends [unknown, ...infer Rest]
  ? GetProperties<T, P, Rest, false>
  : never;
