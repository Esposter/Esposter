import type { EngineInterface } from "claude-code";

// The engine's theme row names a light theme with "light" in it, and any other theme reads as dark
export async function readIsLightTheme($: EngineInterface): Promise<boolean> {
  const theme = (await $.config.list()).find(({ key }) => key === "theme");
  return String(theme?.value ?? "").includes("light");
}
