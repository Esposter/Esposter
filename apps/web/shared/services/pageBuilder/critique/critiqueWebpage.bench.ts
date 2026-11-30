import { MAX_WEBPAGE_NODES } from "#shared/services/pageBuilder/constants";
import { createTestTextDocument } from "#shared/services/pageBuilder/createTestTextDocument.test";
import { TEST_CRITIQUE_SOURCES } from "#shared/services/pageBuilder/critique/constants.test";
import { critiqueWebpage } from "#shared/services/pageBuilder/critique/critiqueWebpage";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

// The largest page a webpage holds against a tenth of it, so the report shows whether the critique grows with the page
describe(critiqueWebpage, () => {
  test(`${MAX_WEBPAGE_NODES} nodes`, async ({ bench }) => {
    const tenthDocument = createTestTextDocument(MAX_WEBPAGE_NODES / 10);
    const document = createTestTextDocument(MAX_WEBPAGE_NODES);
    await bench.compare(
      bench("a tenth of the nodes", () => {
        critiqueWebpage(tenthDocument, TEST_CRITIQUE_SOURCES);
      }),
      bench("all the nodes", () => {
        critiqueWebpage(document, TEST_CRITIQUE_SOURCES);
      }),
      { ...BENCHMARK_RUN_OPTIONS, iterations: 3, warmupIterations: 0 },
    );
  });
});
