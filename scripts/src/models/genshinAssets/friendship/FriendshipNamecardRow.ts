// A character's namecard as the world reads it: the character it belongs to, the item the namecard is, the Friendship
// Level it unlocks at, and the text id of that item's name
export interface FriendshipNamecardRow {
  characterId: number;
  itemId: number;
  level: number;
  nameTextId: number;
}
