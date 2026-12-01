// The bits run by category, the text-channel permissions first and Administrator last, as
// `openspec/specs/esbabbler/rbac/design.md` orders them.
// Adding one mid-list renumbers the bits after it, since a stored bitfield is read as the current shape.
// What each bit grants is said once, on the screen that grants it, by
// `apps/web/app/services/message/room/role/RoomPermissionDefinitionMap.ts`.
export const RoomPermission = {
  // `permissions` is a signed 64-bit bigint, so bit 62 is the highest bit the list can grow to
  Administrator: 1n << 14n,
  BanMembers: 1n << 8n,
  KickMembers: 1n << 7n,
  ManageDisplayNames: 1n << 11n,
  ManageEmojis: 1n << 13n,
  ManageInvites: 1n << 6n,
  ManageMessages: 1n << 2n,
  ManageRoles: 1n << 5n,
  ManageRoom: 1n << 4n,
  ManageWebhooks: 1n << 12n,
  MentionEveryone: 1n << 3n,
  MoveMembers: 1n << 10n,
  MuteMembers: 1n << 9n,
  ReadMessages: 1n << 0n,
  SendMessages: 1n << 1n,
} as const;
// The order the list shows the permissions in, which is the bit order, so a new bit goes in here at its place too
export const RoomPermissionNames = [
  "ReadMessages",
  "SendMessages",
  "ManageMessages",
  "MentionEveryone",
  "ManageRoom",
  "ManageRoles",
  "ManageInvites",
  "KickMembers",
  "BanMembers",
  "MuteMembers",
  "MoveMembers",
  "ManageDisplayNames",
  "ManageWebhooks",
  "ManageEmojis",
  "Administrator",
] as const satisfies readonly (keyof typeof RoomPermission)[];

export type RoomPermission = (typeof RoomPermission)[keyof typeof RoomPermission];
