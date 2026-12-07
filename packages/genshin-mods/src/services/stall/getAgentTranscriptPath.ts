// A background agent's transcript, which it writes as it runs: under the person's Claude projects folder, in the folder
// Named for the session's root with each character but a letter or a digit made a hyphen, beside the session's own
export const getAgentTranscriptPath = (home: string, root: string, sessionId: string, agentId: string): string =>
  `${home}/.claude/projects/${root.replaceAll(/[^a-zA-Z0-9]/gu, "-")}/${sessionId}/subagents/agent-${agentId}.jsonl`;
