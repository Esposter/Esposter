import { setupWranglerSuite } from "@esposter/db-mock/workers";
import {
  CloudflareAssetType,
  CloudflareEnvironment,
  CloudflareWorkerPurpose,
  getCloudflareResourceName,
  QueueJob,
  QueueJobBindingNameMap,
  StorageBucket,
} from "@esposter/db-schema";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

interface WranglerEnvironment {
  d1_databases: { binding: string; database_id: string; database_name: string }[];
  durable_objects: { bindings: { class_name: string; name: string; script_name: string }[] };
  name: string;
  queues: { producers: { binding: string; queue: string }[] };
  r2_buckets: { bucket_name: string }[];
  triggers: { crons: string[] };
  vars: { CLOUDFLARE_ENVIRONMENT: string };
}

describe.each([{ environment: CloudflareEnvironment.Development }, { environment: CloudflareEnvironment.Production }])(
  "the $environment environment of the jobs Worker",
  ({ environment }) => {
    const wrangler = setupWranglerSuite<WranglerEnvironment>(
      resolve(import.meta.dirname, "..", "wrangler.jsonc"),
      environment,
    );

    // Every job's queue is produced to, since a dead letter is republished to the queue it failed in
    test("produces to every job's queue under its environment's queue name", () => {
      expect.hasAssertions();

      expect(wrangler.queues.producers).toStrictEqual(
        Object.values(QueueJob).map((job) => ({
          binding: QueueJobBindingNameMap[job],
          queue: getCloudflareResourceName(environment, CloudflareAssetType.Queue, job),
        })),
      );
    });

    test("binds every storage bucket", () => {
      expect.hasAssertions();

      expect(wrangler.r2_buckets.map(({ bucket_name }) => bucket_name).toSorted()).toStrictEqual(
        Object.values(StorageBucket)
          .map((bucket) => getCloudflareResourceName(environment, CloudflareAssetType.R2Bucket, bucket))
          .toSorted(),
      );
    });

    test("runs as its environment's Worker, reads its queue names by that environment, and purges on the nightly cron", () => {
      expect.hasAssertions();

      expect(wrangler.name).toBe(
        getCloudflareResourceName(environment, CloudflareAssetType.Worker, CloudflareWorkerPurpose.Jobs),
      );
      expect(wrangler.vars.CLOUDFLARE_ENVIRONMENT).toBe(environment);
      expect(wrangler.triggers.crons).toStrictEqual(["0 3 * * *"]);
    });

    // The objects are the realtime Worker's, reached through its bindings by that Worker's name.
    // So this Worker holds no class or migration of its own
    test("reaches each realtime object through the realtime Worker's name", () => {
      expect.hasAssertions();

      const realtimeWorkerName = getCloudflareResourceName(
        environment,
        CloudflareAssetType.Worker,
        CloudflareWorkerPurpose.Realtime,
      );

      expect(wrangler.durable_objects.bindings).toStrictEqual([
        { class_name: "CallObject", name: "CALL", script_name: realtimeWorkerName },
        { class_name: "RoomObject", name: "ROOM", script_name: realtimeWorkerName },
        { class_name: "TopicObject", name: "TOPIC", script_name: realtimeWorkerName },
        { class_name: "UserObject", name: "USER", script_name: realtimeWorkerName },
      ]);
    });
  },
);
