import type { EngineInterface } from "claude-code";

import { atom, update } from "claude-code";

import { InitialState } from "../InitialState";
import { relay } from "./relay";
import { settlePress } from "./settlePress";

const isHandingOffAtom = atom({ key: "isHandingOff", plugin: "genshin-mods" } as const, InitialState.isHandingOff);
// The relay is settled rather than awaited, so a clear or submit that rejects still brings the buttons back
/* oxlint-disable-next-line func-style -- A declaration, not an arrow: the hooks module's bundle follows an imported
   helper that takes `$` only into a function declaration */
export async function handOff($: EngineInterface): Promise<void> {
  await update($, isHandingOffAtom, () => true);
  await settlePress($, () => relay($), "The handoff failed");
  await update($, isHandingOffAtom, () => false);
}
