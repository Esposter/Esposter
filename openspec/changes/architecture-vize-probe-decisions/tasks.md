# Tasks

Open work only. The conflict and the two records the owner may choose are in [the design](./design.md).

## Next

- [ ] 1.1 Decide, for each of the 21 rows listed in the design, whether its archived "reject" stands or its recorded "adopt after a fix" does. Record the choice in the archived probe table, in the same commit that records it, and name the choice's reason beside it. Verified by the probe command listing no rule the table leaves undecided.
- [ ] 1.2 For each row the owner keeps as "adopt after a fix", add its rollout to the family task it belonged to in the archived change, or to a rollout of its own, so the build loop takes it. Verified by each such rule being named in `vite/vueOptions.ts` only after its sites pass `pnpm exec vize lint "**/*.vue"`.
