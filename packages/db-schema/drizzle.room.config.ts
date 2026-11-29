import { createObjectDrizzleConfig } from "#src/internal/services/createObjectDrizzleConfig";

// The room object's SQLite storage. Its schema and its migrations live here beside each other.
// The realtime Worker migrates from the folder, which `db:gen` writes one object at a time
// (openspec/specs/architecture/cloudflare-services/design.md)
export default createObjectDrizzleConfig("room");
