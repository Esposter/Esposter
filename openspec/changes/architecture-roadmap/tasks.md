# Roadmap

Open work only. Archived changes are history and nothing rewrites them ([openspec](../../../.agents/skills/openspec/SKILL.md)).

## Decisions

- [ ] 1.1 **Rule how a stale fact in an archived design is corrected.** Review #3664 found that the Key files row for `apps/web/shared/util/environment/constants.ts` in the archived [debug-channels design](../archive/2026-12-03-debug-channels/design.md) says `IS_NUXT_DEVELOPMENT` is "read only by the store", while `apps/web/app/components/Genshin/World.vue` and `apps/web/app/components/Genshin/Index.client.vue` also read it. The live spec of record, [debug channels](../../specs/architecture/debug-channels/design.md), names no reader of the constant, and [environment](../../specs/architecture/environment/design.md) already names the Genshin world's readers. The row was left unedited because the archive is history. Done when the owner rules whether an archived design gets a correction note beside it, a correction in place, or no change, and the openspec skill states that rule.
