import { writeDerivedColumns } from "#src/services/derived/writeDerivedColumns";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";

await runCommand(
  defineCommand({
    meta: {
      description: "Write the derived set from every declared derived column, the record the generation check holds",
      name: "derived:gen",
    },
    run: () => {
      writeDerivedColumns();
    },
  }),
);
