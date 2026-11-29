import type { EngineInterface } from "claude-code";

// The engine's press slot takes no promise, so a press settles its action here.
// A rejection is shown as a toast, never as a lost error.
/* oxlint-disable-next-line func-style -- A declaration, not an arrow: the hooks module's bundle follows an imported
   helper that takes `$` only into a function declaration */
export async function settlePress(
  $: EngineInterface,
  action: () => Promise<unknown>,
  failure = "The action failed",
): Promise<void> {
  // A synchronous throw from the action is a rejection too, so the toast shows it
  try {
    await action();
  } catch (error) {
    $.ui.toast(`${failure}: ${String(error)}.`);
  }
}
