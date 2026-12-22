# AI-native tooling

The development tools here have one reader, an agent. A panel or an overlay gives an agent nothing without a screenshot, and it is code to maintain and time taken from the frame being measured. So a tool is a command that prints data, and the rules for writing one are in the `ai-native-tooling` skill (`.agents/skills/ai-native-tooling/SKILL.md`).

## Decisions

- **Data rather than an interface.** Rejected: a developer panel with stats and sliders, which only a person could use.
- **The engine is measured on its own test scene**, seeded boxes, a ring of props in their own materials and a pool of water under god rays, so a cost is the engine's and repeats from run to run. Rejected: measuring inside a product's scene, where content changes move the number.
- **The probe marks the shadow cascades each frame**, since its sun stands still and they would otherwise never be redrawn or timed.

## Key files

| File                                                      | Role                                               |
| :-------------------------------------------------------- | :------------------------------------------------- |
| `scripts/src/engineProbe/index.ts`                        | The `ai:engine:probe` command                      |
| `scripts/src/services/engineProbe/probeEngine.ts`         | Serves the test page to a headless browser         |
| `scripts/src/services/engineProbe/page/main.ts`           | The test scene, its frames and the JSON it answers |
| `packages/genshin-engine/src/renderer/createPassTimer.ts` | GPU time of each pass                              |
