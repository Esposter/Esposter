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
  durable_objects: { bindings: { class_name: string; name: string }[] };
  migrations: { new_sqlite_classes: string[]; tag: string }[];
  name: string;
  queues: { producers: { binding: string; queue: string }[] };
  r2_buckets: { binding: string; bucket_name: string }[];
}

describe.each([{ environment: CloudflareEnvironment.Development }, { environment: CloudflareEnvironment.Production }])(
  "the $environment environment of the realtime Worker",
  ({ environment }) => {
    const wrangler = setupWranglerSuite<WranglerEnvironment>(
      resolve(import.meta.dirname, "..", "wrangler.jsonc"),
      environment,
    );

    test("runs as its environment's Worker", () => {
      expect.hasAssertions();

      expect(wrangler.name).toBe(
        getCloudflareResourceName(environment, CloudflareAssetType.Worker, CloudflareWorkerPurpose.Realtime),
      );
    });

    // The queues this Worker sends to: the notification a due todo reminder is sent as, and a room's recount
    test("produces to the notification job's queue and the derived-count job's queue alone", () => {
      expect.hasAssertions();

      expect(wrangler.queues.producers).toStrictEqual(
        [QueueJob.ProcessNotification, QueueJob.ReconcileDerivedCount].map((job) => ({
          binding: QueueJobBindingNameMap[job],
          queue: getCloudflareResourceName(environment, CloudflareAssetType.Queue, job),
        })),
      );
    });

    // The one bucket its code reads, a todo list's content, which a reminder checks before it sends
    test("binds the resource bucket", () => {
      expect.hasAssertions();

      expect(wrangler.r2_buckets).toStrictEqual([
        {
          binding: "RESOURCE_ASSETS",
          bucket_name: getCloudflareResourceName(
            environment,
            CloudflareAssetType.R2Bucket,
            StorageBucket.ResourceAssets,
          ),
        },
      ]);
    });

    // A Worker that is only objects has no cron: its objects wake on their own alarms, and no schedule runs here
    test("holds its objects, each migrated as a SQLite class in its first migration", () => {
      expect.hasAssertions();

      expect(wrangler.durable_objects.bindings).toStrictEqual([
        { class_name: "CallObject", name: "CALL" },
        { class_name: "RoomObject", name: "ROOM" },
        { class_name: "TopicObject", name: "TOPIC" },
        { class_name: "UserObject", name: "USER" },
      ]);
      expect(wrangler.migrations).toStrictEqual([
        { new_sqlite_classes: ["CallObject", "RoomObject", "TopicObject", "UserObject"], tag: "v1" },
      ]);
    });
  },
);
