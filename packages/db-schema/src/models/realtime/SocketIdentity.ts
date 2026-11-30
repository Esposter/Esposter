export interface SocketIdentity {
  deviceId: string;
  // The session's expiry in epoch milliseconds, so an object stops writing to a socket its session no longer covers
  sessionExpiresAt: number;
  sessionId: string;
  userId: string;
}
