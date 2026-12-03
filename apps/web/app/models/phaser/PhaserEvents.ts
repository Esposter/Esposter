import type { PhaserCommands } from "#src/models/phaser/PhaserCommands";
import type { PhaserNotifications } from "#src/models/phaser/PhaserNotifications";

// The bus's one vocabulary, split by what an emit nobody hears means: a command that is lost is a bug, a notification
// That is lost is nothing
export interface PhaserEvents extends PhaserCommands, PhaserNotifications {}
