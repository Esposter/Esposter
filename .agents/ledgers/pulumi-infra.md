# Pulumi Infra

One resource per file named after the cloud resource it declares, `protect` on imports, a parent on every resource, outputs over repeated identifiers, and no alias.

| Unit | Notes |
| --- | --- |
| `apps/infra/src/cloudflare/constants/AssetsDevEsposterComHostname.ts`, `apps/infra/src/cloudflare/constants/AssetsEsposterComHostname.ts`, `apps/infra/src/cloudflare/constants/CloudflareLocationHint.ts`, `apps/infra/src/cloudflare/constants/DevJobsWorkerScriptName.ts`, `apps/infra/src/cloudflare/constants/DevWebWorkerScriptName.ts`, `apps/infra/src/cloudflare/constants/EsposterComDomain.ts`, `apps/infra/src/cloudflare/constants/ProdJobsWorkerScriptName.ts`, `apps/infra/src/cloudflare/constants/ProdWebWorkerScriptName.ts`, `apps/infra/src/cloudflare/constants/R2BucketEventNotificationActions.ts`, `apps/infra/src/cloudflare/constants/WwwEsposterComHostname.ts` | the shared constants and the service helper, 10 files |
| `apps/infra/src/cloudflare/resources/botManagements`, `apps/infra/src/cloudflare/resources/d1Databases`, `apps/infra/src/cloudflare/resources/dnsRecords`, `apps/infra/src/cloudflare/resources/queueConsumers` | 28 files; the other resource types, 15 files |
| `apps/infra/src/cloudflare/resources/queues` | 28 files; the R2 bucket set, 36 files |
| `apps/infra/src/cloudflare/resources/r2BucketCors` | 28 files; the R2 bucket set, 36 files |
| `apps/infra/src/cloudflare/resources/r2BucketEventNotifications`, `apps/infra/src/cloudflare/resources/r2BucketLifecycles`, `apps/infra/src/cloudflare/resources/r2Buckets`, `apps/infra/src/cloudflare/resources/rulesets`, `apps/infra/src/cloudflare/resources/workersCustomDomains`, `apps/infra/src/cloudflare/resources/zoneDnssecs`, `apps/infra/src/cloudflare/resources/zones` | the R2 bucket set, 36 files; the other resource types, 15 files |
| `apps/infra/src/cloudflare/services/getR2BucketCorsRules.ts` | the shared constants and the service helper, 10 files |
