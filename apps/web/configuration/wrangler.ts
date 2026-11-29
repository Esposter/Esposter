import { Environment } from "#shared/models/environment/Environment";
import { CORE_BINDING } from "@esposter/configuration/constants";

import { CloudflareAssetType } from "../../../packages/db-schema/src/models/cloudflare/CloudflareAssetType.ts";
import { CloudflareDatabaseRole } from "../../../packages/db-schema/src/models/cloudflare/CloudflareDatabaseRole.ts";
import {
  CloudflareEnvironment,
  CloudflareEnvironments,
} from "../../../packages/db-schema/src/models/cloudflare/CloudflareEnvironment.ts";
import { CloudflareWorkerPurpose } from "../../../packages/db-schema/src/models/cloudflare/CloudflareWorkerPurpose.ts";
import { RateLimiterBindings } from "../../../packages/db-schema/src/models/cloudflare/RateLimiterBinding.ts";
import { QueueJobs } from "../../../packages/db-schema/src/models/queue/QueueJob.ts";
import { QueueJobBindingNameMap } from "../../../packages/db-schema/src/models/queue/QueueJobBindingName.ts";
import { StorageBuckets } from "../../../packages/db-schema/src/models/storage/StorageBucket.ts";
import { CloudflareCoreDatabaseIdMap } from "../../../packages/db-schema/src/services/cloudflare/CloudflareCoreDatabaseIdMap.ts";
import {
  CLOUDFLARE_ACCOUNT_ID,
  RATE_LIMITER_DURATION_SECONDS,
} from "../../../packages/db-schema/src/services/cloudflare/constants.ts";
import { getCloudflareResourceName } from "../../../packages/db-schema/src/services/cloudflare/getCloudflareResourceName.ts";
import { RateLimiterNamespaceIdMap } from "../../../packages/db-schema/src/services/cloudflare/RateLimiterNamespaceIdMap.ts";
import { RateLimiterPointsMap } from "../../../packages/db-schema/src/services/cloudflare/RateLimiterPointsMap.ts";
import { getStorageBucketBindingName } from "../../../packages/db-schema/src/services/storage/getStorageBucketBindingName.ts";

// The environment the app's bindings are for: CI sets CLOUDFLARE_ENV by its branch, and without it `nuxt dev` binds the
// Development environment, which Nuxt marks by setting NODE_ENV before it loads this configuration, and a build binds
// Prod. The dev server, the dev seed and the tests' mock database then open one local D1 file, the development
// Database's. Any Other value is a typo that would deploy one environment's bindings under another's name, so it fails
// The build
export const getCloudflareEnvironment = (): CloudflareEnvironment => {
  const value =
    process.env.CLOUDFLARE_ENV ??
    (process.env.NODE_ENV === Environment.Development
      ? CloudflareEnvironment.Development
      : CloudflareEnvironment.Production);
  const environment = CloudflareEnvironments.find((cloudflareEnvironment) => cloudflareEnvironment === value);
  if (!environment)
    // oxlint-disable-next-line error-handling/no-bare-error -- configuration loads before `@esposter/shared` is built
    throw new Error(`CLOUDFLARE_ENV must be one of ${CloudflareEnvironments.join(", ")}, got ${value}`);
  return environment;
};

// One environment's wrangler block. Wrangler does not inherit a binding, or a var, into an `env` block, so each carries
// Its own, and every resource name is the one function both Pulumi and the Workers call for the environment. A
// Binding's Name is the same in both environments, so no code branches on the environment to reach a resource. The vars
// Are the Variables the environment's name fixes; the rest of the web Worker's variables are secrets a deploy uploads
export const getEnvironmentWrangler = (environment: CloudflareEnvironment) => {
  const isDevelopment = environment === CloudflareEnvironment.Development;
  // The realtime Worker exports the objects and runs them: the web Worker calls each across by its name
  const realtimeWorkerName = getCloudflareResourceName(
    environment,
    CloudflareAssetType.Worker,
    CloudflareWorkerPurpose.Realtime,
  );
  return {
    account_id: CLOUDFLARE_ACCOUNT_ID,
    d1_databases: [
      {
        binding: CORE_BINDING,
        database_id: CloudflareCoreDatabaseIdMap[environment],
        database_name: getCloudflareResourceName(
          environment,
          CloudflareAssetType.D1Database,
          CloudflareDatabaseRole.Core,
        ),
      },
    ],
    durable_objects: {
      bindings: [
        { class_name: "CallObject", name: "CALL", script_name: realtimeWorkerName },
        { class_name: "RoomObject", name: "ROOM", script_name: realtimeWorkerName },
        { class_name: "TopicObject", name: "TOPIC", script_name: realtimeWorkerName },
        { class_name: "UserObject", name: "USER", script_name: realtimeWorkerName },
      ],
    },
    name: getCloudflareResourceName(environment, CloudflareAssetType.Worker, CloudflareWorkerPurpose.Web),
    queues: {
      producers: QueueJobs.map((job) => ({
        binding: QueueJobBindingNameMap[job],
        queue: getCloudflareResourceName(environment, CloudflareAssetType.Queue, job),
      })),
    },
    r2_buckets: StorageBuckets.map((bucket) => ({
      binding: getStorageBucketBindingName(bucket),
      bucket_name: getCloudflareResourceName(environment, CloudflareAssetType.R2Bucket, bucket),
    })),
    // One binding per limiter, each in its own namespace, so a limiter's counts never reach another's
    ratelimits: RateLimiterBindings.map((binding) => ({
      name: binding,
      namespace_id: RateLimiterNamespaceIdMap[environment][binding],
      simple: { limit: RateLimiterPointsMap[binding], period: RATE_LIMITER_DURATION_SECONDS } as const,
    })),
    // The addresses come from the build's environment, which CI sets by branch. `nuxt prepare` evaluates this with none
    // Set, and an unset one is left out rather than written as an undefined var
    vars: Object.fromEntries(
      Object.entries({
        APP_ENV: isDevelopment ? Environment.Development : Environment.Production,
        // The auth origin is the app's own origin, so better-auth reads the same address the app is served from
        BASE_URL: process.env.BASE_URL,
        BETTER_AUTH_URL: process.env.BASE_URL,
        CLOUDFLARE_ENVIRONMENT: environment,
        PUBLIC_ASSETS_BASE_URL: process.env.PUBLIC_ASSETS_BASE_URL,
      }).flatMap(([name, value]) => (value === undefined ? [] : [[name, value] as const])),
    ),
  };
};
