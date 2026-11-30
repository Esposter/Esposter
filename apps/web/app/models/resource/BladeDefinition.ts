import type { ResourceBladeSlug } from "#src/models/resource/ResourceBladeSlug";
import type { ResourceBladeType } from "#src/models/resource/ResourceBladeType";

export interface BladeDefinition {
  component: Component;
  icon: string;
  // A blade that draws a table owns its own padding and scroll, so the outlet draws it bare
  isBodyBare?: true;
  // The route segment for /resource-explorer/[id]/[[blade]]: a built-in blade's, or one the type declares
  slug: ResourceBladeSlug | ResourceBladeType;
  title: string;
}
