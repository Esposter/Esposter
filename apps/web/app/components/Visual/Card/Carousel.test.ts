// @vitest-environment nuxt
import type { Card } from "#src/models/visual/Card";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import VisualCardCarousel from "#src/components/Visual/Card/Carousel.vue";
import { flushPromises } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// The cycle's timer runs on the worker timers, which the test environment has no Web Worker for: the stand-in runs it
// On the fake timers this suite advances
vi.mock(import("#src/services/shared/getWorkerTimers"), async () => ({
  getWorkerTimers: (await import("#src/services/shared/getWorkerTimersStandIn.test")).getWorkerTimersStandIn,
}));

describe("visualCardCarousel", () => {
  const DURATION_MS = 1000;
  const cards: Card[] = [{ text: "a" }, { text: "a" }, { text: "a" }];
  // The cards are the root's children in the order given, so each card's classes are read where it sits
  const mountCarousel = () => mountSuspendedInHost(VisualCardCarousel, { props: { cards, durationMs: DURATION_MS } });

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("the first card is the one that moves first", async () => {
    expect.hasAssertions();

    const component = await mountCarousel();
    const [first, second] = [...(component.element.firstElementChild as HTMLElement).children];

    expect(first?.className).toBe("active-card");
    expect(second?.className).toBe("normal-card normal-card-even");
  });

  // Each step moves the stack on, so the card after the first takes its turn once a duration has passed
  test("the next card takes its turn after a duration", async () => {
    expect.hasAssertions();

    const component = await mountCarousel();
    vi.advanceTimersByTime(DURATION_MS);
    await flushPromises();
    const [first, second] = [...(component.element.firstElementChild as HTMLElement).children];

    expect(second?.className).toBe("active-card");
    expect(first?.className).toBe("inactive-card");
  });
});
