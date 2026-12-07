import { checkIsObject } from "../checkIsObject";

// The answer of an agent the Agent tool started in the background: its status says so, and its ID names its transcript
export const checkIsAgentLaunch = (value: unknown): value is { agentId: string } =>
  checkIsObject(value) && value.status === "async_launched" && typeof value.agentId === "string";
