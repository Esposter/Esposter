import { BloomResize } from "#src/models/genshinParity/passes/BloomResize";
import { ParityPass } from "#src/models/genshinParity/passes/ParityPass";
import { PARITY_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { join } from "node:path";

// The passes in the order they run, each after every pass it depends on
export const PARITY_PASS_ORDER: readonly ParityPass[] = [
  ParityPass.Inventory,
  ParityPass.Layout,
  ParityPass.Camera,
  ParityPass.Shape,
  ParityPass.Motion,
  ParityPass.Surface,
  ParityPass.Display,
  ParityPass.Light,
  ParityPass.Atmosphere,
  ParityPass.Audio,
];
// The gate a part's place is held to, still or moving: the layout pass's fitted part within this many metres of the
// Exports' object it stands for, and the motion pass's piece of where its clip carries it, twice the centimetre the
// Fitted data is written to
export const PART_GATE_METRES = 0.02;
// The login's families whose surface wavelength the Shape pass reads from their normal angles in the frame, the
// Families a normal detail would lean their normals by
export const SURFACE_WAVELENGTH_FAMILIES: readonly string[] = ["Bridges", "Door", "Towers"];
// The high-pass box the surface wavelength reads its normal angles through, in pixels: a variation longer than it
// Is shape. On the reference's own angles the towers' lobe holds for boxes of 4 to 32 pixels and the bridges' for 16 to
// 128, so 16, so where both hold, 16 is used for both families
export const SURFACE_HIGH_PASS_RADIUS_PIXELS = 16;
// The longest lag a surface wavelength reads, as a share of its family's width: a lobe past it is the object's
// Own size. The bridges' 47 metre repeat is about a quarter of their width and falls outside it. Their 22 metre lobe,
// About a ninth, falls inside it, and is the bridges' detail wavelength (design.md, Decisions). The cap is set before
// The bridges were read, and is not tuned past that reading
export const SURFACE_LAG_CAP_SHARE = 1 / 8;
// The high-pass boxes a normal map's wavelength is read through, in texels: its lobe shifts with the box, and the one
// That holds across most of these boxes is the map's (`chooseHeldLobe`). On the door's map 13 texels hold at boxes of
// 4, 8 and 32, and 39, 96 and 123 at 16, 64 and 128 each
export const TEXTURE_HIGH_PASS_RADII_TEXELS: readonly number[] = [4, 8, 16, 32, 64, 128];
// The gate a landmark's root is held to, the scene's where it stands against its export's, both in metres: a fifth of
// The 0.97 metres a hand offset once stood the statue under its export's root, which read as most of its outline
export const LANDMARK_ROOT_GATE_METRES = 0.05;
// The gate a place on the frame is held to, in a reference's own pixels, a 1080-line recording's edges softening over
// About two: the layout pass's each fitted part from the export it stands for, both projected at the reference's
// Camera; the camera pass's landmarks, root mean square, from where the scene's camera projects them (a reference's own
// Pose bar where it sets one, `getPoseBar`); and the light pass's shadows' edges from the reference's, on average both
// Ways; and the glow's structure, the reference's frame moved across by the same
export const FRAME_GATE_PIXELS = 2;
// The width the shape pass draws ours and the exports' at, wide enough that a stand-in's outline a pixel off shows,
// And its gates: the outlines a pixel apart on average, which the exports' own edges rasterise within, the depth a
// Hundredth off, and the normals ten degrees, where a toon ramp's light barely moves
export const SHAPE_WIDTH = 1280;
export const SHAPE_OUTLINE_GATE_PIXELS = 1;
export const SHAPE_DEPTH_GATE = 0.01;
export const SHAPE_NORMAL_GATE_DEGREES = 10;
// The smallest angle between two normals a float target can tell apart, in degrees: the witness reads each normal back
// From a float target (`FloatType`), whose spacing just under one is 2^-24, so two normals' cosine steps by that at the
// Least; near parallel, one minus the cosine is the angle squared over two, so the least angle is sqrt(2 * 2^-24)
// Radians
export const SHAPE_NORMAL_RESOLUTION_DEGREES: number = (Math.sqrt(2 * 2 ** -24) * 180) / Math.PI;
// The square of a block a family's pixels are split into two halves by, as a chequerboard, so each half spreads over
// The whole surface: the two halves read against each other are the floor a statistic matched in distribution is gated
// At
export const SPLIT_BLOCK_PIXELS = 32;
// The gate a mean colour is held to, a surface's unlit or glow or the clear sky's: within the CIELab distance two
// Colours side by side are just told apart at
export const COLOUR_GATE = 2.3;
// The structure lost, one less its term, is drawn at full red at half a term, and past it a pixel whitens until its two
// Images are nothing alike. A plan's cell is drawn at the average loss of the pixels it gathers, on the same scale
export const LOST_FULL = 0.5;
// The display pass reads at this width, and holds the shipped tone contrast to leaving at most this share more of its
// Light off the plane than the contrast that leaves least: on the login the profile's 0.5 leaves a few hundredths
// More, and its next value, 0.75, about seven tenths
export const DISPLAY_WIDTH = 640;
// The bloom's frames, ours and the reference, are drawn at the reference's own width and resized down to the display
// Width by the same kernel, so neither side is read sharper: `genshin:parity bloom` reads every structure of the bloom
// Chain lower by 0.29 to 0.64 ΔE that way, more than any one structure choice moves it
export const BLOOM_RESIZE = BloomResize.Source;
export const DISPLAY_CONTRAST_GATE = 0.1;
// The bloom's reading covers the reference's scored pixels within this many of one over the bloom's threshold, and
// Compares our frame with the bloom drawn and with it off over them
export const BLOOM_REACH_PIXELS = 32;
// The bloom's reading closes at zero: the drawn bloom reads closer to the reference around its lights than none
// Does where it is negative, and a positive reading is a miss, reported and never tuned away
export const BLOOM_READING_GATE = 0;
// The screens whose scene draws the game's bloom, which take the `isBloomed` prop on. The world's chain sets it off
// (`usePostChain`) and its screen takes no such prop, so a reference of one has no bloom for the reading to tell apart
export const BLOOM_SCREENS: readonly string[] = ["LoginScreen"];
// The light pass reads a reference's shadows at this width, where its gate, two of a 1080-line recording's pixels,
// Spans more than one
export const SHADOW_WIDTH = 1280;
// The atmosphere pass's chequerboards a reference's sky is split in two by, blocks this many pixels across at the
// Clouds' width: from about a cloud's tuft to about a third of the frame's height, where a half still holds sky from
// Every height over the horizon
export const ATMOSPHERE_SPLIT_BLOCK_SIZES: readonly number[] = [32, 64, 128];
// The motion pass's clip played within a hundredth of its pace, about a frame over the door's lift; a frame's moment
// Along its clip refined in steps of a quarter of a millisecond, which a piece rising at metres a second moves a few
// Millimetres in; and the size it draws the scene at, which none of its readings depend on
export const MOTION_PACE_GATE = 0.01;
export const MOTION_STEP_MS = 0.25;
export const MOTION_WIDTH = 640;
export const MOTION_HEIGHT = 360;
// The header of each component's committed report of its passes, the table's columns and its alignment row
export const TABLE_HEADER: readonly string[] = [
  "| Pass | Reading | Value | Gate | Unit | Held |",
  "| :--- | :------ | ----: | ---: | :--- | :--- |",
];
// The heading, the blank line under it and the table's header come before the rows
export const ROWS_START: number = 2 + TABLE_HEADER.length;
// The text each row of the report opens with, before the pass its first cell names
export const ROW_PREFIX = "| ";
// The words a row's held cell says of its reading: yes where it holds its gate, and no where it does not, or where
// No reading was taken
export const HELD_YES = "yes";
export const HELD_NO = "no";
// The cell a diagnostic prints in its gate and held columns, since a diagnostic holds no gate
export const NOT_GATED = "-";
// The directory each component's committed report of its last run of its passes is written to, a file per component
export const PARITY_PASSES_DIRECTORY: string = join(
  REPOSITORY_ROOT,
  "scripts",
  "src",
  "services",
  "genshinParity",
  "passes",
  "snapshots",
);
// The reason a family's depth or normal is read as when ours draws none of it where the exports do
export const NO_OVERLAP_REASON = "no overlap";
// The reason a surface wavelength reads none: its family's normals hold no variation the measure can resolve, or no
// Lobe in it
export const NO_DETAIL_LOBE_REASON = "no detail lobe resolved";
// Each reference's shape pass drawn where its readings lie, ours beside the exports
export const SHAPES_DIRECTORY: string = join(PARITY_DIRECTORY, "shapes");
// The grain fit's solve (`fitSurfaceGrain`): every structure term within this relative error of its exports', which
// Holds the structure's root mean square under the walkway's gate of 0.0268 with room to spare, and the steps it may
// Take
export const GRAIN_TOLERANCE = 0.01;
export const GRAIN_MAX_ITERATIONS = 12;
