// @vitest-environment nuxt
import type { AxisVisualPropsData } from "#src/models/dashboard/AxisVisualPropsData";

import { Visual } from "#shared/models/dashboard/data/Visual";
import { VisualType } from "#shared/models/dashboard/data/VisualType";
import { DatasetAggregationType } from "#shared/models/dataset/DatasetAggregationType";
import { DatasetProviderType } from "#shared/models/dataset/DatasetProviderType";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import DashboardVisualTable from "#src/components/Dashboard/Visual/Table.vue";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("dashboardVisualTable", () => {
  const categories = ["a", "b"];
  const data: AxisVisualPropsData = {
    options: { xaxis: { categories } },
    series: [
      { data: [1, 2], name: "x" },
      { data: [3, 4], name: "y" },
    ],
  };
  const visual = new Visual({
    dataset: {
      query: {
        series: [
          { aggregation: DatasetAggregationType.Count, column: "x" },
          { aggregation: DatasetAggregationType.Average, column: "y" },
        ],
        xColumn: "c",
      },
      reference: { id: v7(), type: DatasetProviderType.Sheet },
    },
    type: VisualType.Table,
  });

  test("a table lists each category as a row, and a second press on a header sorts it descending", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(DashboardVisualTable, { props: { data, visual } });

    expect(wrapper.findAll("tbody tr").map((row) => row.findAll("td").map((cell) => cell.text()))).toStrictEqual([
      ["a", "1", "3"],
      ["b", "2", "4"],
    ]);

    // A header's first press sorts its column ascending and its second descending, so the rows reverse on the second
    const countHeaderButton = takeOne(wrapper.findAll("th"), 1).find("button");
    await countHeaderButton.trigger("click");
    await countHeaderButton.trigger("click");

    expect(wrapper.findAll("tbody tr").map((row) => row.findAll("td").map((cell) => cell.text()))).toStrictEqual([
      ["b", "2", "4"],
      ["a", "1", "3"],
    ]);
  });

  test("a totals row leaves averages blank", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(DashboardVisualTable, { props: { data, visual } });

    expect(wrapper.findAll("tfoot td").map((cell) => cell.text())).toStrictEqual(["Total", "3", ""]);
  });
});
