// The key of a ban row: the room and the banned user, in the order the table's composite key names them
export const getBanRowKey = (roomId: string, userId: string): [string, string] => [roomId, userId];
