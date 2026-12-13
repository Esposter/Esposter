// The one secret-shaped variable a review session's child keeps from the parent's environment, the credential its CLI
// Authenticates with
export const SessionCredential = {
  ClaudeCodeOAuthToken: "CLAUDE_CODE_OAUTH_TOKEN",
  CodexApiKey: "CODEX_API_KEY",
} as const;
export type SessionCredential = (typeof SessionCredential)[keyof typeof SessionCredential];
