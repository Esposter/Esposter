import { quotePowerShell } from "#src/services/shared/quotePowerShell";
import { withFinalizerAsync } from "@esposter/shared";
import { createTempDirectory, WINDOWS_ANIMESTUDIO_DIRECTORY } from "@esposter/shared-node/cache";
import { execFileSync } from "@esposter/shared-node/child-process";
import { rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const SCRIPT_NAME = "studio.ps1";
// The assemblies a definition is compiled against: the library, its texture decoder, and the runtime's own
const REFERENCED_ASSEMBLIES = [
  "netstandard",
  "System.Collections",
  "System.Memory",
  "System.Private.CoreLib",
  "System.Runtime",
];
// What AnimeStudio's command line does not export, read by its library: C# compiled in PowerShell against it, and the
// Calls made of it, in turn. The library reads its keys beside itself, so the application's base is set to its folder.
// The script is a file, since a command line does not hold a region's
export const runStudioScript = async (definition: string, calls: readonly string[]): Promise<void> => {
  const directory = await createTempDirectory("studio-script-");
  const scriptPath = join(directory, SCRIPT_NAME);
  const script = `
$ErrorActionPreference = 'Stop'
$studio = ${quotePowerShell(join(WINDOWS_ANIMESTUDIO_DIRECTORY, "bin"))}
[AppContext]::SetData('APP_CONTEXT_BASE_DIRECTORY', "$studio/")
Add-Type -Path "$studio/AnimeStudio.dll", "$studio/Texture2DDecoderWrapper.dll"
Set-Location $studio
[Environment]::CurrentDirectory = $studio
Add-Type -IgnoreWarnings -WarningAction SilentlyContinue -ReferencedAssemblies @("$studio/AnimeStudio.dll", "$studio/Texture2DDecoderWrapper.dll", ${REFERENCED_ASSEMBLIES.map((assembly) => quotePowerShell(assembly)).join(", ")}) -TypeDefinition @"
${definition}
"@
${calls.join("\n")}
`;
  await withFinalizerAsync(
    async () => {
      await writeFile(scriptPath, script);
      execFileSync("pwsh", ["-NoProfile", "-File", scriptPath], { encoding: "utf8" });
    },
    () => rm(directory, { force: true, recursive: true }),
  );
};
