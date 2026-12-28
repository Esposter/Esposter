import { props } from "#src/components/Quest/Screen/Index.fixture";
import QuestScreen from "#src/components/Quest/Screen/Index.vue";
import { LIST_SCREEN_TAB_NEXT_CODE } from "#src/services/menu/constants";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { nextTick } from "vue";

const pressNext = async (count: number) => {
  for (let press = 0; press < count; press++)
    window.dispatchEvent(new KeyboardEvent("keydown", { code: LIST_SCREEN_TAB_NEXT_CODE }));
  await nextTick();
};

describe(QuestScreen, () => {
  test("navigation follows the visible tab and skips empty tabs", async () => {
    expect.hasAssertions();

    const onNavigate = vi.fn<(questId: string) => void>();
    await render(QuestScreen, { props: { ...props, onNavigate } });
    await pressNext(1);
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyF" }));

    expect(document.querySelector(".navigate")).toBeNull();
    expect(onNavigate).not.toHaveBeenCalled();

    await pressNext(2);
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyF" }));

    expect(document.querySelector(".quest.selected")).not.toBeNull();
    expect(onNavigate).toHaveBeenCalledExactlyOnceWith(props.quests[0]?.id);
  });

  test.each(["input", "div"])("typing in an editable %s leaves the quest and its tab alone", async (tag) => {
    expect.hasAssertions();

    const onNavigate = vi.fn<(questId: string) => void>();
    await render(QuestScreen, { props: { ...props, onNavigate } });
    const field = document.createElement(tag);
    if (tag === "div") field.contentEditable = "plaintext-only";
    document.body.append(field);
    onTestFinished(() => {
      field.remove();
    });
    field.focus();
    const firstTab = document.querySelector('[role="tab"]');
    field.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, code: "KeyF" }));
    field.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, code: LIST_SCREEN_TAB_NEXT_CODE }));
    await nextTick();

    expect(onNavigate).not.toHaveBeenCalled();
    expect(firstTab?.getAttribute("aria-selected")).toBe("true");
  });

  test("holding the navigation key does not repeatedly toggle tracking", async () => {
    expect.hasAssertions();

    const onNavigate = vi.fn<(questId: string) => void>();
    await render(QuestScreen, { props: { ...props, onNavigate } });
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyF" }));
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyF", repeat: true }));

    expect(onNavigate).toHaveBeenCalledExactlyOnceWith("");
  });

  // E steps along the tabs, the first being the list of every quest, and holds at the last
  test("the E key steps along the tabs and holds at the last", async () => {
    expect.hasAssertions();

    await render(QuestScreen, { props });
    const tabs = document.querySelectorAll('[role="tab"]');
    const getSelectedTabIndex = () => [...tabs].findIndex((tab) => tab.getAttribute("aria-selected") === "true");

    expect(getSelectedTabIndex()).toBe(0);

    await pressNext(1);
    window.dispatchEvent(new KeyboardEvent("keydown", { code: LIST_SCREEN_TAB_NEXT_CODE, repeat: true }));
    await nextTick();

    expect(getSelectedTabIndex()).toBe(1);

    await pressNext(10);

    expect(getSelectedTabIndex()).toBe(tabs.length - 1);
  });

  // A series whose title has no words in the game's text, holding the quest the screen opens on: its journal is drawn
  // Empty, not left out, and nothing fails for want of a word
  test("a chapter with no words shows an empty journal", async () => {
    expect.hasAssertions();

    await render(QuestScreen, {
      props: {
        ...props,
        questChapters: [
          {
            id: "-1",
            journalTextId: "-1",
            numberTextId: "",
            questIds: [props.trackedQuestId],
            regionTextId: "snezhnaya",
            rewards: [],
            titleTextId: "-1",
          },
        ],
      },
    });

    expect(document.querySelector(".journal")?.textContent).toBe("");
  });
});
