import { Visual } from "#shared/models/dashboard/data/Visual";
import { VisualType } from "#shared/models/dashboard/data/VisualType";
import { DASHBOARD_OPTION_TITLE, DASHBOARD_UNTITLED_GROUP_TITLE } from "#src/services/dashboard/constants";
import { getVisualMoveTargets } from "#src/services/dashboard/visual/getVisualMoveTargets";
import { describe, expect, test } from "vitest";

describe(getVisualMoveTargets, () => {
  // A chain of four groups reaches the depth cap at the fourth, which holds visuals but no group
  const level3 = new Visual({ type: VisualType.Group, visuals: [] });
  const level2 = new Visual({ type: VisualType.Group, visuals: [level3] });
  const level1 = new Visual({ type: VisualType.Group, visuals: [level2] });
  const level0 = new Visual({ type: VisualType.Group, visuals: [level1] });
  const sales = new Visual({ type: VisualType.Group, visuals: [], x: 4 });
  sales.chart.configuration.title = "a";
  const innerGroup = new Visual({ type: VisualType.Group, visuals: [] });
  const card = new Visual({ type: VisualType.Card });
  const outer = new Visual({ type: VisualType.Group, visuals: [card, innerGroup] });
  const tree = [outer, sales, level0];

  // The untitled groups share one label, so the first keeps it and each later one takes the next number, in tree order
  test("a visual offers the dashboard and every group outside its own list, numbering a repeated title", () => {
    expect.hasAssertions();

    expect(getVisualMoveTargets(tree, card.id)).toStrictEqual([
      { title: DASHBOARD_OPTION_TITLE, value: "" },
      { title: DASHBOARD_UNTITLED_GROUP_TITLE, value: innerGroup.id },
      { title: "a", value: sales.id },
      { title: `${DASHBOARD_UNTITLED_GROUP_TITLE} 2`, value: level0.id },
      { title: `${DASHBOARD_UNTITLED_GROUP_TITLE} 3`, value: level1.id },
      { title: `${DASHBOARD_UNTITLED_GROUP_TITLE} 4`, value: level2.id },
      { title: `${DASHBOARD_UNTITLED_GROUP_TITLE} 5`, value: level3.id },
    ]);
  });

  // A group keeps out of its own subtree, and out of any group that a move into it would nest past the depth cap.
  // The inner group sits one level below the outer one, so the third level of the chain takes it past the cap
  test("a group offers no group inside it and no group that would nest it past the cap", () => {
    expect.hasAssertions();

    expect(getVisualMoveTargets(tree, outer.id)).toStrictEqual([
      { title: "a", value: sales.id },
      { title: DASHBOARD_UNTITLED_GROUP_TITLE, value: level0.id },
      { title: `${DASHBOARD_UNTITLED_GROUP_TITLE} 2`, value: level1.id },
    ]);
  });

  // A numbered label never equals a title another group holds.
  // So the literal "Sales 2" keeps its own label, and the repeated "Sales" takes the next free number
  test("a numbered label skips a title another group already holds", () => {
    expect.hasAssertions();

    const firstSales = new Visual({ type: VisualType.Group, visuals: [] });
    firstSales.chart.configuration.title = "a";
    const secondSales = new Visual({ type: VisualType.Group, visuals: [] });
    secondSales.chart.configuration.title = "a";
    const literalSales2 = new Visual({ type: VisualType.Group, visuals: [] });
    literalSales2.chart.configuration.title = "a 2";
    const looseCard = new Visual({ type: VisualType.Card });
    const numbered = [looseCard, firstSales, secondSales, literalSales2];

    expect(getVisualMoveTargets(numbered, looseCard.id)).toStrictEqual([
      { title: "a", value: firstSales.id },
      { title: "a 3", value: secondSales.id },
      { title: "a 2", value: literalSales2.id },
    ]);
  });

  // The dashboard's own option is read as a label from the start, so a group titled as it is numbered apart from it
  test("a group titled as the dashboard's option is numbered beside it", () => {
    expect.hasAssertions();

    const dashboardTitledGroup = new Visual({ type: VisualType.Group, visuals: [] });
    dashboardTitledGroup.chart.configuration.title = "Dashboard";
    const groupedCard = new Visual({ type: VisualType.Card });
    const holder = new Visual({ type: VisualType.Group, visuals: [groupedCard] });

    expect(getVisualMoveTargets([holder, dashboardTitledGroup], groupedCard.id)).toStrictEqual([
      { title: DASHBOARD_OPTION_TITLE, value: "" },
      { title: `${DASHBOARD_OPTION_TITLE} 2`, value: dashboardTitledGroup.id },
    ]);
  });
});
