// The last segment RFC 6901 gives an add that appends to an array
export const APPEND_SEGMENT = "-";
// RFC 6901: empty for the whole document, or segments each led by a slash, where a "~" only ever starts "~0" or "~1"
export const JSON_POINTER_REGEX: RegExp = /^(?:\/(?:[^/~]|~[01])*)*$/u;
