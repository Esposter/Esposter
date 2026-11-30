// The type of a join frame's payload on the wire: a first join, or a rejoin with the token a revoke handed back
export const JoinCallPayloadType = { Join: "join", Rejoin: "rejoin" } as const;
export type JoinCallPayloadType = (typeof JoinCallPayloadType)[keyof typeof JoinCallPayloadType];
