# Tasks

## 1. sigv4-malformed-path

- [ ] 1.1 Add a test to `packages/shared/src/services/sigv4/createSigV4Fetch.test.ts` for "A bare percent sign in a path": it sends `https://bucket.example.com/100%` and expects the typed error with no fetch call; seen failing against the `URIError` it throws today.
- [ ] 1.2 Make `getCanonicalRequest` throw the typed error, naming the path, when a segment does not decode; the test from 1.1 passes, and the tests for "A well-formed path is signed as before" still pass.
