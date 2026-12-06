# Machine Efficiency — Every Run Once, on the Cheapest Resource

Read when a wave starts, when an agent is about to check, build, search or scan, when the CPU is pinned while the GPU idles, and when the disk fills.

A wave of agents multiplies every habit by the number of agents. A typecheck each agent runs before each commit is the same check run a dozen times over a tree that changes under all of them. So every search reads only what git tracks, every long run goes to whichever of the cores, the GPU or the video engine does it cheapest, and each check runs once, by the agent that needs it.

## Every improvement ships, measured, and trims what it replaced

- **An efficiency gain found in any work is built then**, as its own unit, never noted for later: a check run twice, a process held by nothing, a server per lane that one could serve, a mechanism a simpler one now covers.
- **It is measured before and after, on this machine.** Memory of the process tree, time to ready and CPU seconds, as medians over a few runs. The numbers decide it: a mechanism that saves nothing measurable is removed, however sensible it sounded.
- **What it replaced goes in the same change.** The old script, flag, port, rule or prose line is deleted, not left beside the new one, so the machine never runs both and the reader never wonders which holds.
- **The architecture is a design with its diagram.** How the local lanes, servers, browsers and checks fit together, with a magnitude for what each one saves, is `openspec/specs/architecture/machine-efficiency/design.md`. This page keeps only the rules an agent follows.

## Checks run once, before the commit

- **The session bounds the heavy runs it starts**, and which runs take the macOS utility clamp is the rule in `openspec/specs/architecture/machine-efficiency/design.md`, "How the work runs". On Windows a run starts as it always has.
- **An agent typechecks each package it edited once, before its commit.** It runs that package's own `typecheck` script, `pnpm typecheck` (`tsrs --fast`, with `--runExternalCode` in a package that checks `.vue` files), after the memory gate. A pass takes a few seconds and peaks under about two gigabytes, so a one-off check beats a standing watcher unless it runs very frequently. An agent never checks `apps/web`, whose typecheck is CI's.
- **It fixes the errors in its own files.** One in another agent's half-written file is that agent's to fix.
- **Lint: the touched files only.** Run `vp lint --disable-nested-config <files>` for the scripts and `vize lint <files>` for a component, never the whole lint. A worktree made by `pnpm ai:worktree:create` runs the same passes (`openspec/specs/architecture/monorepo-tooling/design.md`, "Dependency installs").
- **Tests: the touched tests only:** `pnpm test <paths> --run` from the package's directory, never a bare `vitest`. What a package's test script runs first is the `testing` skill's (`references/running-the-suite.md`, "Scoping a local run").
- **Build: only to regenerate a barrel.** After an agent adds, renames or deletes a module file, it runs `vp run build:<directory>` on that package, which builds it with the package's own build script under a cache keyed by its inputs, never `pnpm build`; otherwise it does not build at all. The parity page and every sibling's typecheck read a package's source through its `source` export condition and the generated barrel, and the user's `nuxt dev` rebuilds every package itself.
- **A worktree commit never runs `pnpm`.** The pre-commit hook borrows the main checkout's formatter for a worktree with no install of its own, because `pnpm` there installs the whole workspace first.
- **Everything else is the fixer's, once.** When every report is in, one `haiku` fixer runs each touched package's full checks and its build once and repairs what fails. CI on the push is the backstop.

## Search what git tracks

- **Search with `rg`, `git grep` or the Grep tool.** All of them skip `node_modules`. A `grep -r` from a folder that holds one reads every installed package, piped into `grep -v node_modules` after the fact, and costs a minute of a core every call.
- **Read a large JSON with `node`, never with `grep -o`.** A data dump is often one line tens of megabytes long, and `grep -o` over one is far slower than a `node` read.

## Long runs

- **Read the memory gate first.** Before a test run, a build or a page, read the free memory (`(Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB` on Windows, `sysctl -n kern.memorystatus_level` on macOS, as a percentage of the RAM `sysctl -n hw.memsize` reports) and wait while it is under `GATE_MEMORY_SHARE` of the machine's RAM (`scripts/src/services/machine/constants.ts`). A machine that swaps slows every run more than one that waits.
- **Run a long CPU job an agent does not wait on at below-normal priority.** Use PowerShell `Start-Process … -PassThru` and then set `.PriorityClass = 'BelowNormal'`, or `start /belownormal`. The agents' checks and the page lane then keep their cores. On macOS the clamp rule is the one in `openspec/specs/architecture/machine-efficiency/design.md`, "How the work runs".
- **Measure a run's Node CPU from its own process tree.** Sum the node processes under the launched one, sampled as the run goes: a match on the command line counts another session's run too, and a browser's CPU is not the Node CPU.
- **Decode a whole-video scan on the GPU, at a small size.** Pass `-hwaccel d3d11va` (or `-hwaccel videotoolbox` on macOS) to use the GPU's video engine, and scale each frame down before any per-frame filter (`scale=64:-2` ahead of `signalstats`). A luma scan only needs one number per frame.
- **Sweep the orphans.** An agent that ends can leave its background processes running.
  - The machine watcher (`pnpm ai:machine:watch`) stops an orphaned `find`, `du`, `grep` or `rg` on sight, once that process itself has burnt more CPU than `ORPHAN_CPU_SECONDS` (`scripts/src/services/machine/constants.ts`). On Windows its MSYS parent decides only whether it is orphaned, since a Git tool's Win32 parent can exit while its bash lives.
  - The main session sweeps the rest: an `ffmpeg`, or a `tail -f` feeding a dead monitor.
- **Never scan the disk for a file whose home is known.** The game's data is under `GENSHIN_PARITY_DIRECTORY` and its text under the `GENSHIN_TEXT_*` folders. Look there; never `find /` or `du` a home folder, and the Bash guard refuses it. A tool is never searched for either: the pinned ones resolve through `resolvePinnedTool` (`scripts/src/services/shared/resolvePinnedTool.ts`).

## Watch the machine

- **The pulse mod keeps the watcher running, so no session arms a Monitor for it.** `pnpm ai:machine:watch` is one command on Windows and macOS alike, reading the CPU, the GPU and the free memory each minute and writing its reading to the machine's state file. The genshin-mods pulse mod starts it from any session that loads the plugin, and its page is `openspec/specs/infra/claude-interface/genshin-mods/pulse/design.md`. The watcher itself is silent while the machine is busy. It prints one line when the CPU has averaged under `CPU_TARGET_PERCENTAGE` over `WINDOW_MINUTES` with more than `ROOM_MEMORY_SHARE` of the machine's RAM free, and one when free memory falls under `GATE_MEMORY_SHARE` of it (the gate). Either line repeats every `REMINDER_MINUTES` while its state holds (`scripts/src/services/machine/constants.ts`).
- **An idle line is a call to start what can run:** a lane's runner for a runnable item, a page per independent scene, the next wave's ready units.
- **A machine idle because nothing can run is correct.** That line is answered by saying so. No item is queued, and no unit invented, to fill the cores: a queue that only grows is never digested.
- **A tight line holds new starts** until memory comes back.
- **A package that fails to load while `pnpm i` reports up to date is a partly wiped folder.** Pnpm checks the lockfile, not the files, so run `pnpm i --force`, which imports every package from the store again. The folder is shared: every checkout links that package from the one global virtual store, so a wiped folder breaks every checkout at once.

## Keep the GPU busy

- **The GPU is already the one doing the work.** Headless Edge gets the machine's own adapter by default, and the launch flags tried (`--use-angle=d3d11`, `--ignore-gpu-blocklist`, `--enable-unsafe-webgpu`) change nothing that matters: the last adds three features, and a launch forced onto SwiftShader gets no adapter at all. A bench's frame is set by the main thread instead, so a low GPU share can be the scene's draw loop, not a missing flag.
- **The page lane runs several scenes at once.** Its runner serves every item's page from its one parity server in its own worktree, as the `genshin-parity` skill, `references/compute-queue.md` sets out.
- **A GPU idle while the queue holds items is a lane waiting on a miss.** A miss is a call only the main session makes, so it settles the misses before anything else: each holds the GPU.

## Tokens are a resource too

- **Every agent runs on haiku, and the main session settles the calls** (the `llm-delegation` skill). An agent stopped part way ends on a handoff spec. The main session lifts the spec out of the agent's transcript with a script into a file the next agent reads, never by reading the transcript itself.

## Regenerable space on the Windows PC

- **A step deletes its downloads when it ends, not at the end of the session.** A model release, its intermediate exports, a browser profile holding a cached model and a run worktree are each tens of gigabytes. Each goes once the step that needed it has passed and its result is committed or published, and the free space is read before the next large download starts.
- A plugin's superseded install (one copy per update under `{home}/.claude/plugins/cache/`) and the scratch folders of dead sessions under `%TEMP%\claude` are regenerable. An orphaned install is deleted only when it is older than the oldest live `claude` process and no `installed_plugins.json` entry names its path; a scratch folder only when it is older than the oldest live `claude` process, as an orphaned install is, and its session's transcript has not been written for hours.
- `pnpm store prune` fails with os error 32 while a process holds a store file; retry it once that process exits. Old pnpm store majors, the npm and pnpm caches, and Pulumi providers older than the lockfile's pins are regenerable too.
- "Windows.edb", Windows Search's index, never shrinks. Resetting it is a system change the owner runs, never an agent: the owner stops the WSearch service and sets the "SetupCompletedSuccessfully" value under `HKLM\SOFTWARE\Microsoft\Windows Search` to `0`, and an agent reports that command without running it.
- The Linux distro's virtual disk keeps the space its contents freed. Compact it with `fstrim` inside the distro and `wsl --shutdown`, then diskpart, since Windows 10 Home has no `Optimize-VHD`.
- The page file is never shrunk: the commit limit is the page file plus RAM, and a heavy run peaks against it.
- The game's install, the parity references and the games folder are off-limits to cleanup without asking.
