import type { Plugin } from "@oxlint/plugins";

import { requireWindowTargetOrigin } from "#src/services/oxlint/postMessage/requireWindowTargetOrigin";
import { definePlugin } from "@oxlint/plugins";

// An oxlint JS plugin enforcing that a message posted to a window names its target origin. The stock rule
// `unicorn/require-post-message-target-origin` is switched off. It reads only the argument count, so it reports a
// Worker's call too, where no origin is taken, and its directives sat on every one of those calls.
//
// `require-window-target-origin` reports a `postMessage` call whose receiver the DOM names as a window, which is
// `window`, `parent`, `top`, `opener` or a `contentWindow`, and that passes no second argument. The names are the
// DOM's own, so no list of the repository's names is kept. `self` is left out, since it is a window in a page and a
// Worker's scope in one.
//
// Gates, against `.agents/skills/oxlint/references/custom-js-plugins.md`: the call recurs across the worker and port
// Sites that carried the stock rule's directives, so it is twice. It needs no types and no second file, and its
// Receiver names come from the DOM, so the roster gate holds. The stock rule takes no option that scopes it, so the
// Stock gate fails. A `no-restricted-syntax` selector spells the receiver and the argument count, but it exempts a
// Spread only with a descendant `:has`, which also exempts a spread inside an argument. This rule reads the argument
// List itself, so `window.postMessage(Math.max(...values))` is reported.
const plugin: Plugin = definePlugin({
  meta: { name: "post-message" },
  rules: { "require-window-target-origin": requireWindowTargetOrigin },
});

export default plugin;
