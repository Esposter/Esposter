// A blob's ETag and its stored JSON come from one download.
// The ETag and the body come off the same response, so the ETag is the one that body was stored under.
// A conditional write over it is refused once a later write replaces the body.
// A blob that is not there has neither.
export interface BlobStateRead {
  etag?: string;
  json?: Buffer;
}
