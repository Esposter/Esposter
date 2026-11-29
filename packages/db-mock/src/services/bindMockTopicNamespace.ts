import { mockTopicNamespace } from "#src/services/mockTopicNamespace";

// Binds the Topic objects' fake to the `env` a test reads its bindings through. A suite that publishes calls it
// When the module that publishes loads, so a file that never publishes never loads the schema the fake is built on
export const bindMockTopicNamespace = (environment: object): void => {
  Object.assign(environment, { TOPIC: mockTopicNamespace });
};
