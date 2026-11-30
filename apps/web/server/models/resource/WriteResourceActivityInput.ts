import type { ResourceActivityInResource, ResourceInResource } from "@esposter/db-schema";

// The payload fields are per activity type — a Renamed carries oldName/newName, a Published carries
// `publishVersion` — so every one of them is optional. Who wrote it is read off the context, never passed
export interface WriteResourceActivityInput
  extends
    Partial<Pick<ResourceActivityInResource, "newName" | "oldName" | "publishVersion">>,
    Pick<ResourceActivityInResource, "resourceActivityType"> {
  resourceId: ResourceInResource["id"];
}
