# AnimeStudio upstream defects and gaps

The Ooz source AnimeStudio vendors at the pinned commit, `{cache-root}/animestudio-db860e1f/AnimeStudio.Ooz/kraken.cpp`, has the defect below. This is drafted text for Escartem/AnimeStudio.

**Title:** Ooz: the 8-byte match copy reads output not yet written when the match distance is under 8

- `COPY_64` and `COPY_64_ADD` copy eight bytes at once from `dst + offset` `{cache-root}/animestudio-db860e1f/AnimeStudio.Ooz/kraken.cpp` (the `COPY_64` macro, line 472). When the distance is under eight, the source overlaps bytes this copy has not written yet, so the result depends on what the output buffer held before the call.
- Minimal repro: `AnimeStudio.CLI` on `00/10850306.blk` from game 7.1.0, `--types Texture2D`, names set to that block's `UI_NameCardPic_*` entries, `--logger_flags Warning Error`. Stock source: 398 exception lines ("EndOfStreamException", "OverflowException", and an `ArgumentOutOfRangeException` in `ProcessAssetData`) and no textures. With the copy changed to byte-wise when the distance is under eight: no exception lines and 91 textures.
- The stock decoder is also wrong with a zero-filled buffer: against the patched output, 226 of 466 Oodle calls in that block differ.
- Patch: when `dst - src < 8`, copy one byte at a time; otherwise keep the eight-byte copy `scripts/src/services/recreation/animeStudio/buildAnimeStudio.ts`.

```mermaid
flowchart LR
  COPY["COPY_64 copies eight bytes from dst + offset"] -->|"distance under eight"| OVERLAP["source bytes not yet written"]
  BUF["the output buffer"] --> OVERLAP
  OVERLAP --> OUT["output follows the buffer's old bytes"]
```

```c
static inline void oozCopy64(void *destination, const void *source) {
  uint8_t *d = (uint8_t *)destination;
  const uint8_t *s = (const uint8_t *)source;
  if ((uintptr_t)(d - s) < 8) {
    for (int i = 0; i < 8; i++) d[i] = s[i];
  } else {
    uint64_t value;
    memcpy(&value, s, 8);
    memcpy(d, &value, 8);
  }
}
```

- Not established: why the Windows build of the same source is clean on `00/15508490`. An explanation based on x86 store-to-load forwarding is not verified and is not claimed here.
- The Leviathan defect is a separate issue, with its own text below.

**Title:** Ooz (Leviathan): `size_t` match offsets make `dst + offset` overflow, and the copy can read a stale byte

- "Leviathan_ProcessLz" `{cache-root}/animestudio-db860e1f/AnimeStudio.Ooz/kraken.cpp` takes each match's offset as a `size_t`, so `copyfrom = dst + offset` with a negative distance is pointer arithmetic that wraps. That is undefined behaviour, and the optimizer may move a copy's load ahead of the store of the copy before it when the two overlap at distance 8. The x64 build of the same source does not show it, and the arm64 build does.
- Repro: `AnimeStudio.CLI` on `00/06104869.blk` from game 7.1.0, `--group_assets ByType --game GI --types Texture2D`. That makes 604 Oodle calls. In call 601 (3022 compressed bytes, 20864 written) the first byte that differs from the x64 output is at offset 152. There the arm64 build reads 164 from byte 144, a stale value left by an earlier wild copy, where the x64 output has 0, and its output differs from x64 in 324 of 326 chunks. The build logs two exception lines and exports 483 textures where Windows exports 485.
- Patch: `size_t last_offset` becomes `ptrdiff_t last_offset` in the twelve Leviathan literal functions, and `size_t offset = -8` becomes `ptrdiff_t offset = -8` `scripts/src/services/recreation/animeStudio/buildAnimeStudio.ts` (the twelve `last_offset` replacements and the `offset` one, against `{cache-root}/animestudio-db860e1f/AnimeStudio.Ooz/kraken.cpp`, which holds twelve `size_t last_offset` and `size_t offset = -8` at line 3236).
- Result: nine calls 595 to 603 match the x64 fingerprints on input and output, call 601 matches in all 326 chunks, and the run logs no exception line.
- Inferred, not confirmed by reading generated code: the reordering of the load is the optimizer's use of the overflow. The stale read is observed.

**Title:** AnimatorController: the state machine is read into a local and dropped, so the JSON export holds only `m_TOS` and the animation clip list

- `{cache-root}/animestudio-db860e1f/AnimeStudio/Classes/AnimatorController.cs` reads the controller's state machine into a local, `var m_Controller = new ControllerConstant(reader)`, and keeps no field of it. The constructor ends with `// TODO add some more stuff maybe?`, and the class's only fields are `m_TOS` and the animation clip list.
- Repro: `AnimeStudio.CLI` on `00/11877482.blk` from game 7.1.0, `--names '^Monster_Hili_None_01$' --types AnimatorController --export_type JSON`, `--logger_flags Warning Error`. Stock source: the export's top-level keys are `m_TOS` (847 entries), the animation clip list (270 entries), `m_Name` and `Name`. It has no `m_Controller`, so which state plays which clip is not in it.
- Patch: keep the parsed controller on the object, as a public `m_Controller` field, so the JSON exporter writes its layers, state machines, states and blend trees beside the two fields it writes now. Applied to the clone at build by `scripts/src/services/recreation/animeStudio/patchAnimatorControllerExport.ts`; the draft below is its text:

```csharp
public sealed class AnimatorController : RuntimeAnimatorController
{
    public Dictionary<uint, string> m_TOS;
    public List<PPtr<AnimationClip>> m_AnimationClips;
    public ControllerConstant m_Controller;

    public AnimatorController(ObjectReader reader) : base(reader)
    {
        var m_ControllerSize = reader.ReadUInt32();
        m_Controller = new ControllerConstant(reader);
        // the rest is read as before
    }
}
```

- Expected result: the patched export of the same object has an `m_Controller` key whose layers and state machines hold the states, transitions and blend trees the stock reader reads. The stock reader's branch choices stay as they are, so the patch changes what is kept, not what is read.
- Not established: whether the JSON exporter writes a nested class's lists without a further change, since the exporter is not read here; and whether the stock reader reads every monster controller's state machine correctly, since the stock reader selects some branches by the serialized type's hash and no export shows the states yet.

**Title:** AnimeStudio.ACL.DB: the streamer is passed as null, so a Genshin clip's scalar tracks decode from no bulk data

- `DBACL.DecompressTracks` in `AnimeStudio.Utility/ACL/ACL.cs` passes `var streamer = IntPtr.Zero;` under the comment "m_databaseData doesn't seem to be used". A Genshin clip's lowest importance tier is bulk data outside its database: the clip's "m_StreamData" names it, and the database header omits the tier's offset (`bulk_data_offset` is `0xFFFFFFFF`), so the decoder reads it only through the streamer. For an IsGI clip, `AnimeStudio/Classes/AnimationClip.cs` appends that bulk to `m_DatabaseData`, where the decoder does not look.
- The native decoder ("AnimeStudio.ACL.DB/dllmain.cpp") builds a `debug_database_streamer` over the null pointer. Its `is_initialized()` is false, so `database_context::initialize` returns false, "dllmain.cpp" does not check the return, and the scalar tracks are initialized without a database. Its transform tracks decode to unit quaternions with the null streamer too, but their rotations change once the bulk is the streamer (see the result below).
- Repro: `Ani_Avatar_Girl_WalkCycle` from `00/04523043.blk`, game 7.2.0. The Traveler's other three clips have the same layout, with lowest tiers of 5067 to 11887 bytes. Decoded by the native library built from the pinned source (with the compile fix below), the streamer null gives 1396 denormal floats of 25338 and 39 non-finite ones, scalar track 2 flat at zero over 82 samples, and scalar track 35 reaching about 1e38. With the lowest tier's 11802 bytes as the streamer, there are no denormal or non-finite floats, scalar track 2 rises monotonically from 0 to 1.6598, and every transform quaternion has length 1.
- Also observed: the probe's null-streamer read of scalar track 72 is finite values between 1.5863 and 1.6598, where its bulk read is -0.2641 to 0.1716. The managed stock export's curve 72 reads -0.0884 to 0.0025 in a quantized, jittering sequence, so the probe's track index and the export's curve number do not agree. The patched export's curve 72 is one smooth cycle from -0.2641 to 0.1716, the size of a foot goal's lift and offset, so the bulk read is the sensible one.
- Patch (carried by `patchDatabaseStreamer`, which the build applies): the bulk reaches the decoder as its streamer. `DBACL.DecompressTracks` takes the bulk bytes and passes an aligned copy of them where `streamer` was null, `GIACLClip` keeps them apart from `m_DatabaseData` as `m_BulkData`, and the MHY and ZZZ readers pass null as before. The header alone, 88 bytes, as the database buffer gives the same output as the whole buffer with the bulk appended.
- Compile defect in the same source: `relocated_v0` in `acl/decompression/impl/decompression.scalar.h` calls `db->get_hash()` on a wrapper that has no such member, where an earlier call in the same file writes `db->db->get_hash()`. g++ 13 rejects the later call; the one-token fix made the library build. Whether MSVC accepts the pinned line is not established.
- Result, on the Windows PC, from the managed CLI built from the pinned tree with this patch, and the release's native libraries copied over the publish's (ten already matched byte for byte; the publish's FMOD differed from the release's, and the publish carried no glfw3): the four Traveler clips have no denormal and no non-finite float sample (the stock export held 126 to 2908 denormals per clip), every quaternion is unit to 1e-4, and the walk's root curve rises monotonically from 0 to 1.6598 over 81 samples. The body and limb quaternion blocks are unit to 1e-4 too. The feet lift about 27 cm and step about 91 cm, and the body stands about 0.9 m, which the walk's motion should look like.
- Changed by the patch, and not settled: the position and scale tracks match the stock export except 24 Sprint position samples, by up to 0.014 m. The rotation tracks do not: 623 of the walk's 1377 quaternion samples move by more than 0.01 degrees, by up to 2.8 degrees on the weapon bones, while the mean frame-to-frame step barely changes (0.435 to 0.439 degrees). The decoder takes one streamer for the whole clip, so the rotation change arrives with the float fix (inferred, not tested).
- Not established: the foot and hand goals by name. The export names only Transform bones, so the float blocks are identified by their range and position, not by bone.
- The macOS build carries the patch and is not run here. It still builds only the MHY library (`scripts/src/services/recreation/animeStudio/buildAnimeStudio.ts`), so no database decoder is built there, and its database decode is unverified.

## Key files

| File                                                                           | Role                                                                                                                              |
| :----------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/src/services/recreation/animeStudio/buildAnimeStudio.ts`              | Applies the Ooz copy and Leviathan offset edits, and the controller export patch, to the clone the defects are found in, at build |
| `scripts/src/services/recreation/animeStudio/patchAnimatorControllerExport.ts` | Keeps the parsed controller as a public `m_Controller` field, so the JSON export writes it                                        |
| `scripts/src/services/recreation/animeStudio/patchDatabaseStreamer.ts`         | Keeps a Genshin clip's bulk apart and passes it to the database decoder as its streamer, the managed edit the ACL source gets     |

## Sources

- [AnimeStudio](https://github.com/Escartem/AnimeStudio) at the pinned commit `db860e1f9bf0e0314b892782304d44f3ac42c261`, cached at `{cache-root}/animestudio-db860e1f`: its Ooz source `AnimeStudio.Ooz/kraken.cpp` (the `COPY_64` macro and the Leviathan literal functions) and `AnimeStudio/Classes/AnimatorController.cs`, the two files the defects are drafted against.
- The game 7.1.0 blocks each repro names (`00/10850306.blk`, `00/06104869.blk` and `00/11877482.blk`), read by `AnimeStudio.CLI` with the flags the repro gives.
- The game 7.2.0 block `00/04523043.blk`, whose walk clip the streamer defect's repro names, and its clip JSON under `{data-root}/genshin-parity/extracted/locomotion/Girl/04523043/AnimationClip/`, read by the native decoder built from the pinned source.
- The build edits the drafts describe: `scripts/src/services/recreation/animeStudio/buildAnimeStudio.ts`, `scripts/src/services/recreation/animeStudio/patchAnimatorControllerExport.ts` and `scripts/src/services/recreation/animeStudio/patchDatabaseStreamer.ts`.

## Open

The open item that nothing is filed upstream is recorded with its requirement in [the spec](spec.md).

- [ ] **The stock Ooz copy on `00/10850306.blk` logs 398 exception lines and no textures, and the byte-wise copy logs none and exports 91** — no source yet: no run log or output of this repro is on disk under `{data-root}/tools` or the parity folder; the repro's own `AnimeStudio.CLI` run settles it.
- [ ] **The stock decoder with a zero-filled buffer differs from the patched output in 226 of 466 Oodle calls** — no source yet: no comparison output is on disk.
- [ ] **The stock Leviathan build on `00/06104869.blk` makes 604 Oodle calls, differs from x64 at offset 152 of call 601, and exports 483 textures where Windows exports 485** — no source yet: no run log or output of this repro is on disk; the stock run on `00/06104869.blk` settles it.
- [ ] **After the Leviathan patch, calls 595 to 603 match the x64 fingerprints and the run logs no exception** — no source yet: no patched run output is on disk; a run of the patched CLI on `00/06104869.blk` with "ANIMESTUDIO_OODLE_LOG" set settles it.
- [ ] **The x64 build of the Leviathan source does not show the defect, and the arm64 build does** — no source yet: no x64 run output is on disk to compare; an x64 build of that source run on the same block settles it.
- [x] **The patched export writes the controller's state machine into `m_Controller`** — the probe build of the patched source passed the parity check on all six reference blocks, and its JSON export of `Monster_Hili_None_01` from `00/11877482.blk` holds `m_Controller` with two layers and two state machines, beside `m_TOS` (847 entries) and the clip list (270), as the stock export has them (the genshin-assets-enemies change's task 4.0).
- [x] **The Traveler's clips decode through the managed CLI with the bulk as the streamer: the walk clip's root Z rises from 0 to 1.66 metres, its quaternions are unit, and no float curve holds a denormal** — `pnpm -C scripts genshin:assets clips traveler`, run on the Windows PC against the patched CLI: no denormal or non-finite float in any of the four clips, the walk's root curve rising monotonically from 0 to 1.6598, and the quaternions unit to 1e-4. The rotation change is the next item.
- [ ] **Which rotation read is correct for the weapon and finger bones: the patched decode moves 623 of the walk's 1377 quaternion samples by up to 2.8 degrees against the stock read** — no source yet: no reference pose from the game is recorded for those frames; a frame of the game's own weapon and finger pose settles it.
