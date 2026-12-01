// The methods a synchronous statement runs by: a query's rows (`all`, `get`) or its write (`run`)
export const SYNC_EXECUTE_METHODS = new Set(["all", "get", "run"]);
export const JOIN_KINDS = new Set(["cross", "full", "inner", "left", "right"]);
// The statement's own select is its top level, which the walk opens first, so a selection's level is zero
export const SELECT_LEVEL = 0;
