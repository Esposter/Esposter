import type { EngineInterface } from "claude-code";

// The person's home folder, read from the engine's environment: HOME where it is set, else the Windows profile folder
export async function readHome($: EngineInterface): Promise<string> {
  return (await $.env.get("HOME")) ?? (await $.env.get("USERPROFILE")) ?? "";
}
