// A reaction's key in its room: the message it is on and its emoji. Reactions are paged by this key, in its order
export interface RoomReactionKey {
  emojiTag: string;
  messageId: number;
}
