import { imageStudioCommand } from "#src/services/imageStudio/commands/imageStudioCommand";
import { runCommand } from "#src/services/timing/runCommand";

await runCommand(imageStudioCommand);
