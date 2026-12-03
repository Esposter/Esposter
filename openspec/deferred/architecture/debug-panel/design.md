# Debug panel and dev fixtures

Two things the [debug channels](../../../specs/architecture/debug-channels/design.md) leave out, each held until something needs it.

## A panel that switches a channel

A development-only panel listing the declared channels with a checkbox each, so a channel is switched without a reload. The address and the store's persistence carry the toggle today, and a reload costs a few seconds. The panel needs a title for each channel, so the set grows an entry shape with a title and a default when it is built.

**Revisit when:** a second package adopts channels, or a channel's overlay is wanted while a state that a reload would lose is on screen.

## Dev fixtures as channels

The starter party of three fragile, strong monsters and the muted volume that a development build gives a new save live in the shared data models, which the server also runs, so they read the build directly and no channel can reach them. They become channels once a client-side seed can be applied to a default save after it is read.

**Revisit when:** a third development-only default appears in a shared model, or the server starts to build default saves in a development environment.
