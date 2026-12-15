import type { JobsEnvironmentVariables } from "#src/models/environment/JobsEnvironmentVariables";
import type { Rpc } from "@cloudflare/workers-types";
import type {
  CallObjectRpc,
  QueueJobBindingName,
  RoomObjectRpc,
  TopicObjectRpc,
  UserObjectRpc,
} from "@esposter/db-schema";

// The bindings wrangler.jsonc declares, typed once here.
// A queue is bound by its job's SCREAMING_SNAKE name with a `_QUEUE` suffix.
// A bucket is bound by its purpose's name, and each is the same in both environments.
// The realtime objects belong to another Worker.
// Each is typed by the RPC surface that the realtime Worker's class implements.
declare global {
  namespace Cloudflare {
    interface Env extends Record<QueueJobBindingName, Queue> {
      CALL: DurableObjectNamespace<CallObjectRpc & Rpc.DurableObjectBranded>;
      CLICKER_ASSETS: R2Bucket;
      CORE: D1Database;
      GENSHIN_ASSETS: R2Bucket;
      MESSAGE_ASSETS: R2Bucket;
      PUBLIC_APP_ASSETS: R2Bucket;
      PUBLIC_USER_ASSETS: R2Bucket;
      RESOURCE_ASSETS: R2Bucket;
      ROOM: DurableObjectNamespace<RoomObjectRpc & Rpc.DurableObjectBranded>;
      TOPIC: DurableObjectNamespace<Rpc.DurableObjectBranded & TopicObjectRpc>;
      USER: DurableObjectNamespace<Rpc.DurableObjectBranded & UserObjectRpc>;
      USER_ASSETS: R2Bucket;
    }
  }
  namespace NodeJS {
    interface ProcessEnv extends JobsEnvironmentVariables {}
  }
}

export {};
