import type { SelectorBanList } from "#src/models/oxlint/selectorBan/SelectorBanList";

import { TEST_FILE_PATTERNS, VUE_PACKAGES } from "#src/services/oxlint/selectorBan/constants";

const BUS_LISTENER_CALL =
  "CallExpression:matches([callee.name='usePhaserListener'], [callee.object.name='phaserEventEmitter'][callee.property.name=/^(on|once)$/])";
const LISTENER_FUNCTION = ":matches(ArrowFunctionExpression, FunctionExpression)";
const REF_ASSIGNMENT = "AssignmentExpression[left.property.name='value']";
// A listener on the Phaser event bus that sets a ref in its own body: state a screen shows is held by the store whose
// Action causes it, and the action sets it, so the screen appears whether or not a listener is mounted when the event
// Is emitted. An emit nobody hears returns false and nothing else, which is how a dialog never opened. A listener that
// Commands a Phaser object — `onNextTick(() => engine.setPosition(...))` — holds its writes one function deeper and is
// Out of reach of this selector, since it is the bus doing the job a store cannot.
export const RESTRICTED_LISTENER_SYNTAXES: SelectorBanList = {
  bans: [
    {
      message:
        "Set the ref in the store action that causes the event, not in a bus listener: a listener that is not mounted when the event is emitted leaves the state unset and nothing reports it. See the store-owned-ui-state page.",
      selector: `${BUS_LISTENER_CALL} > ${LISTENER_FUNCTION} > BlockStatement > ExpressionStatement > ${REF_ASSIGNMENT}, ${BUS_LISTENER_CALL} > ${LISTENER_FUNCTION} > ${REF_ASSIGNMENT}`,
    },
  ],
  excludeFiles: [...TEST_FILE_PATTERNS, "**/*.d.ts"],
  files: [`${VUE_PACKAGES}/**/app/**/*.vue`, `${VUE_PACKAGES}/**/app/**/*.ts`],
};
