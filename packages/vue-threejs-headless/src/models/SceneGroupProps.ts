import type { SceneTransform } from "#src/models/SceneTransform";

// A group's transform props, and the user data it marks itself with, which a witness render reads off the group
export interface SceneGroupProps extends SceneTransform {
  userData?: Record<string, unknown> | undefined;
}
