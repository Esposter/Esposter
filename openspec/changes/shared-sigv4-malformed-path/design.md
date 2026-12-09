# SigV4 Malformed Path — Design

## Decision

The signer refuses a path whose percent sequences do not decode. It throws a typed error that names the path, and the signed fetch sends nothing for that request.

## Alternatives

- **Sign the segment as a literal.** Keep the raw `%` and encode it: `100%` becomes `100%25`. Rejected. S3 reads a path literally, so the request would still reach R2 as `/100%` and come back as a remote error. The caller would get a network failure with the cause hidden on the server, when the local signer already knows the path is not a valid encoding.
- **Let the `URIError` through.** Rejected. It does not name the path or the call that built it, and a caller cannot tell it from a bug in the signer.

## Where it lives

- `packages/shared/src/internal/services/sigv4/getCanonicalRequest.ts`: the decode of each segment is the one place a malformed sequence throws, so the check belongs where the decode is.
- `packages/shared/src/services/sigv4/createSigV4Fetch.ts`: the error reaches the caller through the fetch's rejection, with no request sent.

## Verification

The regression test is written first and seen failing: a request to `https://bucket.example.com/100%` rejects with the typed error, and the test's fetch stub records no call.
