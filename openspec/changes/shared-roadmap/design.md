# IndexedDB caller-handled transaction failures

`wrapTransaction` attaches a handler to `done` so that a rejection nobody awaits is not unhandled. The handler logs the error when `transaction.error` is set. Every explicit `database.transaction(...)` goes through it, so a caller that awaits `done` in a `try`/`catch` still has its handled failure printed.

The wrapper cannot tell whether a caller reads `done`. A caller can await it later, or never, and the handler runs on the same rejection either way. Logging only unread failures therefore needs information the wrapper does not have.

## Decisions

The choice is between three policies. None is taken yet, because it changes the spec and the comment together.

- **Log every failure that carries a transaction error.** This is the code as it stands. It prints handled failures, so a duplicate-key put in a `try`/`catch` produces a console error the caller already dealt with.
- **Log nothing from the transaction, and leave each failure to its caller.** Rejected as the default: an unread `done` would then be an unhandled rejection with no log, and the handler exists to prevent that.
- **Keep the handler for its unhandled-rejection guard, and log only from the caller that reads nothing.** Not possible without the wrapper knowing whether `done` is read, which the platform does not expose.

Until a policy is chosen, nothing else changes. The comment in `wrapTransaction.ts` is wrong about the logging: it says only unread failures are logged, but the handler logs every failure that carries a transaction error, which is the first policy above. Correcting the comment waits on the policy, which roadmap item 1.1 in `tasks.md` records.

## Key files

| File                                                                 | Role after the change                                       |
| -------------------------------------------------------------------- | ----------------------------------------------------------- |
| `packages/shared/src/internal/services/indexedDb/wrapTransaction.ts` | Logs or stays silent per the chosen policy; comment matches |
| `openspec/specs/shared/indexed-db/design.md`                         | The `done` bullet states the chosen policy                  |
