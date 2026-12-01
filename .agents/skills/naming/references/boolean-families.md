# Boolean Families

Read when two boolean spellings both look right — a predicate function against a stored flag, or `isPending`
against `isLoading`.

The prefix roster itself is in `SKILL.md`; this page separates the two families that collide.

## `check*` vs `is*` vs `getIs*`

`is*` is a stored boolean; `check*` is a call that returns one. That is what makes callability unambiguous —
`checkIsManageable(...)` is always a call, `isManageable` is always a value.

**`check*` names a predicate, never a function that acts.** A call that changes state and reports whether it did —
`startKitCooldown` starting a cooldown unless one runs, `recordGcgRoundUse` recording a use unless the round has reached its limit —
keeps its verb: a `check*` name on it would read as a question with no side effect and hide the write.

**`getIs*` is not an alternative spelling of `check*`.** A boolean is a derivation, so `get*` reads as if it also
applied, and the family grows unnoticed. It does not apply: `check*` wins for
anything whose call returns a boolean, whatever produces it — a `getIs*`/`getHas*` declarator is a lint error
(`selector-ban/no-restricted-syntax`, `scripts/src/services/oxlint/selectorBan/syntaxes/scriptRestrictedSyntaxes.ts`).

`get*` survives only where the call returns a **function** — a comparator, a middleware factory — and there the
`Is` in the name is the part that is wrong, not the prefix.

One name can be both a field and a predicate parameter, and only the call moves —
`references/names-a-dependency-owns.md` ("One name can be two identifiers").

## `isPending` vs `isLoading`

**`isPending` is a request's in-flight state**, and it keeps that name all the way to the prop that renders it.
The primitives return it (`useMutation`, `useCachedRead`, the pagination composables) and so does the library
beneath them (`authClient.useSession()`), so a consumer binds `:is-pending` with nothing renamed in between.

**`isLoading` is for a wait that is not one request** — a local `ref` covering a parse, a mount, or several calls
a surface treats as one (`StyledWaypoint`, a sheet's first render).

An alias between them (`isPending: isLoading`) means one of the two names is wrong: pick the one that describes
what is actually being waited on.

Per-operation flags follow the `pinia` skill's `is{Operation}Pending` (`references/mutation-actions.md`). **A local flag
naming its verb, such as "isAdmitting" or "isJoining", is `isPending` wherever the surface has only one action that can be in
flight.** The verb earns its place only when there is more than one awaited action, so the name says which is pending:
a row that both admits and dismisses on the server's answer cannot tell the two apart with a single `isPending`. An
optimistic action shows no pending at all, so it never counts towards that. One awaited action, one flag, and it is
`isPending` like everything else.
