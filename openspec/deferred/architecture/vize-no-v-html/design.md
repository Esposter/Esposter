# Vize rule: no raw HTML binding

Enabling vize's `vue/no-v-html`, which flags every `v-html` binding, so each one is reviewed for the markup it renders.

It is a dozens-of-hits rule. Some `v-html` sources are not sanitiser outputs, so the fix for each is a security change, not a lint fix: a source that is not sanitised has to be sanitised or replaced by a text or component binding, and that decides what the markup can do.

## Why deferred

The rule's fix waits on the security change that makes every `v-html` source a sanitiser output, which the security skill owns. Until that change is designed, a per-site edit would either sanitise a source the design has not chosen to trust or replace markup the design has not chosen to drop. The [vize probe decisions](../../../changes/archive/2026-12-10-architecture-vize-probe-decisions/design.md) hold the row and the reason it stays out.

## Revisit when

The security change for the `v-html` sources is designed as a change in `openspec/changes/`. The rule is then named in `vite/vueOptions.ts` in that change's rollout, after its sites pass `pnpm exec vize lint "**/*.vue"`.
