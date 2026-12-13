import type { SceneTransform } from "#src/models/SceneTransform";

// A group's transform props, and the user data it marks itself with, which a witness render reads off the group. A
// Group makes its own object, so its isVisible defaults to true and is typed as the non-default literal
export interface SceneGroupProps extends SceneTransform {
  isVisible?: boolean | undefined;
  userData?: Record<string, unknown> | undefined;
}
