# Using a Demucs stem to accept the door formation sound

The idea was to score the synthetic formation cue against the remainder after music separation on a mixed capture.

## Why not

[Demucs](https://github.com/facebookresearch/demucs) separates songs into drums, bass, vocals and other audio by default. No output identifies the door. Its impacts could land with drums, its rumble with bass and its tail with the accompaniment. Without independent stems we could reward the separator's errors. The [formation controls](../../../specs/genshin/sound-effects/design.md#formation-evidence) already disagree on whether delaying the entire cue is better.

The original repository is archived. Maintaining a Python environment and model weights would add cost without resolving the missing reference. This assessment uses the documented outputs. We did not benchmark separation quality.

A separated signal can suggest where to listen. To use a separator for acceptance, first measure onset and level errors on held-out mixtures with known isolated effects and music. A separate authorized take with a music-only control remains the direct test.
