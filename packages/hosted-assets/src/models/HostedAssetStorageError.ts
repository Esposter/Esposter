import { InvalidOperationError, Operation } from "@esposter/shared";

// A file whose body arrived whole but that the browser's cache would not keep, so the failure is the browser's
// Storage and not the connection
export class HostedAssetStorageError extends InvalidOperationError {
  constructor(name: string, message: string) {
    super(Operation.Create, name, message);
    this.name = "HostedAssetStorageError";
  }
}
