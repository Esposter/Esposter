// The type each frame a tab sends up its own user socket carries on the wire
export const UserClientFrameType = { Unwatch: "unwatch", Watch: "watch" } as const;
export type UserClientFrameType = (typeof UserClientFrameType)[keyof typeof UserClientFrameType];
