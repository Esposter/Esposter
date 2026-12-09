import type { SigV4Credentials } from "#src/internal/models/sigv4/SigV4Credentials";
import type { SigV4Request } from "#src/internal/models/sigv4/SigV4Request";

import {
  MAX_PRESIGNED_URL_EXPIRES_MS,
  SIGV4_ALGORITHM,
  SIGV4_DATE_HEADER,
  UNSIGNED_PAYLOAD,
} from "#src/internal/services/sigv4/constants";
import { getAmzDate } from "#src/internal/services/sigv4/getAmzDate";
import { getCanonicalRequest } from "#src/internal/services/sigv4/getCanonicalRequest";
import { getCredentialScope } from "#src/internal/services/sigv4/getCredentialScope";
import { getSignedHeaders } from "#src/internal/services/sigv4/getSignedHeaders";
import { getSigV4Signature } from "#src/internal/services/sigv4/getSigV4Signature";
import { InvalidOperationError } from "#src/models/error/InvalidOperationError";
import { Operation } from "#src/models/shared/Operation";

// A URL carrying its own SigV4 signature in the query, good for `expiresInMs` from now, so a browser can send the
// Request with no credentials of its own. The headers given are signed, so the request must send them with those
// Values; the payload is unsigned
export const presignSigV4Url = async (
  credentials: SigV4Credentials,
  {
    expiresInMs,
    headers: headersInit,
    method,
    signedAt = new Date(),
    url: urlInput,
  }: { expiresInMs: number } & SigV4Request,
): Promise<string> => {
  const expiresInSeconds = Math.floor(expiresInMs / 1000);
  // Stated as the range it accepts, so a NaN, which fails every comparison, is refused rather than passed
  const isExpiryInRange = expiresInSeconds >= 1 && expiresInMs <= MAX_PRESIGNED_URL_EXPIRES_MS;
  if (!isExpiryInRange)
    throw new InvalidOperationError(
      Operation.Create,
      "presigned url",
      `expires in ${expiresInMs} ms, outside 1 s to ${MAX_PRESIGNED_URL_EXPIRES_MS} ms`,
    );
  const url = new URL(urlInput);
  const headers = new Headers(headersInit);
  const amzDate = getAmzDate(signedAt);
  url.searchParams.set("X-Amz-Algorithm", SIGV4_ALGORITHM);
  url.searchParams.set("X-Amz-Credential", `${credentials.accessKeyId}/${getCredentialScope(credentials, amzDate)}`);
  url.searchParams.set(SIGV4_DATE_HEADER, amzDate);
  url.searchParams.set("X-Amz-Expires", String(expiresInSeconds));
  url.searchParams.set("X-Amz-SignedHeaders", getSignedHeaders(headers).join(";"));
  const { canonicalQuery, canonicalRequest } = getCanonicalRequest(method, url, headers, UNSIGNED_PAYLOAD);
  // The query is sent as it was signed: `URL` would write a space as `+` and leave `*` bare, which a server reading the
  // Query back by RFC 3986 signs differently
  url.search = `${canonicalQuery}&X-Amz-Signature=${await getSigV4Signature(credentials, amzDate, canonicalRequest)}`;
  return url.toString();
};
