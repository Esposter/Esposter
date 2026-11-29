// Whether the error is a path that does not exist, as a read of a missing file, a listing of a removed one, or a copy
// Of a template the reaper removed reports it
export const checkIsNotFound = (error: unknown): boolean =>
  error instanceof Error && "code" in error && error.code === "ENOENT";
