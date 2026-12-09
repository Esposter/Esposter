# Stall watch

Part of [Genshin mods](../README.md). A session that starts a background agent or command and then stops watching it leaves the run stalled unnoticed. The stall mod tells the session once a followed run has produced no new output for ten minutes, and otherwise touches nothing.

The [pulse](../pulse/design.md) design's settled line, "nothing wakes a session on idle", still holds: a stall is not idle, and a session with no background work silent for ten minutes is sent nothing.

## How it works

A call that launches background work leaves a record of it. The Agent tool's answer names an async agent's ID, and the Bash tool's answer names a backgrounded command's task ID and the file it writes its output to, `Output is being written to: <path>`. Each record carries a label, the launch time and the file whose modification time says when the run last produced output: an agent's transcript under `{home}/.claude/projects/<session root with each non-alphanumeric character a hyphen>/<session>/subagents/agent-<id>.jsonl`, and a command's output file.

One check runs a minute apart for the session. It drops an agent the engine no longer lists as pending, running or waiting, reads each remaining run's last output, and, for a command silent for ten minutes or already told, reads the tail of its output file: a command whose output ends with the line the engine writes when it ends a command (its exit code, a kill, a stop for printing too much, or the ten-minute limit) has ended and is dropped, and an output file whose tail cannot be read is not reported either. The list is read again, and the prompt names every run still listed that is silent for ten minutes and not yet told. A run told is marked, so it is told once, and a told command stays followed until its output ends.

```mermaid
flowchart TD
  Start["Session start"] --> Check["Check: followed runs, switch on"]
  Check -->|"no run followed, or switched off"| Arm["Arm the next check a minute on"]
  Check -->|"runs followed"| Silent{"Silent ten minutes and not yet told?"}
  Silent -->|"yes"| Tell["Prompt the session, then mark each run told"]
  Silent -->|"no"| Arm
  Tell --> Arm
  Arm --> Check
```

The prompt names each stalled run by its label and ID, how many minutes it has been silent, and the three steps: inspect what it waits on, stop it with TaskStop, restart it narrower. The watch never stops, kills or edits a run itself.

## How to use it

The mod is on by default. `/stall off` stops tracking and prompting, and `/stall on` turns it back on. Work launched while it is off is not followed afterwards. `/clear` and a resume drop the followed runs, as they drop the other mods' per-conversation state.

## Decisions

- **A launch is read off the call's own answer.** The Bash answer names the task ID and the output file, and the Agent answer names an async agent's ID, so nothing has to be listed or guessed. Rejected: listing the session's `tasks` folder for `.output` files. It cannot tell a finished command's file from a stalled one's, and it needs the temp folder's hash directory, which the mods API does not name.
- **Finished is decided by the engine's signals, not by output age.** A finished command's file is as old as a stalled one's, so age alone would report finished work, which the spec forbids. An agent ends when the agent list no longer shows it working. A command ends when its output file ends with the line the engine writes when it ends the command. The task notification is not the signal: a command whose output had ended was still followed and reported, so a notification that never reached the watch as a prompt left its record standing.
- **Liveness is the transcript's modification time for an agent, and the output file's for a command.** The owner measured both: an agent's `.output` file stays empty, while its transcript under the session's `subagents` folder is written as the agent runs. Read with `$.fs.stat`.
- **Only background runs of the session are followed.** A foreground Agent call runs inside the turn and its answer lacks the async status. A launch a subagent makes, an agent or a command, is not followed: its end reaches that subagent and not the session, so the watch cannot see it end and does not report it.
- **A command's output is judged by its last 64 KiB, read through node.** The engine's file read refuses a file past 4 MiB, and a command's output file grows to the build's 100 MB cap, so a whole-file read throws on a long command and drops it unreported. The engine has no seek, so the tail is read by a node script run through `$.process.run`, as the sins mod runs its script; the end line is the output's last, so the tail holds it. A machine without node leaves every such read unreadable, and so unreported. Rejected: reading the whole file and dropping the command on a throw, which is what the watch did.
- **A missing liveness file counts as silent from the launch.** Rejected: ignoring it. Ignoring would hide a wrong transcript path. Counting from the launch means a wrong path reports a live agent as stalled after ten minutes, which is loud rather than silent.
- **One timer, started at session start.** The check re-arms itself a minute apart for the whole session and does nothing while no run is followed or the switch is off. Rejected: arming on each launch behind a flag, where two launches in one tick could race the flag into two timers or none.
- **A run is marked told before its prompt is submitted, and unmarked if the engine refuses it.** A failed mark write sends nothing and is retried on the next check; a refused prompt is owed again on the next check. Only a failed unmark after a refusal leaves a run marked without its prompt. The list is read again just before the mark, so a run a clear or a resume dropped while the checks read its output is not told. Checks run one at a time, so one check never overlaps another and no run is told twice.
- **A told command is judged on each check until its output ends.** A command told stays followed while it runs, so one that exits after its report is dropped by the same end-line test, not tracked for the session. Cost: one tail read a minute per told command that is still running.
- **One threshold, `STALL_MILLISECONDS`, ten minutes.** The check interval is one minute and is a unit, not a threshold.
- **The stall prompt is a plugin prompt, and that has effects.** It goes through every `prompt.submit` hook: sins scores it when sins is on, and it becomes the last prompt a commission can take as its goal. Recorded, not built here; the sins design owns how it treats plugin-origin prompts.
- **The switch follows the pattern of the other mods.** `stall` joins `ModName`, so its command, its description and its state come from the same lists, and it draws no row above the prompt.
- **Pulse's settled line stays.** The distinction between a stall and idleness is the lead's; the spec's last requirement is the session with no background work left alone.

## Not built

- Workflow agents. The engine's agent list does not carry them, so a workflow's silent agents are not followed.
- Teammates in terminal panes. They are not background agents in this sense.
- Work launched before the session's mod loaded, or with the switch off.
- A command the person backgrounds by hand with Ctrl+B. Whether its answer reaches the tool hook is not verified.
- Any check of the transcript path on another platform. The folder name encoding was read off this machine's main checkout path only.
- A session whose root moves with `/cd` or a worktree move. The transcript folder is named from `$.session.root()`; whether the engine keeps the start folder's name for the transcripts after such a move is not verified. Where it does not, a live agent is reported as stalled after ten minutes.

## Key files

| File                                                                                                         | Role                                                                                                      |
| :----------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------- |
| `packages/genshin-mods/src/services/stall/registerStallWatch.ts`                                             | The `tool.call` hook for Agent and Bash: reads a background launch off the call's answer                  |
| `packages/genshin-mods/src/services/stall/watchStalls.ts`                                                    | The one timer chain and the check: drops ended runs, sends the prompt, marks it told                      |
| `packages/genshin-mods/src/services/stall/checkIsStalled.ts`                                                 | The pure decision: told or not, and silent for the threshold                                              |
| `packages/genshin-mods/src/services/stall/checkIsOutputEnded.ts`                                             | The pure decision: whether a command output ends with the line the engine writes when it ends the command |
| `packages/genshin-mods/src/services/stall/getStallNotice.ts`                                                 | The prompt: the threshold, each run by label and ID, its silence, the three steps                         |
| `packages/genshin-mods/src/services/stall/getAgentTranscriptPath.ts`                                         | An agent's transcript path under the person's Claude projects folder                                      |
| `packages/genshin-mods/src/services/stall/getOutputPath.ts`                                                  | The output file a backgrounded command's answer names                                                     |
| `packages/genshin-mods/src/services/stall/readOutputTail.ts`, `tailScript.ts`                                | The last 64 KiB of a command's output, read through node past the engine's 4 MiB read cap                 |
| `packages/genshin-mods/src/services/stall/checkIsAgentLaunch.ts`                                             | The guard over an async agent's answer                                                                    |
| `packages/genshin-mods/src/services/stall/checkIsCommandLaunch.ts`                                           | The guard over a backgrounded command's answer                                                            |
| `packages/genshin-mods/src/services/registerLifecycle.ts`                                                    | Starts the check at session start, drops the runs on a clear or resume                                    |
| `packages/genshin-mods/src/services/constants.ts`                                                            | The threshold and the minute                                                                              |
| `packages/genshin-mods/src/models/ModName.ts`, `InitialState.ts`, `ModDescriptionMap.ts`, `types/index.d.ts` | The switch, its initial value, its description and the state contract                                     |
