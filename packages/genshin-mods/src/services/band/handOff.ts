import type { EngineInterface } from "claude-code";

import { atom, update } from "claude-code";

import { InitialState } from "../InitialState";
import { relay } from "./relay";
import { settlePress } from "./settlePress";

const isHandingOffAtom = atom({ key: "isHandingOff", plugin: "genshin-mods" } as const, InitialState.isHandingOff);
// The relay is settled rather than awaited, so a clear or submit that rejects still brings the buttons back
export async function handOff($: EngineInterface): Promise<void> {
  await update($, isHandingOffAtom, () => true);
  await settlePress($, () => relay($), "The handoff failed");
  await update($, isHandingOffAtom, () => false);
}
