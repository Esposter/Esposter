# Anime

The anime page at `/anime` is a full-screen art gallery of characters drawn purely with Desmos graphing-calculator expressions — Frieren, Yui, and Azunyan, each a few hundred parametric curves. One drawing shows at a time and fades into the next; the previous and next buttons sit at the screen's edges and an Animate button replays the drawing curve by curve, with no delimiters so nothing else competes with the art. A drawing left stays alive, so returning to it builds no second calculator.

Each drawing is a tiny component pairing an expressions file with `VisualDesmosDisplayGraph` — the same Desmos display component the dashboard's visual system uses, so the page doubles as its showcase.

## Key files

Paths relative to `apps/web/app`.

| File                             | Role                                        |
| -------------------------------- | ------------------------------------------- |
| `pages/anime.vue`                | the page                                    |
| `components/Anime/Carousel.vue`  | one drawing at a time + its navigation      |
| `services/anime/constants.ts`    | the drawing list (async components)         |
| `components/Anime/*.vue`         | one component per character                 |
| `services/anime/*Expressions.ts` | the Desmos expression sets (the actual art) |

## Notes

- The previous, next and Animate controls are siblings of the calculator's element, never drawn into it: a dark drawing is the calculator's own container inverted by a filter, which inverts anything inside it, so a control drawn there takes the inverted colours of its variant and loses its contrast.
- The drawing gives each expression its default colour on a copy, so the expression sets stay as authored and every mount reads them unchanged.
- The carousel keeps two skeletons, and they cover two moments that never overlap. `ClientOnly`'s fallback is the server render and the first client render: it is the only skeleton the server emits, since a server-side async drawing would be loaded and drawn there. `Suspense`'s fallback is the wait for a drawing's chunk once `ClientOnly` has mounted, when the first render's skeleton is already gone. A single shared skeleton would need a component for two elements, which costs more than the copy it removes.
- Adding a drawing is an expressions file, a component thin enough to be all boilerplate, and a `DRAWINGS` entry.
- The area is a finished gallery with no roadmap — it grows when someone makes new art, which is an authoring act, not a feature.
