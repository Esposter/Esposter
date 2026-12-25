// Where the map's edge holds the arrow of a player out of its view, in the view's metres from its centre, and how far
// The arrow is turned toward them, in degrees clockwise from up
export interface HeldMapPlace {
  turn: number;
  x: number;
  y: number;
}
