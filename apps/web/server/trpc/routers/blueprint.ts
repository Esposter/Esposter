import type { BlueprintDeployment } from "#shared/models/resource/blueprint/BlueprintDeployment";
import type { ResourceInResource } from "@esposter/db-schema";

import { captureBlueprint } from "#server/services/blueprint/captureBlueprint";
import { deployBlueprint } from "#server/services/blueprint/deployBlueprint";
import { router } from "#server/trpc/index";
import { createResourceProcedures } from "#server/trpc/procedure/resource/createResourceProcedures";
import { getOwnerProcedure } from "#server/trpc/procedure/resource/getOwnerProcedure";
import { standardAuthedProcedure } from "#server/trpc/procedure/standardAuthedProcedure";
import { captureBlueprintInputSchema } from "#shared/models/db/blueprint/CaptureBlueprintInput";
import { deployBlueprintInputSchema } from "#shared/models/db/blueprint/DeployBlueprintInput";
import { McpScope, ResourceType } from "@esposter/db-schema";

export const blueprintRouter = router({
  ...createResourceProcedures(ResourceType.Blueprint),
  // Owner-gated capture reads other resources' content, so ownership of every id is verified in the service
  captureBlueprint: standardAuthedProcedure
    .input(captureBlueprintInputSchema)
    .meta({
      mcp: {
        description:
          "Capture a new blueprint of the given name from the owner's resources, by their ids. Answers the blueprint.",
        scope: McpScope.Resources,
      },
    })
    .mutation<ResourceInResource>(({ ctx, input: { ids, name } }) => captureBlueprint(ctx, ids, name)),
  deployBlueprint: getOwnerProcedure(ResourceType.Blueprint, deployBlueprintInputSchema, "id")
    .meta({
      mcp: {
        description:
          "Deploy a blueprint with its parameter values, which creates the resources it describes. Answers what was deployed.",
        scope: McpScope.Resources,
      },
    })
    .mutation<BlueprintDeployment[]>(({ ctx, input: { parameterValues } }) =>
      deployBlueprint(ctx, ctx.resource.id, parameterValues),
    ),
});
