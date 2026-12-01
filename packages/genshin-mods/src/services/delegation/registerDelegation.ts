import type { EngineInterface, On } from "claude-code";

import { atom, update } from "claude-code";

import type { DelegationCall } from "../../models/DelegationCall";

import { DelegationStep } from "../../models/DelegationStep";
import { AGENT_TOOL, LOOKUP_TOOLS, RESET_TOOLS, SHELL_TOOLS } from "../constants";
import { InitialState } from "../InitialState";
import { getCallStep } from "./getCallStep";
import { getLaunchRefusal } from "./getLaunchRefusal";
import { getNextStreak } from "./getNextStreak";
import { getNudge } from "./getNudge";

const lookupStreakAtom = atom({ key: "lookupStreak", plugin: "genshin-mods" } as const, InitialState.lookupStreak);
// The count is one update, so calls the model sends in one batch each see the count the call before them left.
// The nudge is the count's, and a neutral call earns none.
const countCall = async ($: EngineInterface, call: DelegationCall): Promise<string | undefined> => {
  const step = getCallStep(call);
  if (step === DelegationStep.Neutral) return undefined;
  const streak = await update($, lookupStreakAtom, (value) => getNextStreak(value, step));
  return step === DelegationStep.Lookup ? getNudge(streak) : undefined;
};
// A hook that rejects lets its call through: a guard that blocked on its own failure would block every call after it
const letThrough = <E, R>(_$: EngineInterface, e: E, next: (e: E) => R): R => next(e);

export const registerDelegation = (on: On): void => {
  // An agent launch on any model but haiku is refused before it counts.
  // A nudge rides on the call's own result as context the model reads after it, and never blocks the call.
  // The engine's registration takes a handler: it runs when the hook rejects, and is not a promise.
  // oxlint-disable-next-line selector-ban/no-restricted-syntax -- runtime: a handler, not a promise
  on("tool.call", { tool: [...LOOKUP_TOOLS, ...RESET_TOOLS, ...SHELL_TOOLS] }, async ($, e, next) => {
    const refusal = e.tool === AGENT_TOOL ? getLaunchRefusal(e) : undefined;
    if (refusal !== undefined) return { deny: refusal };
    const nudge = await countCall($, e);
    const result = await next(e);
    return nudge !== undefined && result.deny === undefined
      ? { ...result, context: [...(result.context ?? []), nudge] }
      : result;
  }).catch(letThrough);
};
