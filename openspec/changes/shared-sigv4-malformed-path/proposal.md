# SigV4 Malformed Path

A request whose path holds a malformed percent sequence is refused with a typed error that names the path, before any request is sent, instead of a bare `URIError` from the signer.

## Why

The signer decodes each path segment with `decodeURIComponent` before encoding it for the canonical request. A bare `%` in a path, such as `https://bucket.example.com/100%`, makes that call throw a `URIError`, so the signed fetch rejects before any request leaves, with an error that does not say which path failed. The review that found this (`Review 21aabea49db0..fd316b217d72`, finding 1) left it open because the answer is a design choice: a typed error, or signing the path as a literal.

## What changes

- A path whose percent sequences are malformed is refused with a typed error that names the path, and no request is sent for it.
- The signer's canonical path is unchanged for every path that decodes.

## Capabilities

- "sigv4": a request whose path cannot be decoded is refused with a typed error before it is signed or sent.

## Impact

Not BREAKING: no caller catches `URIError` from the signer today, and a caller that did would still see a rejection. The design records why the literal alternative lost.
