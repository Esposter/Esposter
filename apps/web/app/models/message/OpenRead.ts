import type { MessageEvents } from "#shared/models/message/events/MessageEvents";
import type { ClientMessage } from "#src/models/message/ClientMessage";

export interface OpenRead {
  deletedIds: Set<ClientMessage["id"]>;
  roomId: ClientMessage["roomId"];
  updates: MessageEvents["updateMessage"][0][0][];
}
