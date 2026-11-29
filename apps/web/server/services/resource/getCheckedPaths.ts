import type { JsonPatchOperation } from "@esposter/shared";

import { exhaustiveGuard, JsonPatchOperationType } from "@esposter/shared";

// The paths an operation changes or takes a value from; a test only compares, so it may read anywhere
export const getCheckedPaths = (operation: JsonPatchOperation) => {
  switch (operation.op) {
    case JsonPatchOperationType.Add:
    case JsonPatchOperationType.Remove:
    case JsonPatchOperationType.Replace:
      return [operation.path];
    case JsonPatchOperationType.Copy:
    case JsonPatchOperationType.Move:
      return [operation.from, operation.path];
    case JsonPatchOperationType.Test:
      return [];
    default:
      return exhaustiveGuard(operation);
  }
};
