// How near a locked jump landmark the HUD points to it, and how far it stays pointed to once the player is past the
// Show distance, in metres, as the wiki gives the two. The gap between them keeps the pointer from flickering at the
// Show distance
export const NAVIGATION_POINTER_SHOW_DISTANCE = 30;
export const NAVIGATION_POINTER_HIDE_DISTANCE = 40;
// Provisional: how far in from the screen's edge the navigation mark is held, as a share of the screen, so the mark
// Sits inside the screen. Not yet read off the game's pointer at the edge
export const NAVIGATION_MARK_INSET_SHARE = 0.04;
// Provisional: the metres from the minimap's centre to its rim, not yet read off the game's minimap against the world
export const MINIMAP_RADIUS = 120;
// The night the open map's drawing stands on past the land, read off the English PC client's map over Jueyun Karst.
// Only the overlay reads it; the minimap stands its disc on the terrain's own measured mean colour
export const MAP_GROUND = "#151823";
// Provisional: the map's marks measured off the game's map with the HUD's reference. A mark's radius is a share of the
// Extent a view shows, so it is drawn one size at any view's scale
export const MAP_MARK_SHARE = 0.02;
// A mark's radius on the open map: 14.5 of the reference's pixels, the radius a mark's shapes are measured against,
// Over the 1920 the view is across. The minimap keeps its own share, its view being a fraction of the open map's extent
export const MAP_MARK_RADIUS_PIXELS = 14.5;
export const MAP_OVERLAY_MARK_SHARE = MAP_MARK_RADIUS_PIXELS / 1920;
// How far in from the view's edge the arrow of a player out of view is held, as a share of the view's larger side: the
// Middle of the reference's disc stands 75 of 1920 pixels in from its right edge
export const MAP_HELD_ARROW_INSET_SHARE = 75 / 1920;
// An area's name and its progress line, each a share of the open map's extent so they are drawn at the view's
// Own scale. Read off the English PC client's map over Galesong Hill (yt-kgW2IgWKukg at 4.6 seconds, 1080p): the name's
// Capitals 28.8 pixels high and the line's 16.0, their middles 45.9 apart, which Signika's capitals, 0.706 of its size
// As the page draws them, take at these sizes at the default view's 4.8 pixels a metre
export const MAP_LABEL_SHARE = 0.02125;
export const MAP_PROGRESS_SHARE = 0.012;
export const MAP_PROGRESS_OFFSET_SHARE = 0.0227;
// A subarea's name, its capitals 30 pixels high in the reference's English map over Jueyun Karst at 1080 high.
// Those capitals are 0.706 of the size the page draws them at, so the name is 0.0221 of the view's extent
export const MAP_SUBAREA_LABEL_SHARE = 0.0221;
// The metres across the map's width at the zoom the reference draws its subarea names at, solved with the view's centre
// From where the reference (`map-overlay-jueyun`) draws thirteen waypoints and domains whose places are the scene's own
// Points, which it then puts within six pixels of. That is also where its slider's thumb stands by default.
// It is the furthest zoom the labels are drawn at, and the open map's default view.
// The names hide when the view is further out than it.
export const MAP_REFERENCE_ZOOM_METRES = 1805;
export const MAP_REFERENCE_CENTRE = { x: -1076.3, z: -2782.5 };
// How far the reference sets six subarea names from the published points, which are their outlines' means.
// Each entry is the offset in catalogue metres from a name's point to its ink's centre in the reference's view.
// It is keyed by the name's text id and measured off `map-overlay-jueyun`.
// The six are Huaguang Stone Forest, Qingyun Peak, Jueyun Karst, Mt. Hulao, Nantianmen and Cuijue Slope.
// The seventh the reference names, Mt. Aozang, stands within twelve pixels of its point, so it has none
export const MAP_SUBAREA_LABEL_OFFSETS: Readonly<Partial<Record<string, { x: number; z: number }>>> = {
  "455287262": { x: -92.4, z: 108.3 },
  "1198567662": { x: 25.5, z: -76.6 },
  "1812998582": { x: 58, z: -103.2 },
  "2598253758": { x: -17, z: -77.7 },
  "3734778318": { x: -177.1, z: -55.5 },
  "4268537278": { x: -56.7, z: -48 },
};
// Provisional: the metres across the map's width at the slider's two ends, the closest and the furthest zoom. The range
// Is spaced so the default sits where the reference's slider thumb does, and is read off the game's levels when
// Measured
export const MAP_VIEW_METRES_MIN = 458;
export const MAP_VIEW_METRES_MAX = 12_836;
// Provisional: the share of the slider's track one wheel unit moves the zoom, a notch of the wheel moving it about a
// Tenth of the track. Not yet read off the game's wheel
export const MAP_WHEEL_ZOOM_SHARE = 0.0015;
// The slider's track in its own drawing's units, its top and its height, its drawing being that many units high
export const MAP_ZOOM_TRACK_TOP = 43;
export const MAP_ZOOM_TRACK_HEIGHT = 194;
export const MAP_ZOOM_DRAWING_HEIGHT = 270;
// The pixels a press must travel before it pans the map, so a press that stays put still chooses a landmark
export const MAP_DRAG_THRESHOLD_PIXELS = 4;
// The side of the square of land one pixel of a region's relief shows, in metres: about four of the screen's pixels at
// The map's default view, so a region of several kilometres is still one small picture
export const RELIEF_CELL_SIZE = 4;
// How long a jump's fade to the loading screen takes, and its fade back in, in milliseconds. Read off the cross-region
// Teleport clip yt-UVCdkuNpmf4-world-teleport.mp4, which runs at 60000/1001 frames a second, so a frame is 1001/60 ms:
// The fade out is the 48 frames from the last still within 5 of the map's darkness (frame 63) to the first within 5 of
// The loading screen's plateau (frame 111), and the fade in the 12 frames from the last plateau still (frame 164) to
// The first within 5 of the world's darkness (frame 176). A cross-region teleport loads longer than a near one
export const TELEPORT_FADE_OUT_MS = 801;
export const TELEPORT_FADE_OUT_DURATION = `${TELEPORT_FADE_OUT_MS}ms`;
export const TELEPORT_FADE_IN_MS = 200;
export const TELEPORT_FADE_IN_DURATION = `${TELEPORT_FADE_IN_MS}ms`;
// The stand-in a Teleport Waypoint draws until its own model is built: one pillar in one colour, standing where its
// Arrival is
export const WAYPOINT_STAND_IN_COLOR = "#c9b26b";
export const WAYPOINT_STAND_IN_HEIGHT = 3;
export const WAYPOINT_STAND_IN_WIDTH = 1.5;
