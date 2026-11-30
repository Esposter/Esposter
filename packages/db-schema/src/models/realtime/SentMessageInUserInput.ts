import type { SentMessageInUser } from "#src/models/realtime/SentMessageInUser";
import type { Except } from "type-fest";

// What a write names of a sent message: every column but its version, which the database raises
export type SentMessageInUserInput = Except<SentMessageInUser, "version">;
