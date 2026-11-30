import type { RoomRoleInMessage } from "@esposter/db-schema";

import { NO_ROLE_POSITION } from "#shared/services/room/rbac/constants";

// The position a member is placed at by their roles, the highest of them, and below every role when they hold none
export const getMemberTopPosition = (roles: Pick<RoomRoleInMessage, "position">[]) =>
  Math.max(NO_ROLE_POSITION, ...roles.map(({ position }) => position));
