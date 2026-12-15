import { REVOKED_SESSION_PREFIX } from "#src/services/durableObject/constants";

// The storage key a session's revoke is recorded under on the object that holds the session's sockets
export const getRevokedSessionKey = (sessionId: string) => `${REVOKED_SESSION_PREFIX}${sessionId}`;
