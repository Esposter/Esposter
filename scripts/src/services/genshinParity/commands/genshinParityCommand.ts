import type { CommandDef } from "citty";

import { approveCommand } from "#src/services/genshinParity/commands/approveCommand";
import { attacksCommand } from "#src/services/genshinParity/commands/attacksCommand";
import { balanceCommand } from "#src/services/genshinParity/commands/balanceCommand";
import { bandsCommand } from "#src/services/genshinParity/commands/bandsCommand";
import { benchCommand } from "#src/services/genshinParity/commands/benchCommand";
import { blackCommand } from "#src/services/genshinParity/commands/blackCommand";
import { bloomCommand } from "#src/services/genshinParity/commands/bloomCommand";
import { calibrateCommand } from "#src/services/genshinParity/commands/calibrateCommand";
import { compareCommand } from "#src/services/genshinParity/commands/compareCommand";
import { coverCommand } from "#src/services/genshinParity/commands/coverCommand";
import { decayCommand } from "#src/services/genshinParity/commands/decayCommand";
import { expressionCommand } from "#src/services/genshinParity/commands/expressionCommand";
import { fetchCommand } from "#src/services/genshinParity/commands/fetchCommand";
import { fixturesCommand } from "#src/services/genshinParity/commands/fixturesCommand";
import { fogCommand } from "#src/services/genshinParity/commands/fogCommand";
import { frameCommand } from "#src/services/genshinParity/commands/frameCommand";
import { framesCommand } from "#src/services/genshinParity/commands/framesCommand";
import { gbufferCommand } from "#src/services/genshinParity/commands/gbufferCommand";
import { grainCommand } from "#src/services/genshinParity/commands/grainCommand";
import { instrumentsCommand } from "#src/services/genshinParity/commands/instrumentsCommand";
import { launchCommand } from "#src/services/genshinParity/commands/launchCommand";
import { layerCommand } from "#src/services/genshinParity/commands/layerCommand";
import { listenCommand } from "#src/services/genshinParity/commands/listenCommand";
import { loadCommand } from "#src/services/genshinParity/commands/loadCommand";
import { lostCommand } from "#src/services/genshinParity/commands/lostCommand";
import { lumaCommand } from "#src/services/genshinParity/commands/lumaCommand";
import { measureCommand } from "#src/services/genshinParity/commands/measureCommand";
import { noiseCommand } from "#src/services/genshinParity/commands/noiseCommand";
import { notesCommand } from "#src/services/genshinParity/commands/notesCommand";
import { overlayCommand } from "#src/services/genshinParity/commands/overlayCommand";
import { partsCommand } from "#src/services/genshinParity/commands/partsCommand";
import { passesCommand } from "#src/services/genshinParity/commands/passesCommand";
import { planCommand } from "#src/services/genshinParity/commands/planCommand";
import { polarCommand } from "#src/services/genshinParity/commands/polarCommand";
import { poseCommand } from "#src/services/genshinParity/commands/poseCommand";
import { probeCommand } from "#src/services/genshinParity/commands/probeCommand";
import { radianceCommand } from "#src/services/genshinParity/commands/radianceCommand";
import { rankCommand } from "#src/services/genshinParity/commands/rankCommand";
import { recordCommand } from "#src/services/genshinParity/commands/recordCommand";
import { recordingsCommand } from "#src/services/genshinParity/commands/recordingsCommand";
import { referencesCommand } from "#src/services/genshinParity/commands/referencesCommand";
import { scenesCommand } from "#src/services/genshinParity/commands/scenesCommand";
import { screensCommand } from "#src/services/genshinParity/commands/screensCommand";
import { scrollCommand } from "#src/services/genshinParity/commands/scrollCommand";
import { shadowsCommand } from "#src/services/genshinParity/commands/shadowsCommand";
import { shootCommand } from "#src/services/genshinParity/commands/shootCommand";
import { skyCommand } from "#src/services/genshinParity/commands/skyCommand";
import { solosCommand } from "#src/services/genshinParity/commands/solosCommand";
import { stallsCommand } from "#src/services/genshinParity/commands/stallsCommand";
import { stillCommand } from "#src/services/genshinParity/commands/stillCommand";
import { tonesCommand } from "#src/services/genshinParity/commands/tonesCommand";
import { traceCommand } from "#src/services/genshinParity/commands/traceCommand";
import { trailCommand } from "#src/services/genshinParity/commands/trailCommand";
import { verifyCommand } from "#src/services/genshinParity/commands/verifyCommand";
import { viewCommand } from "#src/services/genshinParity/commands/viewCommand";
import { zoomCommand } from "#src/services/genshinParity/commands/zoomCommand";
import { defineCommand } from "citty";

// The parity loop's tool, one subcommand a step (openspec/specs/genshin/parity/commands/design.md)
export const genshinParityCommand: CommandDef = defineCommand({
  meta: { description: "Shoot, score, trace and record the game's screens against ours", name: "genshin:parity" },
  subCommands: {
    passes: passesCommand,
    fetch: fetchCommand,
    layer: layerCommand,
    cover: coverCommand,
    compare: compareCommand,
    gbuffer: gbufferCommand,
    calibrate: calibrateCommand,
    sky: skyCommand,
    black: blackCommand,
    balance: balanceCommand,
    bloom: bloomCommand,
    fog: fogCommand,
    shadows: shadowsCommand,
    overlay: overlayCommand,
    grain: grainCommand,
    pose: poseCommand,
    plan: planCommand,
    lost: lostCommand,
    scroll: scrollCommand,
    parts: partsCommand,
    shoot: shootCommand,
    stalls: stallsCommand,
    bands: bandsCommand,
    attacks: attacksCommand,
    approve: approveCommand,
    decay: decayCommand,
    instruments: instrumentsCommand,
    solos: solosCommand,
    bench: benchCommand,
    load: loadCommand,
    expression: expressionCommand,
    listen: listenCommand,
    noise: noiseCommand,
    notes: notesCommand,
    view: viewCommand,
    measure: measureCommand,
    luma: lumaCommand,
    zoom: zoomCommand,
    polar: polarCommand,
    trace: traceCommand,
    launch: launchCommand,
    still: stillCommand,
    tones: tonesCommand,
    radiance: radianceCommand,
    rank: rankCommand,
    record: recordCommand,
    scenes: scenesCommand,
    screens: screensCommand,
    fixtures: fixturesCommand,
    probe: probeCommand,
    frame: frameCommand,
    frames: framesCommand,
    trail: trailCommand,
    verify: verifyCommand,
    recordings: recordingsCommand,
    references: referencesCommand,
  },
});
