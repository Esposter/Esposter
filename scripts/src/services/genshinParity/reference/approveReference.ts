import { ParityReportRun } from "#src/models/genshinParity/reference/ParityReportRun";
import { COMPONENTS_DIRECTORY } from "#src/services/genshinParity/fixtures/constants";
import { listFixtureScreens } from "#src/services/genshinParity/fixtures/listFixtureScreens";
import { DEFAULT_APPROVAL } from "#src/services/genshinParity/reference/constants";
import { decideApprovalStatus } from "#src/services/genshinParity/reference/decideApprovalStatus";
import { getApprovalValue } from "#src/services/genshinParity/reference/getApprovalValue";
import { readReferenceManifest } from "#src/services/genshinParity/reference/readReferenceManifest";
import { readScore } from "#src/services/genshinParity/reference/readScore";
import { writeParityScores } from "#src/services/genshinParity/reference/writeParityScores";
import { GENSHIN_WORLD_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { getReference } from "#src/services/genshinParity/shared/getReference";
import { getReferencePath } from "#src/services/genshinParity/shared/getReferencePath";
import { ParityReferenceMap } from "#src/services/genshinParity/shared/ParityReferenceMap";
import { PNPM_ARGS, PNPM_FILE } from "#src/services/shared/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { spawnSync } from "@esposter/shared-node/child-process";
import { APPROVE_ENVIRONMENT_VARIABLE, FIXTURE_VARIANT_SEPARATOR } from "genshin-interface/constants";
import { getFixtureImageName } from "genshin-interface/getFixtureImageName";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The visual suite's file, whose tests are titled by their screen's name
const VISUAL_SUITE_FILE = "parity/screens.visual.ts";
// How many separate runs of the suite an image must come out of identically before it is written
const APPROVE_RUN_COUNT = 3;
// Writes a screen's image as a snapshot of its current render, and prints its compare's status against the bar
// Beside it. No status stops the image: a missing reference, a failed compare or a reference judging less than the
// Whole screen is printed as such, and the score is recorded wherever a whole-screen compare ran. The compare judges
// The state the map records for the reference, so a variant's score is only ever its own reference's
export const approveReference = async (referenceId: string, variant?: string): Promise<void> => {
  const reference = getReference(referenceId);
  const hasReference = (await readReferenceManifest()).some(({ id }) => id === referenceId);
  // A reference the manifest holds is read from its committed file, and a missing one stops the approve. It names the
  // Path to add, so no image is written against a reference it cannot read
  if (hasReference) await getReferencePath(referenceId);
  // A region compare judges only the region it names. The compare also judges the props and variant the map records, so
  // A base image over a reference in other props, or a variant the map does not record, is judged by no compare at all
  const isRecordedState =
    variant === undefined
      ? reference.props === undefined && reference.variant === undefined
      : variant === reference.variant;
  const isWholeScreen = reference.region === undefined && isRecordedState;
  const score = hasReference && isWholeScreen ? await readScore(referenceId) : undefined;
  // The committed report takes the compare's row whether or not it clears the bar, as `compare` writes it
  if (score) await writeParityScores({ [referenceId]: score }, ParityReportRun.Subset);
  const approval = reference.approval ?? DEFAULT_APPROVAL;
  const approvalStatus = decideApprovalStatus(hasReference, isWholeScreen, score, approval);
  const value = score === undefined ? undefined : getApprovalValue(score, approval);
  const barSource =
    reference.approval === undefined
      ? "the global default, no bar recorded for this screen"
      : "recorded for this screen";
  console.log(
    value === undefined
      ? `${referenceId}: ${approvalStatus}`
      : `${referenceId}: ${approvalStatus} (${approval.measure} ${value.toFixed(4)} against the bar ${approval.bar}, ${barSource})`,
  );
  const testName =
    variant === undefined ? reference.screen : `${reference.screen}${FIXTURE_VARIANT_SEPARATOR}${variant}`;
  const row = (await listFixtureScreens(COMPONENTS_DIRECTORY, ParityReferenceMap, new Map())).find(
    ({ name, variant: rowVariant }) => name === reference.screen && rowVariant === (variant ?? ""),
  );
  if (!row) throw new InvalidOperationError(Operation.Read, testName, "no fixture variant of that name");
  const imagePath = join(COMPONENTS_DIRECTORY, row.directory, `${getFixtureImageName(row.variant)}.png`);
  const previousImage = existsSync(imagePath) ? readFileSync(imagePath) : undefined;
  // Each run is its own process, and the suite takes the image as the first frame it settles on, so a render that is
  // Not settled across runs writes a different image each time: the image is written only when every run wrote the same
  // Bytes
  const renders: Buffer[] = [];
  // The reason a run refused the approve, once one has: a refusal from any run, including one after an earlier run has
  // Already written the image, puts the prior image back
  let refusal: string | undefined;
  for (let run = 0; refusal === undefined && run < APPROVE_RUN_COUNT; run++) {
    // Each run draws its own image or leaves none: a filter matching no title skips every case and still exits 0, and
    // The image left in place would then be read back as that run's render
    rmSync(imagePath, { force: true });
    // The suite's `-u` writes only the tests the filter selects, so no other screen's image moves
    const { status } = spawnSync(
      PNPM_FILE,
      // The filter is one token ending the title: pnpm hands its arguments to cmd, which splits a space and eats a
      // Caret
      [...PNPM_ARGS, "test:visual", "--run", "-u", VISUAL_SUITE_FILE, "-t", `${testName}$`],
      {
        cwd: GENSHIN_WORLD_DIRECTORY,
        env: { ...process.env, [APPROVE_ENVIRONMENT_VARIABLE]: "true" },
        stdio: "inherit",
      },
    );
    if (status !== 0) refusal = `the visual suite exited ${status}`;
    else if (existsSync(imagePath)) renders.push(readFileSync(imagePath));
    else refusal = "the visual suite drew no image of it";
  }
  const [firstRender] = renders;
  if (refusal === undefined && firstRender && renders.some((render) => !render.equals(firstRender)))
    refusal = `its render differs between ${APPROVE_RUN_COUNT} runs of the visual suite, so no image was written (the render is not settled)`;
  if (refusal !== undefined) {
    if (previousImage === undefined) rmSync(imagePath, { force: true });
    else writeFileSync(imagePath, previousImage);
    throw new InvalidOperationError(Operation.Update, testName, refusal);
  }
  console.log(`wrote the image of ${testName}`);
};
