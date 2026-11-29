# Roadmap

Open work, each item linking its proposal. Rationale lives in [serialization](../../specs/architecture/serialization/README.md).

## Next

- [ ] [Derived fields](../architecture-derived-fields-program/design.md) — every server-derived column declares its kind once, beside its definition, and that one declaration drives its database maintenance, its write answer, its client prediction and its types, in place of the hand-written count arithmetic, the count-only store and the count lint list. Built as four changes in order, each linked from the program's design. **Done when** every change in the program is archived, and the count lint selectors are gone.
- [ ] [Test helper ownership](../test-helper-ownership/proposal.md) — `setupTemporaryDirectory` is written in both `packages/configuration` and `packages/nuxt-security-module`, and both copies hold only a `describe.todo` placeholder. Decide which package owns it, keep one copy or record why two stay, and resolve the placeholders. **Done when** the decision is written in the change's design and the placeholders are gone.
