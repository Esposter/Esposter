// Whether the error is a path that does not exist, as a renewal or a copy of a template the reaper removed reports it
export const checkIsNotFound = (error: unknown): boolean =>
  error instanceof Error && "code" in error && error.code === "ENOENT";
