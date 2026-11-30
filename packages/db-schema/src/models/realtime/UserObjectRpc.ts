import type { UserAchievementInAchievementWithRelations } from "#src/models/achievement/UserAchievementInAchievementWithRelations";
import type { PageCursor } from "#src/models/pagination/PageCursor";
import type { ScheduledMessageInUser } from "#src/models/realtime/ScheduledMessageInUser";
import type { ScheduledReminder } from "#src/models/realtime/ScheduledReminder";
import type { ScheduledReminderInput } from "#src/models/realtime/ScheduledReminderInput";
import type { SentMessageInUser } from "#src/models/realtime/SentMessageInUser";
import type { SentMessageInUserInput } from "#src/models/realtime/SentMessageInUserInput";
import type { Topic } from "#src/models/realtime/Topic";
import type { UserEvent } from "#src/models/realtime/UserEvent";
import type { ReconcileTodoRemindersInput } from "#src/models/todoReminder/ReconcileTodoRemindersInput";
import type { UserInAuth } from "#src/schema/auth/usersInAuth";
import type { RoomInMessage } from "#src/schema/message/roomsInMessage";
import type { UserStatusInMessage } from "#src/schema/message/userStatusesInMessage";
import type { UserToRoomInMessage } from "#src/schema/message/usersToRoomsInMessage";
import type { SetNonNullable } from "type-fest";

// The RPC surface of a User object, the one contract its class in the realtime Worker and the web Worker's
// Callers share. A personal event is sent by the write that raised it, and reaches every tab the person has open
export interface UserObjectRpc {
  addJoinedCall: (callSessionId: string) => Promise<void>;
  addReminder: (reminder: ScheduledReminderInput) => Promise<void>;
  addScheduledMessage: (scheduledMessage: { roomId: string; runAt: Date; scheduledId: string }) => Promise<void>;
  addSentMessage: (sentMessage: SentMessageInUserInput) => Promise<void>;
  // A room-list event, sent to every tab the person has open, or to every tab but the sockets carrying `excludeTag`
  broadcastEvent: (event: UserEvent, options?: { excludeTag?: string }) => Promise<void>;
  closeSession: (sessionId: string) => Promise<void>;
  // The reminders and scheduled messages the person holds, as a count of both
  countScheduledMessageJobs: () => Promise<number>;
  // Every store the person's object holds is emptied, and its alarm cleared, when the account is erased
  erase: () => Promise<void>;
  // A topic one of the person's tabs watches changed: every tab watching it hears so, and no other tab does
  invalidate: (topic: Topic) => Promise<void>;
  readJoinedCallIds: () => Promise<string[]>;
  // The reminders and scheduled messages the person holds, soonest first from the cursor, at most `limit` of each kind
  readReminders: (input: { cursor: PageCursor; limit: number }) => Promise<ScheduledReminder[]>;
  readScheduledMessages: (input: { cursor: PageCursor; limit: number }) => Promise<ScheduledMessageInUser[]>;
  // The messages the person sent, newest first from the cursor, at most `limit` of them
  readSentMessages: (input: { cursor: PageCursor; limit: number }) => Promise<SentMessageInUser[]>;
  reconcileTodoReminders: (input: ReconcileTodoRemindersInput) => Promise<void>;
  removeJoinedCall: (callSessionId: string) => Promise<void>;
  // The reminder as its cancel leaves it, a tombstone, or nothing when no live reminder held the id, so a cancel of one
  // That already fired or never existed is told so
  removeReminder: (id: string) => Promise<ScheduledReminder | undefined>;
  // The reminders and scheduled-message index entries the person holds for a room, dropped when they leave it or it is
  // Deleted
  removeRoomScheduledItems: (roomId: string) => Promise<void>;
  removeScheduledMessage: (scheduledId: string) => Promise<void>;
  // The sent messages the person has in a room, by their ids, dropped when those messages are deleted
  removeSentMessages: (input: { messageIds: number[]; roomId: string }) => Promise<void>;
  // Every sent message the person has in a room, dropped when the room is deleted
  removeSentMessagesInRoom: (roomId: string) => Promise<void>;
  replaceSession: (sessionId: string) => Promise<void>;
  // A room a member can see moved to the top of their list, which every tab of theirs hears of
  roomActivity: (room: RoomInMessage) => void;
  updateAchievement: (userAchievements: UserAchievementInAchievementWithRelations[]) => Promise<void>;
  // The owner's user row, which carries the storage total and the version the counter wrote it at
  updateUsage: (user: UserInAuth) => Promise<void>;
  updateUserToRoom: (userToRoom: UserToRoomInMessage) => Promise<void>;
  upsertStatus: (status: SetNonNullable<UserStatusInMessage, "status">) => Promise<void>;
}
