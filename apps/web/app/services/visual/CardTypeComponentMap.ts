import VisualCardCarousel from "#src/components/Visual/Card/Carousel.vue";
import VisualCardMarquee from "#src/components/Visual/Card/Marquee.vue";
import { CardType } from "#src/models/visual/CardType";

// Keyed by card type, so a new type is a compile error until it names the view that draws it, rather than
// Falling through to the carousel
export const CardTypeComponentMap = {
  [CardType.Carousel]: VisualCardCarousel,
  [CardType.Marquee]: VisualCardMarquee,
} as const satisfies Record<CardType, Component>;
