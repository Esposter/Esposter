# Vize probe decisions

## Why

The vize rule probe's table was decided at one state and archived at another. Its decision column at the probe's
last open state read "adopt after a fix" for 21 rules that have hits, each to be named once its sites are fixed in a
rollout the tasks give. The archive move rewrote those 21 rows to "reject", with new reasons, and rewrote the matching
rollout tasks to say they are rejected. The archive commit does not record that any decision changed, so no reader can
tell which decision the owner made.

## What Changes

For each of the 21 rows, whether the "reject" in the archive stands or the "adopt after a fix" the probe recorded does is
decided, by the recommended option: the reject stands for 20 rows, and `vue/no-v-html` is deferred to its own page. The
change carries no spec delta. The decision is recorded in `design.md`, and no rollout is left open, so `tasks.md` holds
only the decision.
