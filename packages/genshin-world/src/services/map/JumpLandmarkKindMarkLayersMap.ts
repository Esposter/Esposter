import type { MapMarkLayer } from "#src/models/map/MapMarkLayer";
import type { JumpLandmark } from "#src/services/world/JumpLandmark";

import { LandmarkKind } from "#src/models/world/LandmarkKind";

// The Statue of The Seven's mark: a white hood round an orb, with a dark lozenge in its point
const STATUE_MARK_LAYERS: readonly MapMarkLayer[] = [
  {
    d: "M0 -26.5C4 -22 10 -20 13 -15.5Q17.5 -9 17.2 -2Q17 5 14.7 9.7L0 26.6L-14.7 9.7Q-17 5 -17.2 -2Q-17.5 -9 -13 -15.5C-10 -20 -4 -22 0 -26.5Z",
    fill: "#fff",
  },
  { d: "M-15 -3a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z", fill: "#3d96c8" },
  { d: "M-13 -3a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z", fill: "#96eef2" },
  { d: "M-8.7 -9a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z", fill: "#fff" },
  { d: "M0 11.5L4.6 17.4L0 23.2L-4.6 17.4Z", fill: "#333" },
];
// Each kind's mark, back to front, its first layer the silhouette its rim is drawn round. Written from the marks'
// Measures on the English PC client's map over Jueyun Karst (`map-overlay-jueyun`) at 1080 high, each told apart by the
// Landmark that stands at its place there and by the official interactive map's icon of the same name. Provisional: a
// Statue of the New Moon takes the Statue of The Seven's, as the official map files it under that label
export const JumpLandmarkKindMarkLayersMap: Readonly<Record<JumpLandmark["kind"], readonly MapMarkLayer[]>> = {
  [LandmarkKind.DomainEntrance]: [
    { d: "M0 -22L21.4 0L0 22L-21.4 0Z", fill: "#fff" },
    { d: "M0 -18.2L18.2 0L0 18.2L-18.2 0Z", fill: "#5b5d5e" },
    {
      d: "M0 -18.2l3.4 3.4h-6.8ZM0 18.2l3.4 -3.4h-6.8ZM18.2 0l-3.4 3.4v-6.8ZM-18.2 0l3.4 3.4v-6.8ZM-11.2 0a11.2 11.2 0 1 0 22.4 0a11.2 11.2 0 1 0 -22.4 0Z",
      fill: "#313636",
    },
    { d: "M-9.3 0a9.3 9.3 0 1 0 18.6 0a9.3 9.3 0 1 0 -18.6 0Z", fill: "#03fdfd" },
    { d: "M-7.4 3Q0 -2.6 7.4 3A8 8 0 0 1 -7.4 3Z", fill: "#cbffff" },
  ],
  [LandmarkKind.StatueOfTheNewMoon]: STATUE_MARK_LAYERS,
  [LandmarkKind.StatueOfTheSeven]: STATUE_MARK_LAYERS,
  [LandmarkKind.TeleportWaypoint]: [
    { d: "M0 -20Q11.5 -12 13 -1Q13 1 12 2.5L0 20L-12 2.5Q-13 1 -13 -1Q-11.5 -12 0 -20Z", fill: "#fff" },
    { d: "M0 -15.3Q8 -10 9.8 -2.8H-9.8Q-8 -10 0 -15.3Z", fill: "#5d6459" },
    { d: "M0 -10.9L7.5 -2.8H-7.5Z", fill: "#41dddf" },
    { d: "M0 -8.4L5 -1.8L0 4.1L-5 -1.8Z", fill: "#2a90d9" },
  ],
};
