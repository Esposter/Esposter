import type { SampledInstrument } from "#src/models/genshinAssets/shared/SampledInstrument";
import type { SoundStart } from "#src/models/genshinAssets/sound/SoundStart";
import type { ProvenanceTool } from "#src/models/provenance/ProvenanceTool";
import type { AnimeStudioOptions } from "#src/models/recreation/animeStudio/AnimeStudioOptions";
import type { PinnedTool } from "#src/models/shared/PinnedTool";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { SampleLibrary } from "#src/models/genshinAssets/shared/SampleLibrary";
import { BLOCKS_DIRECTORY_NAME } from "#src/services/genshinAssets/blocks/constants";
import { checkIsGameRunning } from "#src/services/genshinParity/shared/checkIsGameRunning";
import {
  GAME_EXECUTABLE_NAME,
  GAME_EXECUTABLE_PATH,
  PARITY_DIRECTORY,
} from "#src/services/genshinParity/shared/constants";
import {
  GAME_TEXT_DIRECTORY,
  SCENE_WORLD_AREA_DIRECTORY,
  SCENE_WORLD_AREA_FILE_NAME,
} from "#src/services/genshinText/constants";
import {
  CLI_EXECUTABLE_NAME,
  MAPS_DIRECTORY_NAME,
  PUBLISH_DIRECTORY_NAME,
  TOOLS_DIRECTORY,
} from "#src/services/recreation/animeStudio/constants";
import { PINNED_TOOL_DOWNLOAD_TIMEOUT_MS, WORLD_DATA_DIRECTORY } from "#src/services/shared/constants";
import { MEBIBYTE } from "@esposter/shared";
import { CACHE_ROOT, WINDOWS_ANIMESTUDIO_DIRECTORY } from "@esposter/shared-node/cache";
import { MUSIC_NOISE_BAND_CENTRES, SOUND_EFFECT_FRAME_LENGTH } from "genshin-engine";
import { GameDataset, RegionId } from "genshin-world/definitions";
import { dirname, join } from "node:path";

// What the game's own files are exported into: scratch like every other, kept outside the repository and never
// Shipped. Only the parameters `fit` writes from them, which are ours, enter a package
export const EXTRACTED_DIRECTORY: string = join(PARITY_DIRECTORY, "extracted");
// The layout dump of each of the game's blocks, which every component's layout folder links into. It stands beside the
// Extracted folder, so a copy to another machine takes each component's blocks once, through its links
export const LAYOUT_STORES_DIRECTORY: string = join(PARITY_DIRECTORY, "layouts");
// What a run's folder of blocks it is still dumping is named by, between its store's name and the run's process id
export const STAGED_LAYOUTS_INFIX = ".staged-";
// The folder of a component whose roots are derived from block layouts, which holds those blocks' links apart from the
// Layout its extraction replaces
export const ROOT_LAYOUTS_FOLDER = "root-layouts";
export const ASSET_MAP_NAME = "gi_map";
// The asset map AnimeStudio writes, about a gigabyte of JSON, and the name, type and block of each entry pulled out of
// It as tab separated lines, which a component's search reads in seconds
export const ASSET_MAP_PATH: string = join(EXTRACTED_DIRECTORY, "maps", "assets.json");
export const ASSET_INDEX_PATH: string = join(EXTRACTED_DIRECTORY, "maps", "index.tsv");
const MAP_SCRATCH_DIRECTORY = join(PARITY_DIRECTORY, "tmp", "asset-map");
// Where each shard of the map's blocks is run from while it is mapped: its symlinked blocks and its own asset map
export const ASSET_MAP_SHARDS_DIRECTORY: string = join(MAP_SCRATCH_DIRECTORY, "shards");
// The blocks as the game loads them, each a symlink to its hotfixed copy or its StreamingAssets one, written by the map
// (`linkInstalledBlocks`) and the folder the map, the CAB map and every export open a block through
export const INSTALLED_BLOCKS_DIRECTORY: string = join(MAP_SCRATCH_DIRECTORY, BLOCKS_DIRECTORY_NAME);
// The environment variable that names AnimeStudio's command line in place of the one the build or the Windows unpack
// Leaves
export const ANIMESTUDIO_CLI_ENVIRONMENT_VARIABLE = "GENSHIN_ANIMESTUDIO_CLI";
// AnimeStudio's command line (github.com/Escartem/AnimeStudio) is the CLI the build publishes on macOS.
// Its map is kept there, or in the one unpacked under Downloads on Windows.
// The environment variable can name another CLI instead.
// It writes its CAB map into a `Maps` folder beside its working directory, so it is run from its own folder.
export const ANIMESTUDIO_CLI_PATH: string =
  process.env[ANIMESTUDIO_CLI_ENVIRONMENT_VARIABLE] ??
  (process.platform === "darwin"
    ? join(TOOLS_DIRECTORY, PUBLISH_DIRECTORY_NAME, CLI_EXECUTABLE_NAME)
    : join(WINDOWS_ANIMESTUDIO_DIRECTORY, "AnimeStudio.CLI.exe"));
// AnimeStudio's Maps folder, beside its command line: where each shard of `map` writes its CAB map.
// The CLI reads the merged one from there on every export
export const ANIMESTUDIO_MAPS_DIRECTORY: string = join(dirname(ANIMESTUDIO_CLI_PATH), MAPS_DIRECTORY_NAME);
// AnimeStudio as a tool a provenance stamp names: the stamp keeps the SHA-256 of the binary at its path, never the path
export const ANIMESTUDIO_TOOL: ProvenanceTool = { name: "AnimeStudio", path: ANIMESTUDIO_CLI_PATH };
// The code a genshin assets output depends on, whose commits its provenance stamp lists, for the outputs with no
// Narrower list of their own
export const GENSHIN_ASSETS_PRODUCER_PATHS: string[] = [
  "scripts/src/models/genshinAssets",
  "scripts/src/models/recreation/animeStudio",
  "scripts/src/services/genshinAssets",
  "scripts/src/services/recreation/animeStudio",
];
// The CAB map `map` builds: every serialized file's block and the files it points into.
// It lives in the parity folder, where every reader opens it.
// `placeCabMap` copies it into the Maps folder the CLI reads
export const CAB_MAP_PATH: string = join(EXTRACTED_DIRECTORY, "maps", `${ASSET_MAP_NAME}.bin`);
// The copy of it in AnimeStudio's Maps folder, which the CLI reads on every export
export const ANIMESTUDIO_CAB_MAP_PATH: string = join(ANIMESTUDIO_MAPS_DIRECTORY, `${ASSET_MAP_NAME}.bin`);
// Where the parity check exports each reference block, beside the build and outside the repository
export const PARITY_DIRECTORY_NAME = "animestudio-parity";
// The types the parity check exports, one run each as the Windows reference was taken: the textures and sprites as
// PNG with no export type, the MonoBehaviours as JSON
export const PARITY_TYPE_EXPORT_ARGUMENTS: Readonly<Record<string, readonly string[]>> = {
  MonoBehaviour: ["--export_type", "JSON"],
  Sprite: [],
  Texture2D: [],
};
// The file counts Windows AnimeStudio gives the reference blocks on game 7.1.0, one export run per parity type with
// Group by type, every regular file under each type's folder. A build's export of each must match and log no exception
export const PARITY_REFERENCE_BLOCKS: readonly { block: string; types: Record<string, number> }[] = [
  { block: "00/15508490.blk", types: { MonoBehaviour: 8, Sprite: 246, Texture2D: 325 } },
  { block: "00/10850306.blk", types: { MonoBehaviour: 0, Sprite: 308, Texture2D: 308 } },
  { block: "00/06104869.blk", types: { MonoBehaviour: 16, Sprite: 573, Texture2D: 485 } },
  { block: "00/10418262.blk", types: { MonoBehaviour: 5013, Sprite: 655, Texture2D: 589 } },
  { block: "00/12714647.blk", types: { MonoBehaviour: 36, Sprite: 327, Texture2D: 390 } },
  { block: "00/14949020.blk", types: { MonoBehaviour: 907, Sprite: 184, Texture2D: 229 } },
];
// The environment every AnimeStudio run of the game's files is given: the executable, the game key it reads the blocks
// Under, the asset index its readers look up and the guard holding a run while the game runs
export const GENSHIN_ANIMESTUDIO_OPTIONS: AnimeStudioOptions = {
  blockGuard: {
    checkIsBlocked: checkIsGameRunning,
    reason: "is running: close the game before AnimeStudio reads its blocks",
    subject: GAME_EXECUTABLE_NAME,
  },
  executableHint: `unpack AnimeStudio there or name it in ${ANIMESTUDIO_CLI_ENVIRONMENT_VARIABLE}`,
  executablePath: ANIMESTUDIO_CLI_PATH,
  game: "GI",
  indexCommand: "genshin:assets map",
  indexPath: ASSET_INDEX_PATH,
};
// What a type filter is suffixed with to have AnimeStudio export a type's objects without parsing them: a raw export of
// An object its parser refuses (a shader it misreads) is otherwise dropped
export const ANIMESTUDIO_UNPARSED_SUFFIX = ":Export";
// The block holding the game's deferred passes, `Hidden/Internal-DeferredShading` and `Hidden/DeferredReflections`:
// A scene's stone shader only writes the G-buffer, and these light it, so every component's shaders are read beside
// Them. Found by naming every shader of every block in the asset index from its unparsed raw export
export const DEFERRED_SHADING_BLOCK = "00/04516482.blk";
// A serialized word, the unit a serialized field's offset counts in
export const SERIALIZED_WORD_BYTES = 4;
// A serialized pointer to an object: its file's index into the external references, then its path ID
export const SERIALIZED_POINTER_BYTES = 12;
// The open world's terrain tiles, a kilometre a side from the world's origin, the column of each the world's x over the
// Side and the row its z, named for both (BigWorldTerrain_1_-2.bin, `parseTerrainTileName`), and the texture that
// Draws a tile from afar
export const TERRAIN_TILE_SIZE = 1024;
export const TERRAIN_TILE_REGEX: RegExp = /_(?<column>-?\d+)_(?<row>-?\d+)\.bin$/u;
export const TERRAIN_BASE_MAP_SUFFIX = "_BaseMap";
// How far round a region's centre its ground is fitted and its terrain read, in metres: the valley the screen's views
// See
export const GROUND_RADIUS = 1000;
// The fewest samples a piece's gate is read on, provisionally: a piece under them is refused rather than fitted or
// Split
export const GROUND_GATE_SAMPLES = 1024;
// The side of a ground layer field's cell in metres, where its shares hold the colour Windrise's reference camera sees
// Within the colour gate at a few tens of kilobytes: read off the base maps at that camera, half the side gains a third
// Of a ΔE for four times the bytes, and twice it misses the gate
export const GROUND_LAYER_CELL_SIZE = 32;
// The diffuse of the stone layer the game paints its roads in: on Windrise's tiles its cells run as thin lines along
// The Roads the base maps show, so its cells are the ground's path
export const TERRAIN_PATH_DIFFUSE = "Stages_Mdterrain08_Diffuse";
// The texture slot a material's albedo is sampled from, which the witness reads as a colour
export const MAIN_TEXTURE_SLOT = "_MainTex";
// The colour a material tints that albedo by, linear, which the witness multiplies its texture by
export const MAIN_COLOUR_PROPERTY = "_Color";
// The float a cut-out material clips its albedo's alpha at, which the game's foliage shader reads
export const CUTOFF_PROPERTY = "_Cutoff";
// The suffix AnimeStudio gives the folder it exports a block into when its assets are grouped by source
export const SOURCE_EXPORT_SUFFIX = ".blk_export";
// A move of an exported file is retried this many times, each after the wait below, while Windows holds a lock on it.
// A scanner or the indexer reads what AnimeStudio has just written, and refuses the rename for a moment
export const EXPORT_MOVE_LOCK_ATTEMPTS = 60;
export const EXPORT_MOVE_LOCK_RETRY_MS = 500;
// The extension of the PNG an export writes its textures and sprites as, which the palette and the namecards pick out
// By
export const PNG_EXTENSION = ".png";
// The prefix a character's portrait takes in the game's UI, which the character component exports by name
export const AVATAR_ICON_PREFIX = "UI_AvatarIcon_";
// The installed game's asset blocks, every one AnimeStudio reads
export const GAME_BLOCKS_DIRECTORY: string = join(
  dirname(GAME_EXECUTABLE_PATH),
  "GenshinImpact_Data",
  "StreamingAssets",
  "AssetBundles",
  "blocks",
);
// The copies the game's hotfix downloads put under `Persistent`, which the game reads over the StreamingAssets copy
export const GAME_PERSISTENT_BLOCKS_DIRECTORY: string = join(
  dirname(GAME_EXECUTABLE_PATH),
  "GenshinImpact_Data",
  "Persistent",
  "AssetBundles",
  "blocks",
);
// The asset types an export writes as files, and the types dumped as JSON to rebuild where each mesh stands and what
// Materials it draws with
export const EXPORTED_ASSET_TYPES: readonly AssetType[] = [AssetType.Mesh, AssetType.Texture2D, AssetType.Material];
export const LAYOUT_ASSET_TYPES: readonly AssetType[] = [
  AssetType.Transform,
  AssetType.GameObject,
  AssetType.MeshFilter,
  AssetType.MeshRenderer,
  AssetType.SkinnedMeshRenderer,
];
// The installed game's Wwise audio packages: its sound banks in `Banks*.pck`, its music's sounds in `Music*.pck`
export const GAME_AUDIO_DIRECTORY: string = join(
  dirname(GAME_EXECUTABLE_PATH),
  "GenshinImpact_Data",
  "StreamingAssets",
  "AudioAssets",
);
export const SOUND_BANK_PACKAGE_PATTERN = "Banks*.pck";
export const MUSIC_PACKAGE_PATTERN = "Music*.pck";
// The package the game loads before anything else, whose banks hold the login's own sounds
export const MINIMUM_PACKAGE_NAME = "Minimum.pck";
// What the game's music is decoded into, a reference like every other export: each sound as WAV by its id, and each
// One's pitch classes, which a recording is matched against
export const MUSIC_DIRECTORY: string = join(EXTRACTED_DIRECTORY, "music");
// What the game's sound effects are decoded into, each as WAV by its id, kept for the next match or fit
export const SOUND_DIRECTORY: string = join(EXTRACTED_DIRECTORY, "sounds");
// A sound effect's levels are read at the sounds' own rate in Hann windows of 2048 samples, 25 milliseconds apart
export const SOUND_SAMPLE_RATE = 48_000;
// A Hann window's power over its samples, three eighths, and a real signal's spectrum mirrored
export const SOUND_POWER_SCALE = 2 / (SOUND_EFFECT_FRAME_LENGTH * SOUND_EFFECT_FRAME_LENGTH * (3 / 8));
export const SOUND_HOP_LENGTH = 1200;
// The octave bands a sound is matched by: the music's from 63 hertz up, and 31.5 hertz below them, which a frame's bins
// 23 hertz apart read as their first bin alone
export const SOUND_MATCH_BAND_CENTRES: number[] = [31.5, ...MUSIC_NOISE_BAND_CENTRES];
// A music fit reads its source's spectrum in Hann windows of this many samples at the transcription's rate, a hop of
// The transcription's own apart, so a note's frames line up with the model's: long enough that a low note's harmonics
// Fall in bins of their own, short enough that an attack is not smeared past the window's half
export const MUSIC_FRAME_LENGTH = 2048;
export const MUSIC_HOP_LENGTH = 256;
// The overtones a voice's timbre is measured to, and the frequency past which nothing is read, short of the codec's cut
// At the transcription's half rate
export const MUSIC_HARMONIC_COUNT = 32;
export const MUSIC_MAX_FREQUENCY = 10_000;
// A partial's leakage through a Hann window's sidelobes falls some fifty decibels under its peak by six bins out, as
// Far under a note as a mix's noise sits, so a band's noise is read only that far from every partial, and from at least
// Two such bins
export const MUSIC_NOISE_CLEAR_BINS = 6;
export const MUSIC_NOISE_MIN_BINS = 2;
// A band is given noise only where the game's sound in it is noise-like: its tonal octaves read a median flatness under
// About 0.06 and its noisy ones over about 0.09
export const MUSIC_NOISE_MIN_FLATNESS = 0.07;
// The Gauss-Newton steps refining the voices' noise from its least-squares solve, which settles within a few
export const MUSIC_NOISE_REFINE_STEPS = 20;
// A harmonic is measured only where every other sounding note's harmonics stand at least this many semitones clear of
// It, and the spectrum's bins at least this many
export const MUSIC_CLEAR_SEMITONES = 0.5;
export const MUSIC_CLEAR_BINS = 2;
// Another note's partial in that span covers a reading only when it is expected at least this share of the reading's
// Amplitude: a smaller one moves the reading by under a decibel, inside every band's distance the listening score
// Charges
export const MUSIC_COVER_SHARE = 0.1;
// A value of an instrument is fitted only from at least this many measurements; a harmonic with fewer is left silent
export const MUSIC_MIN_MEASUREMENTS = 5;
// The registers a piece's notes are split into, each played by one fitted instrument
export const MUSIC_VOICE_COUNT = 3;
// How long after a note's end its fade is read, and the share of a level under which a reading is noise: a fade against
// The note's level, a note's peak against the voice's loudest, an overtone against its fundamental
export const MUSIC_RELEASE_SECONDS = 1;
export const MUSIC_NOISE_SHARE = 0.01;
// A note's times are kept to the millisecond and its other values to the thousandth
export const MUSIC_DECIMALS = 3;
// Where the sample libraries' files are cached, each at its pinned commit: only the mappings and the samples a piece's
// Notes play are fetched, not the libraries' gigabytes
export const SAMPLES_DIRECTORY: string = join(CACHE_ROOT, "samples");
// The combinations of one instrument a voice whose least-squares powers are refined against the score's own distance,
// And the halvings of a refinement's step, from doubling a voice's power down to about a twentieth of a decibel
export const SAMPLED_VOICE_REFINED_COUNT = 64;
export const SAMPLED_VOICE_REFINE_STEPS = 6;
// The best combinations a fit's report prints
export const SAMPLED_VOICE_REPORTED_COUNT = 8;
// A recording's sound starts where it first reaches a tenth of its loudest, twenty decibels down
export const SAMPLE_ONSET_SHARE = 0.1;
// The most frames either way a solo render's pitch classes are read against its notes', about a fifth of a second
export const SAMPLED_VOICE_MAX_LAG = 4;
// A shipped recording's bit rate as Opus, one channel's half of the 128 kbit/s Xiph gives as about transparent for
// Stereo music
export const MUSIC_RECORDING_BITRATE = "64k";
// A recording runs to tens of megabytes, past the bound a script's ordinary request is given
export const SAMPLE_DOWNLOAD_TIMEOUT_MS: number = Temporal.Duration.from({ minutes: 2 }).total("milliseconds");
// The most of a sample file held whole, past the largest a library's mapped sample runs to
export const SAMPLE_FILE_MAX_BYTES: number = 256 * MEBIBYTE;
// What a voice's instrument is chosen from: each library's sustained and plucked orchestral instruments and its pianos,
// Harps and tuned percussion, past which an orchestral theme reaches for nothing
export const SAMPLED_INSTRUMENTS: SampledInstrument[] = [
  ...[
    "BassoonSus",
    "CelloEnsPizz",
    "CelloEnsSpic",
    "CelloEnsSusVib",
    "ClarinetSus",
    "ContrabassPizz",
    "ContrabassSusVB",
    "FHornSus",
    "FluteSusNV",
    "FluteSusVib",
    "Glockenspiel",
    "Harp",
    "Marimba",
    "OboeSusVib",
    "SViolinVib",
    "Timpani",
    "TromboneSus",
    "TrumpetSus",
    "TubaSus",
    "TubularBells",
    "UprightPiano",
    "VSUpright1",
    "ViolaEnsPizz",
    "ViolaEnsSusVib",
    "ViolinEnsPizz",
    "ViolinEnsSpic",
    "ViolinEnsSusVib",
    "Xylophone",
  ].map((name) => ({ library: SampleLibrary.Vsco2, mapping: `${name}.sfz` })),
  ...[
    "Chordophones/Composite Chordophones/Concert Harp",
    "Chordophones/Composite Chordophones/Folk Harp",
    "Chordophones/Zithers/Dan Tranh - Normal",
    "Chordophones/Zithers/Grand Piano, Kawai",
    "Chordophones/Zithers/Grand Piano, Steinway B",
    "Chordophones/Zithers/Upright Piano, Knight",
    "Chordophones/Zithers/Upright Piano, Yamaha",
    "Idiophones/Struck Idiophones/Glockenspiel",
    "Idiophones/Struck Idiophones/Hand Chimes",
    "Idiophones/Struck Idiophones/Vibraphone - Soft Mallets",
  ].map((name) => ({ library: SampleLibrary.Vcsl, mapping: `${name}.sfz` })),
  { library: SampleLibrary.DsmolkenDoubleBass, mapping: "d_smolken_rubner_bass_arco.sfz" },
  { library: SampleLibrary.DsmolkenDoubleBass, mapping: "d_smolken_rubner_bass_pizz.sfz" },
  { library: SampleLibrary.KaroryferBigcatCello, mapping: "Programs/vc_arco_sus_map.sfz" },
  { library: SampleLibrary.KaroryferBigcatCello, mapping: "Programs/vc_pizz_basic.sfz" },
  { library: SampleLibrary.OsirisPiano, mapping: "Programs/01-natural.sfz" },
];
// Vgmstream's command line (github.com/vgmstream/vgmstream), which decodes Wwise's own Vorbis, pinned and checked as
// FFmpeg is, into the shared tool cache. Its Windows and macOS archives are pinned beside each other, and the one a
// Machine takes is chosen by its platform
const VGMSTREAM_DIRECTORY: string = join(CACHE_ROOT, "vgmstream");
export const VGMSTREAM_WINDOWS_PINNED_TOOL: PinnedTool = {
  archiveSha256: "6c4a8a3813864fefed081bbd337dbc0ad93bf88e0b92f5db98d7ab258b22dc6c",
  archiveUrl: "https://github.com/vgmstream/vgmstream/releases/download/r2117/vgmstream-win64.zip",
  downloadTimeoutMs: PINNED_TOOL_DOWNLOAD_TIMEOUT_MS,
  executablePattern: "vgmstream-cli.exe",
  isArchive: true,
  toolDirectory: VGMSTREAM_DIRECTORY,
};
// The macOS archive is r2168, since r2117 links the libavformat.62 that Homebrew's FFmpeg no longer ships, so it never
// Loads
export const VGMSTREAM_MACOS_PINNED_TOOL: PinnedTool = {
  archiveSha256: "91fb9da354211acf41c3ea5626c003df1562900be90cb84ad3db278165b43dcb",
  archiveUrl: "https://github.com/vgmstream/vgmstream/releases/download/r2168/vgmstream-mac.zip",
  downloadTimeoutMs: PINNED_TOOL_DOWNLOAD_TIMEOUT_MS,
  executablePattern: "vgmstream-cli",
  isArchive: true,
  toolDirectory: VGMSTREAM_DIRECTORY,
};
// 3Dmigoto's command-line decompiler (github.com/bo3b/3Dmigoto), which writes a compiled DXBC program as HLSL: its last
// Release to ship it on its own, pinned and checked as FFmpeg is, into the shared tool cache
const DECOMPILER_DIRECTORY: string = join(CACHE_ROOT, "3dmigoto");
export const DECOMPILER_PINNED_TOOL: PinnedTool = {
  archiveSha256: "5e72e067dfcb15c36f106efa74d805055eec5314dc84b8fca8e65d835683a1b2",
  archiveUrl: "https://github.com/bo3b/3Dmigoto/releases/download/1.3.16/cmd_Decompiler-1.3.16.zip",
  downloadTimeoutMs: PINNED_TOOL_DOWNLOAD_TIMEOUT_MS,
  executablePattern: "cmd_Decompiler.exe",
  isArchive: true,
  toolDirectory: DECOMPILER_DIRECTORY,
};
// How many programs one run of the decompiler is handed, so their names stay well within Windows' command line
export const DECOMPILER_BATCH_SIZE = 200;
// The catalogue's file in the world data, the regions, areas and subareas people edit
export const CATALOGUE_PATH: string = join(WORLD_DATA_DIRECTORY, "catalogue.json");
// The game's own area table in the community's dump, each area's id and the text id of its name
export const WORLD_AREAS_TABLE_NAME = "WorldAreaConfigData";
// The open world's areas' outlines in the community's dump, the game's own polygon for each of its areas
export const WORLD_AREA_POLYGONS_PATH: string = join(
  GAME_TEXT_DIRECTORY,
  SCENE_WORLD_AREA_DIRECTORY,
  SCENE_WORLD_AREA_FILE_NAME,
);
// The key the open world's subarea labels are published under, one record of every level-two area's name and label
// Point
export const MAP_LABELS_KEY: string = `${GameDataset.MapLabels}/subareas`;
// The field a scene point files the level-two area it stands in under, as the dump obfuscates it: Windrise's statue's
// Holds 201, which the table names Windrise. The point's `areaId` is its level-one area, so it is not this field. The
// Dump leaves the field out of a point at its default, 0, which names no area
export const SCENE_POINT_AREA_FIELD = "KGMHCENIDHG";
// The gadget a scene point stands, by its row in the gadget table
export const SCENE_POINT_GADGET_FIELD = "gadgetId";
// The two places a transport point of the scene holds, each by the fields its position and its turn are in: where the
// Statue, the waypoint or the entrance stands, and where a jump to it lands, a few steps from there
export const SCENE_POINT_STAND_FIELDS = { position: "pos", rotation: "rot" };
export const SCENE_POINT_TRANSPORT_FIELDS = { position: "tranPos", rotation: "tranRot" };
// The open world's scene, whose groups, points, NPC births and transport points the world is placed from
export const OPEN_WORLD_SCENE_ID = 3;
// The open world's scene point file in the community's dump, relative to its folder, and the category its points are
// Filed under
export const SCENE_POINT_FILE = "BinOutput/Scene/Point/scene3_point.json";
export const SCENE_POINT_CATEGORY = "points";
// A tower is fitted in two metre bands, a band merged into the one below while its radius holds within 3% of it, and
// Its numbers kept to the centimetre
export const TOWER_BAND_HEIGHT = 2;
export const TOWER_RADIUS_TOLERANCE = 0.03;
// A tower's mesh at one level of detail, the tower being its name without the level
export const TOWER_MESH_REGEX: RegExp = /^(?<part>LoginScene_Build\d+_\d+)_Lod(?<level>\d)$/u;
// A sculpted landmark is fitted piece by piece, each piece of its meshes as the statue kit's stacks, their sections
// Five centimetres apart: one upright, its radii at 32 angles, or split into as many blades as `STATUE_BLADE_COUNTS`
// Holds, each along its own length, its radii at 12 angles, a blade of fewer than `STATUE_BLADE_MIN_SAMPLES` of the
// Piece's samples left out. A piece is read as `STATUE_FIT_SAMPLE_COUNT` points spread over its surface by area, and
// Each candidate is scored on `STATUE_SCORE_SAMPLE_COUNT` of each surface, its distance over the three centimetres a
// Pixel of the Windrise reference spans at its statue. Its numbers are kept to the millimetre, since a leaf's blade is
// Under a centimetre thick
export const STATUE_ANGLE_COUNT = 32;
export const STATUE_SECTION_HEIGHT = 0.05;
export const STATUE_BLADE_ANGLE_COUNT = 12;
export const STATUE_BLADE_COUNTS: readonly number[] = [1, 2, 4, 6, 10];
export const STATUE_BLADE_MIN_SAMPLES = 20;
export const STATUE_FIT_SAMPLE_COUNT = 20_000;
export const STATUE_SCORE_SAMPLE_COUNT = 2000;
export const STATUE_FIT_DISTANCE_METRES = 0.03;
export const STATUE_DECIMALS = 3;
// A fitted stack is thinned while its wall stays within this share of the lesser of its mean radius and its height,
// Held between the two distances in metres, so a small figure keeps the shape a plinth can lose, and while its colours
// Stay within the share of a channel
export const STACK_THIN_SHARE = 0.08;
export const STACK_THIN_MIN_DISTANCE = 0.008;
export const STACK_THIN_MAX_DISTANCE = 0.04;
export const STACK_THIN_COLOUR = 0.1;
// How many times its mesh's own triangles a part's stacks may draw before the lighter of its two fits is taken
export const STACK_TRIANGLE_BUDGET = 4.5;
// A statue's colour at each of its stacks' vertices is the mean of the colours its piece's export textures paint at the
// Six of the piece's fitted points nearest it, its export material's tint included
export const STATUE_COLOUR_NEAREST_COUNT = 6;
// Every piece of the statue samples and splits from this seed, so the same export always fits the same way
export const STATUE_FIT_SEED = 12345;
// A held weapon is the statue's kit too, finer and read off its mesh cut level (`fitMeshCuts`): a cut each five
// Millimetres, where a guard's scrollwork still reads, or closer on a piece too small to be cut four times so, each
// Ring's radii at 12 angles and none under a tenth of a millimetre, which gives an open sheet a front and a back. Its
// Numbers are kept to that tenth, since a blade is a few millimetres thick. Each piece's axis is chosen on 1,000 points
// Of each surface, a distance of three millimetres weighing as much as the normals' gate
export const WEAPON_SECTION_HEIGHT = 0.005;
export const WEAPON_MIN_SECTION_COUNT = 4;
export const WEAPON_ANGLE_COUNT = 12;
export const WEAPON_MIN_RADIUS = 0.0001;
// A section too thin to round to `WEAPON_DECIMALS` still stands this tall, the least a record keeps
export const WEAPON_MIN_SECTION_HEIGHT = 0.0001;
export const WEAPON_DECIMALS = 4;
export const WEAPON_SCORE_SAMPLE_COUNT = 1000;
export const WEAPON_FIT_DISTANCE_METRES = 0.003;
// The great oak as its export's Lod1 meshes: its canopy's clusters grouped from the leaf's card centres by a seeded
// K-means, the same export always clustering the same way, as many as the shape pass's envelope stops reading nearer
// At, about five cards a cluster (`Oak.reference`)
export const OAK_LEAF_MESH = "Stages_Unique_CyTree01_Leaf_Lod1";
export const OAK_BARK_MESH = "Stages_Unique_CyTree01_Bark_Lod1";
export const OAK_CLUSTER_COUNT = 1280;
export const OAK_CLUSTER_SEED = 12345;
// The oak's trunk and limbs are its bark's first submesh, drawn in its first bark material: the trunk standing on the
// Ground and each limb a tube open where it leaves the trunk or the limb it grows from, traced as the roots are
// (`Oak.reference`)
export const OAK_LIMB_SUBMESH = 0;
// The side of a cell of the oak's leaf normal field, in metres: vertices within a few metres agree to about 18 degrees
export const OAK_NORMAL_CELL_SIZE = 4;
// The oak's surface roots are its bark's second submesh, drawn in its second bark material, each root a tube open only
// Where it leaves the trunk or the root it forks from. Each of the bark's tubes, a root or a limb, is cut every half
// Metre along itself into the loops its centreline runs through, and kept within 5 cm, its radius weighed as its place
// Is (`Oak.reference`)
export const OAK_ROOT_SUBMESH = 1;
export const OAK_TUBE_LEVEL_STEP = 0.5;
export const OAK_TUBE_TOLERANCE = 0.05;
// A tower's surface is unrolled on a grid of an eighth of a unit of its mesh, about a centimetre as the scene scales
// It, fine enough that its carving's edges land within a pixel of the exports' where the login sees the towers nearest,
// And its paint read again on half units, as fine as its loops are traced; a run of its height keeps one tone while
// Each channel of its shade holds within this of the one below; a face standing a unit in from the lathe's radius is a
// Shallow recess (the fluting, a moulding's groove) and four units a deep one (a window, an arch), and a loop or a run
// Of carving over less than this many square units is dropped as a speck
export const TOWER_FACADE_CELL_SIZE = 0.125;
export const TOWER_FACADE_PAINT_CELL_SIZE = 0.5;
export const TOWER_FACADE_SHADE_TOLERANCE = 0.04;
export const TOWER_FACADE_SHALLOW_RECESS = 1;
export const TOWER_FACADE_DEEP_RECESS = 4;
export const TOWER_FACADE_MIN_AREA = 10;
// Paint on a tower's face stands apart from its band where it is this share darker or lighter
export const TOWER_FACADE_PAINT_CONTRAST = 0.12;
// How far a tower's wall profile may stray from the radii its rows stand at, in units of its mesh, once simplified
export const TOWER_PROFILE_TOLERANCE = 0.25;
export const FITTED_DECIMALS = 2;
// Unity turns by Euler degrees about z, then x, then y
export const UNITY_EULER_ORDER = "YXZ";
// A rotation's components are kept to the ten-thousandth, finer than a centimetre over the scene's farthest part
export const ROTATION_DECIMALS = 10_000;
// A scale is kept to five decimals, not to the centimetre: a tower's 0.1028 kept as 0.1 stood its crown metres low
export const SCALE_DECIMALS = 5;
// A walkway's outline is traced on a five-centimetre grid and kept within two centimetres of it, so pieces laid along
// Its diagonal cracks meet with no gap to see their sides through
export const WALKWAY_CELL_SIZE = 0.05;
export const WALKWAY_OUTLINE_TOLERANCE = 0.02;
// What stands this many metres or more over a walkway piece's stone is raised (a curb, a lane's border), kept where it
// Covers this many of the centimetre cells it is read on, and its height kept to the millimetre, a curb being only a
// Centimetre or three high
export const WALKWAY_RAISED_HEIGHT = 0.005;
export const WALKWAY_RAISED_MIN_CELLS = 50;
export const WALKWAY_RAISED_DECIMALS = 3;
// A bridge's or a pillar's hull is carved on a grid of a unit of its own mesh, a tenth of a metre as the scene scales
// It
export const HULL_CELL_SIZE = 1;
// How many meshes a hull fit reads at once
export const HULL_MESH_READ_CONCURRENCY = 4;
// A built mesh's lofts. Each piece of it is read as `LOFT_SAMPLE_COUNT` points, and a point is off the other surface
// Past the piece's tolerance, `LOFT_TOLERANCE_SHARE` of its size and no less than `LOFT_MIN_TOLERANCE` metres. A loft's
// Face is drawn where `LOFT_FACE_COVER_SHARE` of it lies on the mesh. A piece is halved, to `LOFT_MAX_DEPTH` halvings,
// While more than `LOFT_MAX_MISS_SHARE` of its points are off or its distance is past half its tolerance, and the
// Halves are kept where they bring the distance or the points off under `LOFT_HALVING_GAIN` of the whole's. A loft's
// Triangles are charged against its fit, `LOFT_TRIANGLE_COST` of them as much as one tolerance, and a piece of less
// Than `LOFT_MIN_AREA_SHARE` of its mesh's surface, or `LOFT_MIN_AREA` square metres, is left out as trim. A face no
// Loft shows from outside is fitted again, `LOFT_COVER_ROUNDS` times over, while such faces are more than
// `LOFT_MAX_MISS_SHARE` of the surface. A loft is painted by a line up its axis where a channel of its paint or its
// Light runs by more than `LOFT_MIN_TREND`, in linear light, and flat otherwise
export const LOFT_SAMPLE_COUNT = 120;
export const LOFT_SEED = 1;
export const LOFT_MIN_TREND = 0.1;
export const LOFT_MIN_TOLERANCE = 0.15;
export const LOFT_TOLERANCE_SHARE = 0.03;
export const LOFT_FACE_COVER_SHARE = 0.6;
export const LOFT_MAX_DEPTH = 6;
export const LOFT_COVER_ROUNDS = 3;
export const LOFT_MAX_MISS_SHARE = 0.05;
export const LOFT_HALVING_GAIN = 0.5;
export const LOFT_TRIANGLE_COST = 25;
// A loft within this share of the tolerance of its piece lies on it
export const LOFT_EXACT_SHARE = 0.05;
export const LOFT_MIN_AREA = 1.5;
export const LOFT_MIN_AREA_SHARE = 0.001;
// A loft's outline keeps at most this many corners, and none whose loss moves less than this share of its area
export const LOFT_MAX_CORNERS = 8;
export const LOFT_CORNER_AREA_SHARE = 0.01;
// A loft is cut at up to this many heights, no nearer each other than this many metres
export const LOFT_MAX_CUTS = 24;
export const LOFT_MIN_CUT_HEIGHT = 0.25;
export const LOFT_OUTLINE_DECIMALS = 3;
// A flat sheet with a map of its own is read at the corners of cells no larger than this, in metres
export const LOFT_SHEET_CELL = 8;
// A tree's crown is read off this many points of its leaf cards, in this many slices of its height. A slice's ring
// Leaves out this share of its leaves at each side, the stray tips, and a conifer's tier is drawn in to this share of
// The next one's width at its head. The rings are thinned to the ones the profile bends at by a share of the crown's
// Height
export const CROWN_SAMPLE_COUNT = 4096;
export const CROWN_SLICE_COUNT = 9;
export const CROWN_EDGE_SHARE = 0.04;
export const CROWN_TIER_HEAD_SHARE = 0.5;
export const CROWN_TOLERANCE_SHARE = 0.01;
// How far a ratio's cross-ratio in the fitted data may stray from its reference's: a pixel off at each end of widths
// About two hundred pixels across moves it by about a hundredth
export const ARRANGEMENT_CROSS_RATIO_TOLERANCE = 0.01;
// The region data file the open world's landmarks are written to, the one Windrise's landmarks and capitals are fitted
// Into
export const WINDRISE_REGION_FILE = "regions/mondstadt.json";
// The path ID a root's parent is written as
export const ROOT_PARENT_ID = "0";
// How far a world position may stand from the origin and still count as at it, in metres.
// A placement a float off zero is collapsed there all the same.
export const ORIGIN_TOLERANCE_METRES = 0.001;
// How near a placed point's nearest official map point must lie, in game units, for the point to be filed in that map
// Point's region: about nine in ten placed NPCs lie within about twenty of it
export const REGION_MAX_DISTANCE = 100;
// The regions whose ley line blossoms are placed as their outcrop places: the regions the dump's section order table
// Names Sections for. Fontaine, Natlan, Snezhnaya and Nod-Krai wait on that table, so their blossoms stay out until it
// Names them
export const OUTCROP_REGIONS: readonly RegionId[] = [
  RegionId.Mondstadt,
  RegionId.Liyue,
  RegionId.Inazuma,
  RegionId.Sumeru,
];
// A cloud atlas holds its painted clouds in two columns of four rows, each traced on a grid of four texels and kept
// Within one grid cell of it; a texel is the cloud where its alpha passes half, and its lit crown where its red (the
// Light the painter put on it) does
export const CLOUD_ATLAS_COLUMNS = 2;
export const CLOUD_ATLAS_ROWS = 4;
export const CLOUD_TRACE_TEXELS = 4;
export const CLOUD_TRACE_TOLERANCE = 1;
export const CLOUD_COVERAGE_THRESHOLD = 0.5;
export const CLOUD_LIT_THRESHOLD = 0.5;
// A gilded texel's red runs past its blue by this many times, where the stone's are about equal
export const GILDING_RED_BLUE_RATIO = 1.8;
// The login's door: its object and the mesh it draws share this name
export const LOGIN_DOOR_MESH = "LoginScene_Door01_Vo";
// Every piece the walkway is laid from: its paving, its borders and its wings
export const WALKWAY_MESH_REGEX: RegExp = /^LoginScene_Bridge01_\d+_Vo$/u;
// The two sounds the door plays, each found in the package the game loads first by `genshin:assets sounds` against the
// Door recording's burst: a rumble, then a broadband rush 75 milliseconds later, each laid at its mix volume
// (`readGameSoundEffect`)
export const LOGIN_DOOR_SOUNDS: readonly SoundStart[] = [
  { id: 402_626_033, offsetSeconds: 0 },
  { id: 73_142_117, offsetSeconds: 0.075 },
];

export const COMPONENT_NAMES: readonly string[] = Object.values(DerivedAssetComponent);
// The table that pays each character's card its reward, and the material kind of a namecard among the reward's items
export const FETTER_CHARACTER_CARD_TABLE_NAME = "FetterCharacterCardExcelConfigData";
export const NAMECARD_MATERIAL_TYPE = "MATERIAL_NAMECARD";
// The wiki's API, which each wiki reader queries under its own category or page
export const WIKI_API_URL = "https://genshin-impact.fandom.com/api.php";
// Unity's humanoid bone names in the order a rig's humanoid map indexes them, as Mecanim keeps them.
// The avatar's rig reads them and the muscle fit pairs them with the muscles each one drives
export const HUMANOID_BONE_NAMES: readonly string[] = [
  "Hips",
  "LeftUpperLeg",
  "RightUpperLeg",
  "LeftLowerLeg",
  "RightLowerLeg",
  "LeftFoot",
  "RightFoot",
  "Spine",
  "Chest",
  "UpperChest",
  "Neck",
  "Head",
  "LeftShoulder",
  "RightShoulder",
  "LeftUpperArm",
  "RightUpperArm",
  "LeftLowerArm",
  "RightLowerArm",
  "LeftHand",
  "RightHand",
  "LeftToes",
  "RightToes",
  "LeftEye",
  "RightEye",
  "Jaw",
];
// A water mesh's triangle is still water while it rises less than this over its run, its outline is thinned to the
// Corners it bends at by more than this many metres, and a surface of fewer square metres is left out
export const WATER_MAX_SLOPE = 0.05;
export const WATER_OUTLINE_TOLERANCE = 0.5;
export const WATER_MIN_AREA = 4;
export const WATER_OUTLINE_DECIMALS = 1;
// How far, in metres, a water may lie over or under the ground at its shore and still be one that lies on it
export const WATER_MAX_GROUND_DISTANCE = 12;
// The cell the game cuts its water into, in metres across and up: half a tile's side, and as many layers of this height
// As the world has. A cell's water is placed from the cell's centre
export const WATER_CELL_SIZE: number = TERRAIN_TILE_SIZE / 2;
export const WATER_CELL_HEIGHT = 400;
// A traced glyph's paths are written to a tenth of a unit of its 128 unit square
export const GLYPH_SIZE = 128;
export const GLYPH_PATH_DECIMALS = 1;
