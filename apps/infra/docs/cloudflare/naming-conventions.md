# Cloudflare Naming Conventions

This document defines the Esposter Cloudflare naming rules: environment first, asset type second, workload third, so every name reads in the same order.

## Resource Name Shape

Every resource that belongs to one environment:

```text
<environment>-<assetType>-<workload>-<purpose>
```

Account-scoped resources belong to no environment, so they drop that token:

```text
<assetType>-<workload>-<purpose>
```

The purpose is the last token, and it is never a number: a Cloudflare bucket, queue or database is one of a set the app names by what it holds, so the name carries that value — a `StorageBucket` value, a kebab-cased `QueueJob`, a database's role. Cloudflare resources are global, so there is no region token; D1 and R2 take the Oceania location hint instead (`CloudflareLocationHint`).

The shape is code, not only prose: `getCloudflareResourceName` and `getCloudflareAccountResourceName` in `packages/db-schema/src/services/cloudflare/` build every environment and account name, and both Pulumi and the Workers call them, so a resource and the code naming it cannot disagree.

## Tokens

| Token      | Meaning                       |
| :--------- | :---------------------------- |
| `esposter` | Esposter application workload |

Environment (`CloudflareEnvironment`):

| Token  | Environment |
| :----- | :---------- |
| `dev`  | Development |
| `prod` | Production  |

Both environments share one account, so the token is always written: a name without one is never production by default.

Asset type (`CloudflareAssetType`):

| Token | Resource          |
| :---- | :---------------- |
| `d1`  | D1 database       |
| `dlq` | dead-letter queue |
| `q`   | queue             |
| `r2`  | R2 bucket         |
| `rtk` | RealtimeKit app   |
| `tok` | API token         |
| `wkr` | Worker script     |

## Examples

| Resource          | Production                                                                                                                                                 | Development                                           |
| :---------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------- |
| R2 bucket         | `prod-r2-esposter-message-assets`                                                                                                                          | `dev-r2-esposter-message-assets`                      |
| D1 database       | `prod-d1-esposter-core`                                                                                                                                    | `dev-d1-esposter-core`                                |
| Queue             | `prod-q-esposter-delete-account`                                                                                                                           | `dev-q-esposter-process-webhook`                      |
| Dead-letter queue | `prod-dlq-esposter-delete-account`                                                                                                                         | `dev-dlq-esposter-process-webhook`                    |
| Worker            | `prod-wkr-esposter-web`                                                                                                                                    | `dev-wkr-esposter-jobs`                               |
| RealtimeKit app   | `prod-rtk-esposter-calls`                                                                                                                                  | `dev-rtk-esposter-calls`                              |
| API token         | `prod-tok-esposter-r2`, `prod-tok-esposter-realtimekit`, `tok-esposter-infra`, `tok-esposter-deploy`, `tok-esposter-backfill`, `tok-esposter-remote-cache` | `dev-tok-esposter-r2`, `dev-tok-esposter-realtimekit` |

The longest name, `prod-dlq-esposter-reconcile-storage-ledger-entry`, is well inside the 63-character limit buckets and queues share.

## API Tokens

An API token is named by the one responsibility it serves, so the dashboard shows which consumer holds it:

- An environment's token is `<environment>-tok-esposter-<responsibility>`, such as `prod-tok-esposter-r2` and `dev-tok-esposter-realtimekit`.
- An account's token is `tok-esposter-<responsibility>`, such as `tok-esposter-infra` and `tok-esposter-deploy`.
- The one hand-made token, `bootstrap`, keeps its name: it creates the others, and nothing renames it.

A token's name is its `AccountToken` resource's logical name, and its file is the camelCase of that name, as every resource's is. An ESC key takes the form `pulumiConfig.esposter-infra:<NAME>` for an account's secret, with `NAME` in SCREAMING_SNAKE_CASE, and `pulumiConfig.esposter-infra:<environment>_<NAME>` for a Worker's secret, where `NAME` is the Worker secret's name in `.github/worker-secrets.json`. The bootstrap token's key is `CLOUDFLARE_BOOTSTRAP_API_TOKEN`, and the backfill token's is `CLOUDFLARE_BACKFILL_API_TOKEN`: the only Cloudflare tokens ESC holds as account secrets. The R2 and RealtimeKit values are the environment's Worker secrets, written from stack outputs. One consumer holds one token, as `.agents/skills/security/references/credentials.md` states.

## Hostnames

Hostnames are not resource names and keep their own shape: `esposter.com`, `assets.esposter.com` and `hosted.esposter.com` in production, and `dev.esposter.com`, `assets.dev.esposter.com` and `hosted.dev.esposter.com` in development.

## Bindings

A binding is the name code reads a resource by, and it is the same in both environments, so no code branches on the environment to reach a resource: the SCREAMING_SNAKE of the purpose — `MESSAGE_ASSETS`, `CORE`, `DELETE_ACCOUNT_QUEUE` — plus `ROOM`, `CALL` and `USER` for the Durable Object namespaces. Only a Wrangler environment block maps a binding to its environment's resource name.

## Pulumi

- The Pulumi logical name is the Cloudflare name, so a preview names the real resource and an alias can never serve a rename.
- One resource per file; the file and its single export are the camelCase of the name (`prod-r2-esposter-message-assets` is `prodR2EsposterMessageAssets.ts`).
- A child resource takes its parent's name with the child's resource type as a suffix (`prodR2EsposterMessageAssetsLifecycle`, `prodQEsposterDeleteAccountConsumer`).
- Each resource's folder is its provider type, under `apps/infra/src/cloudflare/resources/`.
- A zone is named by its domain and takes that name as its logical name, and every resource in it takes the zone as parent. A resource that serves a hostname takes that hostname as its logical name: a DNS record a browser reaches (`www.esposter.com`) and a Workers custom domain, whose file takes the `CustomDomain` suffix so the zone of the same domain keeps the bare name. Every other resource in the zone takes the zone's name with what it is as a suffix (`esposter.com-redirects`, `esposter.com-dnssec`, `esposter.com-spf`), so two records at one DNS name never share a logical name.
