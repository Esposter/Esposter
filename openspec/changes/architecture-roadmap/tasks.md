# Roadmap

Open work, each item linking its proposal. Rationale lives in [serialization](../../specs/architecture/serialization/README.md).

## Next

- [ ] [Derived fields](../architecture-derived-fields-program/design.md) — every server-derived column declares its kind once, beside its definition, and that one declaration drives its database maintenance, its write answer, its client prediction and its types, in place of the hand-written count arithmetic, the count-only store and the count lint list. Built as four changes in order, each linked from the program's design. **Done when** every change in the program is archived, and the count lint selectors are gone.

- [ ] [Departure announcement latency](../../specs/architecture/cloudflare-services/design.md) — every departure awaits the room object's `removeMember` before the `leaveRoom` event goes out (`announceRoomMemberDeparture`), so the other members' lists prune the leaver one Durable Object round-trip late. The order is decided and stated in the realtime design: the removal stays first, since it keeps the leaver out of the members the event reaches, and a rejected removal cannot fail the departure. What the design does not yet carry is the cost: measure the added latency of that round-trip, and write the measured figure and how it was taken into the realtime design, so the order is judged on a number and not on the description. **Done when** the realtime design holds a measured latency for the removal-first order and its method, and a changed figure would be the reason to revisit the order
