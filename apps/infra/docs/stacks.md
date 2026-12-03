# Pulumi Stacks

Pulumi stacks are isolated state and configuration records for the same Pulumi program. A stack name does not automatically filter which Cloudflare resources are managed.

## Current State

One unified stack owns all Cloudflare resources in the account. Both development (`dev-*`) and production (`prod-*`) resources are declared together in the Pulumi program.

The stack is named `prod`.

## Secrets

Every secret the stack reads lives in the `esposter-infra/prod` ESC environment, under `pulumiConfig.esposter-infra:<NAME>`, and `Pulumi.prod.yaml` imports it with its `environment:` key. `configuration.requireSecret("<NAME>")` in the program resolves from there.

Add one with:

```sh
pulumi env set esposter-infra/prod pulumiConfig.esposter-infra:<NAME> <value> --secret
```

**Never `pulumi config set --secret`.** That writes the ciphertext into `Pulumi.prod.yaml`, which is tracked in a public repository — publishing the encrypted secret to everybody and betting it on one algorithm, one key, and however long the repository outlives them. Nothing is gained: the stack already reads ESC. `scripts/src/workspace/ci/stackConfig.test.ts` fails the build on any stack file carrying an encrypted value.

## Cloudflare

The Cloudflare provider authenticates as `tok-esposter-infra`, an account token the program makes as an `AccountToken` resource under `apps/infra/src/cloudflare/resources/accountTokens/`. Its value goes to the provider straight from the resource, so no Cloudflare token is typed into ESC. The Deploy workflow's `tok-esposter-deploy` value is written by the program to the `CLOUDFLARE_API_TOKEN` Actions secret the deploy job uses. The one token made by hand is the bootstrap token, which only the token resources read: ESC holds it as `bootstrapToken`, wired to `pulumiConfig.esposter-infra:CLOUDFLARE_BOOTSTRAP_API_TOKEN`. Which consumer holds which token, and why, is `openspec/specs/infra/cloudflare-tokens/design.md`.

The account id is committed as `CLOUDFLARE_ACCOUNT_ID` in `packages/db-schema/src/services/cloudflare/constants.ts`, since it is not a secret. The zone is declared by the program, so no zone id is set.

A token's value a person or a workflow needs is a stack output under `apps/infra/src/cloudflare/outputs/`, and each reaches ESC by its own `pulumi env set`, read from the output and never typed:

```sh
pulumi env set esposter-infra/prod pulumiConfig.esposter-infra:dev_R2_ACCESS_KEY_ID "$(cd apps/infra && pulumi stack output devR2AccessKeyId --show-secrets)" --secret
```

The keys this writes are `<env>_R2_ACCESS_KEY_ID` and `<env>_R2_SECRET_ACCESS_KEY` for an environment's R2 publishers, and `<env>_REALTIMEKIT_API_TOKEN` for its RealtimeKit token, which the realtime Worker and `realtimekit:provision` read. `realtimekit:provision` writes the app id to `<env>_REALTIMEKIT_APP_ID` itself. The backfill token's key is `CLOUDFLARE_BACKFILL_API_TOKEN`, written from the `backfillApiToken` output, and a backfill run loads it as `CLOUDFLARE_API_TOKEN`. The remote cache operator's key is `CLOUDFLARE_REMOTE_CACHE_API_TOKEN`, written from the `remoteCacheApiToken` output and loaded the same way by an operator command of the cache server.

Every environment and account Cloudflare resource name is built by `getCloudflareResourceName` and `getCloudflareAccountResourceName` (`apps/infra/docs/cloudflare/naming-conventions.md`), and a Pulumi logical name is that name. The zone, its DNS records, its rulesets and the Workers custom domains are named from their domain as literals instead, as that page's Pulumi section sets out. A resource applied under a different name previews as a delete and a create, and `protect: true` blocks the delete. Those resources hold data, so the move is the create, cutover and delete sequence on the pulumi-infra migrations page, not an alias.

### First deploy

The web and jobs Workers must exist before a Workers custom domain or a queue consumer can name them, so the first apply is three steps. Queue consumers and Workers custom domains are the two resource types excluded from the first two:

1. `pnpm infra:up` with `--exclude` on the queue consumers and the custom domains. Pulumi creates the zone, its DNS records and rulesets, the R2 buckets, D1 databases, queues, dead-letter queues and bucket notifications.
2. Wrangler deploys the three Workers in that order, `pnpm -C apps/realtime deploy:worker`, `pnpm -C apps/jobs deploy:worker` and `pnpm -C apps/web deploy:worker`, which the deploy job runs on `main` and `ai/queue`.
3. `pnpm infra:up` again without `--exclude`. Pulumi creates the queue consumers, now that the jobs Worker exists, and the custom domains, now that the web Worker does.

Step 1 excludes by URN type, so the exclusion holds for every instance of the type: `--exclude "**cloudflare:index/queueConsumer:QueueConsumer**" --exclude "**cloudflare:index/workersCustomDomain:WorkersCustomDomain**"`.

## Rule Of Thumb

Only run `pulumi up` after reading the preview and confirming the selected stack owns exactly the resources you intend to change.

Never use `pulumi up --skip-preview`. If an update partially succeeds or fails, run `pnpm infra:preview` again before any follow-up apply.
