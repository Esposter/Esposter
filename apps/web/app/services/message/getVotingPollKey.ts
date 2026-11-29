import type { ClientMessage } from "#src/models/message/ClientMessage";

import { ID_SEPARATOR } from "@esposter/shared";

// A message id is only unique within its room, so a poll with a vote out is keyed by its room and its id together
export const getVotingPollKey = ({ id, roomId }: Pick<ClientMessage, "id" | "roomId">) =>
  `${roomId}${ID_SEPARATOR}${id}`;
