# Independent rig checks in Blender

Use [MMD Tools](https://github.com/MMD-Blender/blender_mmd_tools) in Blender to compare a supplied PMX rig and its matching motion against the field player at identical times.

## Why deferred

A rest model alone cannot establish the intended foot contacts or poses. The add-on imports motion, but the comparison still needs an authorized motion and a known expected result. Running it on every build would add a compatible Blender and add-on pair to maintain. A change in import settings, scale or axis conversion could move the result independently of the player. This is a dependency assessment. No Blender comparison has been run.

## Cheaper interim

Use [the field player and procedural foot checks](../../../specs/genshin/characters/drawing/design.md#procedural-foot-support) for track ownership, travel, reach, ankle drift and release. Measure the animated skeleton and skinned vertices when investigating deformation. Matching bone names alone cannot establish either.

## Revisit when

A reproducible case on a supplied rig and motion shows an unexplained difference in joint paths, inverse kinematics or deformation. First run an offline comparison with tool versions pinned, coordinates aligned and matched timestamps. Keep a minimal regression fixture if it isolates a player error. Consider automation only if independent cases recur and the result survives repeat imports.
