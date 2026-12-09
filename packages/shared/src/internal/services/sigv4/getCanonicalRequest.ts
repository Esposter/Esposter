import { SIGV4_HOST_HEADER } from "#src/internal/services/sigv4/constants";
import { encodeSigV4Component } from "#src/internal/services/sigv4/encodeSigV4Component";
import { getSignedHeaders } from "#src/internal/services/sigv4/getSignedHeaders";
import { compareText } from "#src/util/text/compareText";

// SigV4's canonical request, its query and the names of the headers it signs. S3 signs a path as it is: each segment is
// Decoded from the URL and encoded once, never normalised. The query is sorted by encoded name, then value, and every
// Header the request carries is signed with its value trimmed and its runs of spaces collapsed, the host among them
export const getCanonicalRequest = (
  method: string,
  url: URL,
  headers: Headers,
  payloadHash: string,
): { canonicalQuery: string; canonicalRequest: string; signedHeaders: string } => {
  const canonicalUri = url.pathname
    .split("/")
    .map((segment) => encodeSigV4Component(decodeURIComponent(segment)))
    .join("/");
  const canonicalQuery = Array.from(
    url.searchParams,
    ([name, value]) => [encodeSigV4Component(name), encodeSigV4Component(value)] as const,
  )
    .toSorted(([firstName, firstValue], [secondName, secondValue]) =>
      firstName === secondName ? compareText(firstValue, secondValue) : compareText(firstName, secondName),
    )
    .map(([name, value]) => `${name}=${value}`)
    .join("&");
  const signedHeaderNames = getSignedHeaders(headers);
  const signedHeaders = signedHeaderNames.join(";");
  return {
    canonicalQuery,
    canonicalRequest: [
      method.toUpperCase(),
      canonicalUri,
      canonicalQuery,
      signedHeaderNames
        .map(
          (name) =>
            `${name}:${name === SIGV4_HOST_HEADER ? url.host : (headers.get(name) ?? "").trim().replaceAll(/\s+/gu, " ")}\n`,
        )
        .join(""),
      signedHeaders,
      payloadHash,
    ].join("\n"),
    signedHeaders,
  };
};
