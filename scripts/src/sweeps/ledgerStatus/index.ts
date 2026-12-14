import { UnitStates } from "#src/models/sweeps/ledgerCoverage/UnitState";
import { formatUnitCoverage } from "#src/services/sweeps/ledgerCoverage/formatUnitCoverage";
import { getFolderCoverageLines } from "#src/services/sweeps/ledgerCoverage/getFolderCoverageLines";
import { getUnmatchedLedgerEvents } from "#src/services/sweeps/ledgerCoverage/getUnmatchedLedgerEvents";
import { readLedgerEvents } from "#src/services/sweeps/ledgerCoverage/readLedgerEvents";
import { readLedgerStatus } from "#src/services/sweeps/ledgerCoverage/readLedgerStatus";
import { readLedgerUnitsByLedger } from "#src/services/sweeps/ledgerCoverage/readLedgerUnitsByLedger";
import { readQuestionFiles } from "#src/services/sweeps/ledgerCoverage/readQuestionFiles";
import { readTrackedFiles } from "#src/services/sweeps/ledgerCoverage/readTrackedFiles";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";

// Where every ledger's units stand, read from the commit trailers in this clone's full history, since no file stores
// It. With no ledger, one line per ledger counting its units by state, then one summary line counting the trailers that
// Name a unit no ledger holds, whose detail is listed under `--unmatched`; with one, a line per unit of each ledger it
// Names, a line per unit of each ledger it names (a folder of ledgers naming every ledger in it), and a line per folder
// With an open or sampled file for a question whose units are files.
await runCommand(
  defineCommand({
    args: {
      ledger: {
        description: "A ledger, e.g. pinia, or a folder of ledgers, e.g. docs",
        required: false,
        type: "positional",
      },
      unmatched: {
        default: false,
        description: "List every trailer naming a unit no ledger holds, not only their count",
        type: "boolean",
      },
    },
    meta: {
      description: "Print where each ledger's units stand, read from the Ledger, Reopens and Sampled commit trailers",
      name: "ai:sweep:status",
    },
    run: ({ args }) => {
      const events = readLedgerEvents();
      const unitsByLedger = readLedgerUnitsByLedger();
      const name = args.ledger ?? "";
      const status = readLedgerStatus(events, unitsByLedger).filter(
        ({ ledger }) => !name || ledger === name || ledger.startsWith(`${name}/`),
      );
      // An open count reads as a reading backlog, and it is not one. Printed first, so a truncated output still has it
      console.info("Open cells are read as a sample, never by hand: pnpm ai:sweep:sample (sweeps skill)");
      if (name) {
        const fileQuestions = Object.keys(readQuestionFiles(readTrackedFiles()));
        for (const { ledger, units } of status)
          if (fileQuestions.includes(ledger))
            for (const line of getFolderCoverageLines(ledger, units)) console.info(line);
          else
            for (const unitCoverage of units)
              console.info(`${ledger} | ${unitCoverage.unit} | ${formatUnitCoverage(unitCoverage)}`);
        return;
      }

      for (const { ledger, units } of status) {
        const counts = UnitStates.map(
          (state) => `${state.toLowerCase()} ${units.filter((unit) => unit.state === state).length}`,
        );
        console.info(`${ledger}: ${counts.join(", ")}`);
      }
      // A trailer naming a unit the tree no longer has: once its successor unit is dated, the line is read past
      const unmatchedEvents = getUnmatchedLedgerEvents(events, unitsByLedger);
      if (unmatchedEvents.length > 0) console.info(`unmatched: ${unmatchedEvents.length} trailers`);
      if (args.unmatched)
        for (const event of unmatchedEvents) console.info(`unmatched ${event.ledger}: ${event.unit} (${event.date})`);
    },
  }),
);
