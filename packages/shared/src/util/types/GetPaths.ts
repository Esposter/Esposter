import type { GetProperties } from "#src/internal/util/types/GetProperties";

export type GetPaths<T> = GetProperties<T>["path"];
