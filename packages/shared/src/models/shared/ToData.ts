import type { DeepOptionalUndefined } from "#src/internal/util/types/DeepOptionalUndefined";
import type { DeepOmit } from "#src/util/types/DeepOmit";

export type ToData<T> = DeepOptionalUndefined<DeepOmit<T, "toJSON">>;
