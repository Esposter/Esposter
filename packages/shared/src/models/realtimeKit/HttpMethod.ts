// The HTTP methods the RealtimeKit calls make, which the realtime worker and the provisioning script both send
// Share one value set, so it is declared here
export const HttpMethod = { Get: "GET", Patch: "PATCH", Post: "POST" } as const;
export type HttpMethod = (typeof HttpMethod)[keyof typeof HttpMethod];
