# Roadmap

Open work only. The policy for an item that needs a decision is in [its design](./design.md).

## Next

- [ ] 1.1 Decide whether `wrapTransaction` logs a transaction failure its caller already handles, then record the policy in the indexed-db spec and make the handler's comment match it. The code logs every failure that carries a transaction error, and the comment wrongly says only unread failures are logged; the spec's log rule covers only an upgrade's `done`. Verify: the policy is a requirement with a failure-path scenario, and a test named after it is seen failing first, then passing. See [design](./design.md) for the three policies.
