# Lumine's shading

Lumine (the game's "PlayerGirl") is drawn by the game's own "Character_Base_Uber" shader, the same shader for all four of her materials (`{data-root}/genshin-parity/extracted/characters/playergirl/inventory.md` names `Character_Base_Uber`). This page gives the body's shading as equations, read from the programs that draw it. Each equation is tagged:

- **Exact:** read from a program, its register and constant use, or its keyword set. The program is named where it matters.
- **Provisional:** the structure is read, but a name, a binding or a fitted number is not yet confirmed, and the reason is given.

Hair and face are written in their sections. The open items are at the end.

## What her materials select

The table below is not read from the materials' bytes: the material export carries no enabled-keyword list (`{data-root}/genshin-parity/extracted/characters/playergirl/inventory.md`, line 29), so which keywords each material enables is open (see Open). The names are the shader's own.

| Material | Keywords set                                                                          |
| :------- | :------------------------------------------------------------------------------------ |
| Body     | "METAL_MAT", "SHADOW_RAMP_ON", "TOON_LIGHTMAP_ON", "TOON_SPECULAR_ON"                 |
| Dress    | "BACK_FACE_ON", "METAL_MAT", "SHADOW_RAMP_ON", "TOON_LIGHTMAP_ON", "TOON_SPECULAR_ON" |
| Face     | "FACE_MAP_NEW_ON", "TOON_LIGHTMAP_ON", "TOON_SPECULAR_ON"                             |
| Hair     | "SHADOW_RAMP_ON", "TOON_LIGHTMAP_ON", "TOON_SPECULAR_ON"                              |

- **"TOON_SPECULAR_ON" is not a keyword of Character_Base_Uber's programs, but nine sibling character shaders define it.** None of the 1,553 programs of `Shader#0` (Character_Base_Uber) lists it, so no program of her shader is selected by it. It is in the keyword sets of Shader#6, #10, #13, #40, #49, #55, #59, #66 and #70, 664 programs in all (`{data-root}/genshin-parity/extracted/playergirl/shaders-09032823/programs/Shader/Shader#N/programs.tsv`), and the parameter tables of fourteen `Shader#N.dat` files name it. The specular is gated by the material's own floats instead ("_UseSpecular", "_Shininess", "_SpecMulti").
- **The program is picked by the keywords that do exist.** The uber's programs are named by pass, stage and keyword set (`readShaderPrograms`). A body's variant is one whose material keywords are exactly "METAL_MAT", "SHADOW_RAMP_ON" and "TOON_LIGHTMAP_ON", and no program has only those: every candidate also carries engine-wide keywords ("LOD_FADE_CROSSFADE", "MHY_SKINMESH_ENABLE_VSSKINNING", "ENABLE_PACK_NORMAL_ON" and the like). The candidates fall into 76 engine-wide sets. Exact on the material match; Provisional on which engine-wide set the game draws Lumine with, since it is set at runtime and is not in the program's bytes.
- **The body's four texture slots** are "_MainTex", "_LightMapTex", "_MTMap" and "_PackedShadowRampTex". The variant also samples "_MTSpecularRamp" and "_EyeMask". Provisional: the register each slot is bound to is taken from the order the program's own parameter table lists the textures, which matches the sampling sites but is not yet checked against a binding.

The model draws five LOD0 meshes under its root "Avatar_Girl_Sword_PlayerGirl_Model" in the Partner prefab's tree: "Body" (12,022 vertices in three submeshes, Hair 2,305 triangles, Body 11,166 and Dress 1,166, 14,637 in all), "Face" (877), "Face_Eye" (1,113, the eye sockets the face leaves open), "Brow" (52) and "EyeStar" (90), with "Body_LOD1" to "Body_LOD3" beside them in the same block (Exact on the counts and on the root). Each mesh is the one its renderer's pointer names, through the renderer's CAB's externals: "Body", "Face_Eye", "Brow" and "EyeStar" match the dump of "cab-3bec6b44" alone by vertex count, and that CAB's "Body" has 114 bind poses for its renderer's 114 bones. "Face" (877 vertices) matches "cab-3bec6b44" and "cab-2891f49d" alike, and both have 3 bind poses, so which CAB it is stays Provisional until its renderer's pointer is read. Each mesh's bind poses equal its renderer's bones, which the writer asserts: "Face" has 3, "Face_Eye" 1, "Brow" 1 and "EyeStar" 2 (Exact). "Face", "Face_Eye", "Brow" and "EyeStar" draw the one material "Avatar_Girl_Sword_PlayerGirl_Mat_Face", so they share one shading and one face threshold. "EyeStar"'s UVs sit at 0 to 0.03, so it samples the face material's "_MainTex" at its corner. "EffectMesh" (110 vertices) draws the generic "miHoYoDiffuse" material, which the dump gives no textures for, so it is left out: the effect shell (an untextured placeholder material) is not drawn; the effects that fill it are not built. Whether the game draws "Face_Eye" and "Brow" through a stencil pass, so the brows show through the hair, is not yet read from a program and is not built. Which LOD the game draws up close is Provisional: the prefab's root carries no LODGroup, and the renderer that binds each LOD is not yet identified. The textures are 1024 with a full 11-mip chain, and no other block holds a higher mip (Exact).

### The base programs

Each program is named by its index in the uber's named list: pass, then stage (fragment before vertex), then record order. In the `shaders-09032823` dump the index is the same in a program's `NNNNN.dxbc` file and its line in that shader folder's `programs.tsv` (`{data-root}/genshin-parity/extracted/playergirl/shaders-09032823/programs/Shader/Shader#N/`), in all 176 folders and 13,435 programs (Exact on the file names and on the stage each file's shader model reads; the keyword check is that each Fragment program with BACK_FACE_ON reads SV_IsFrontFace, true in all 1,860 rows, where a one-step shift breaks it in 56). An index is valid only with the dump it cites: the `shaders/asm/uber` listings number their programs differently. Each material's base variant is one keyword set with a pixel program, chosen by the rule in the Decisions below. The variant's programs are (listings named by the pattern `{data-root}/genshin-parity/extracted/shaders/asm/uber/NNNNN.asm`, where `NNNNN` is the program's index and the pattern is not one file; the stage each listing shows is given in the note below the table):

| Material | Pass      | Stage          | Program index | Container |
| :------- | :-------- | :------------- | ------------: | :-------- |
| Body     | "BODY"    | Pixel          |           460 | D3D       |
| Body     | "BODY"    | Not identified |           795 | D3D       |
| Hair     | "BODY"    | Pixel          |           272 | D3D       |
| Hair     | "BODY"    | Not identified |           753 | D3D       |
| Face     | "BODY"    | Pixel          |           432 | D3D       |
| Face     | "BODY"    | Not identified |           788 | D3D       |
| Face     | "OUTLINE" | Pixel          |           885 | D3D       |
| Face     | "OUTLINE" | Pixel          |           958 | D3D       |

Programs 795, 753 and 788 are pixel programs, so the vertex stage of the body, hair and face rows is not identified: `00795.asm` is a `ps_5_0` pixel program with one `SV_Target`, and 00753 and 00788 are the same. Every listing carries the D3D disassembler header, so the containers in the table are all D3D.

Candidates before the choice: body 124 pixel and 41 vertex, hair 60 and 5, face 68 and 30, the face's outline 16 and 24 (Exact). Each count is the programs whose keyword set holds a material's keywords and none of the excluded ones. Body: "METAL_MAT", "SHADOW_RAMP_ON" and "TOON_LIGHTMAP_ON", without "BACK_FACE_ON" or "FACE_MAP_NEW_ON". Hair: "SHADOW_RAMP_ON" and "TOON_LIGHTMAP_ON", without those two or "METAL_MAT". Face: "FACE_MAP_NEW_ON" and "TOON_LIGHTMAP_ON" in the "BODY" pass, without "BACK_FACE_ON" or "METAL_MAT". The outline takes the face's rule in the "OUTLINE" pass.

## Decisions

- **The base variant.** A material matches many candidate programs, because engine-wide keywords (shadows, fog, light probes and the like) are runtime state the material does not set. A candidate carrying another Lumine material's own keyword is not a candidate for it: "BACK_FACE_ON" and "FACE_MAP_NEW_ON" exclude the body, for instance. The base variant is the keyword set, among those with a pixel program, with the fewest keywords beyond the material's own set. Two sets tied on that count go to the one whose two programs are both DXBC (SHEX) over a DXIL one (Provisional: no listing carries a DXIL marker, see the note under the table), and a tie past that goes to the lowest index. The equations are read from the base variant's pixel program, and its vertex program is not yet identified (see the note under the table).
- **A pack's light area and band width are derived, not fitted.** A pack's toon is drawn for MMD's lookup, which reads it down its whole column at `0.5 + 0.5 * (N . L)`. Under the flat lightmap the threshold runs linearly in `N . L` from `z(-1)` to `z(1)`, so the defaults take the light area `W = z(1) = (0.5 + 0.5 + 0.4975) / 2` and the band width `w = 0.4975 / W` (`packages/genshin-engine/src/character/shading/constants.ts`'s `DEFAULT_LIGHT_AREA` and `DEFAULT_RAMP_WIDTH`), and the column is then MMD's exactly: `x` is `0.5 (1 - N . L)` by algebra on those constants and the threshold of `packages/genshin-engine/src/character/shading/createToonThresholdNode.ts`'s `createToonThresholdNode`, so it stays within `[0, 1]` and the clamp in `packages/genshin-engine/src/character/shading/createRampColumnNode.ts`'s `createRampColumnNode` is never reached. A pack's toon is read with its row unread: `packages/genshin-engine/src/character/createCharacterMaterial.ts`'s `createCharacterMaterial` sets the vertical layout, and `packages/genshin-engine/src/character/shading/createRampUvNode.ts`'s `createRampUvNode` reads the column at a fixed 0.5 across for it. A pack is drawn as its own toon was authored, and no material value is copied.
- **An engine-wide keyword's addition is noted only where it touches the shade**, as one line under the equation it changes, such as a shadow keyword's attenuation factor. The equation itself is written once, never a second copy per keyword.
- **A PMX sphere is laid over the diffuse, not read as the metal map.** The metal gate reads the lightmap's red above 0.9, and a PMX file has no lightmap, so a PMX sphere passed as "_MTMap" never reaches its branch, whatever its mode. MMD's loader lays a sphere over the diffuse before the toon lighting, so a Multiply or Add sphere is that composite on `M.rgb * tint`, read through the normal's view-space x and negated y (the file's top is the surface that faces up). An AdditionalUv sphere is laid over nothing (`packages/genshin-engine/src/character/checkIsPmxSphereDrawn.ts`'s `checkIsPmxSphereDrawn`). The metal branch stays the game's own, for a model that ships a lightmap and a matcap. Provisional: the pack's sphere is the nearest stand-in for a game input the page does not have.
- **The outline's width knots are one value.** A material's `outlineWidthKnots` is one `OutlineWidthKnots`, the shape the outline's edge takes, not two tuples. A material that names neither knot set takes `UNIT_OUTLINE_WIDTH_KNOTS` (a scale of one at each depth), so its width is as drawn, and a material that names one keeps the unit values for the other.

## The pass classes

The uber's compiled programs, by their own output signatures (Exact on each class's signature):

| Class               | Signature                                             | Programs |
| :------------------ | :---------------------------------------------------- | -------: |
| Deferred (G-buffer) | pixel program, 6 colour targets                       |      678 |
| Deferred (G-buffer) | pixel program, 7 colour targets (the 7th is RGBA)     |      336 |
| Single target       | pixel program, one RGBA target (forward or meta)      |      149 |
| No colour           | programs with no colour target (vertex-only or depth) |      390 |
| MotionVectors       | a two-channel target                                  |        0 |

The class counts are Provisional: the listing directory holds more files than the table's programs (`{data-root}/genshin-parity/extracted/shaders/asm/uber`), and no listing carries a DXIL marker.

## The body's Deferred pass

The body's pixel program writes six targets, and the lit colour is built from the lightmap, the main texture and the packed ramp.

### Inputs (per pixel)

- `N`: the interpolated normal, flipped by the front-face flag. Exact.
- `Lm`: "_LightMapTex". Its red is the specular's weight (Exact: the specular term multiplies by it) and the source of the metal mask (Exact on the gate's operand, see the metal gate), its green the toon threshold only, its blue the specular's gate, and its alpha the region. The green is not read by the emission (Exact).
- `M`: "_MainTex", with alpha `a_M`.

### The region

The lightmap's alpha selects one of five regions. Exact on the toggles and the thresholds, read from the body's region code: file 00000 of `{data-root}/genshin-parity/extracted/characters/playergirl/export/shader-programs/Shader#0/` (file order; index 1407 of the parsed order in `{data-root}/genshin-parity/extracted/playergirl/shaders-09032823/programs/Shader/Shader#0/programs.tsv`, a BODY fragment program) compares the alpha with 0.8, 0.4, 0.2 and 0.6 in its lines 106 and 111, and lines 104 to 121 select each region with its toggle, at the slots that variant's parameter table names. The alpha is the sample of texture register `t0`, whose binding is still open (see Open):

```text
region(A) = 2  if A >= 0.8 and _UseMaterial2 != 0
          = 5  if 0.6 <= A < 0.8 and _UseMaterial5 != 0
          = 3  if 0.4 <= A < 0.6 and _UseMaterial3 != 0
          = 4  if 0.2 <= A < 0.4 and _UseMaterial4 != 0
          = 1  otherwise
```

The toggles are read from the constant buffer at slots that each listing's own parameter table names, so the slot differs by variant. Across the 292 body fragment listings that hold the region code, there are six slot sets; the most common (102 listings) reads `_UseMaterial2` to `_UseMaterial5` from `cb0[233].x`, `cb0[238].w`, `cb0[244].w` and `cb0[250].w`, and the next (68 listings, file 00000's set) from `cb0[234].x`, `cb0[239].w`, `cb0[245].w` and `cb0[251].w`. Every listing tests each toggle with a comparison against zero and selects each region with a `movc` that gives 2, 3, 4 and 5. The parser matches the tables to the first constant buffer only, so the buffer index is Provisional, while the slots are Exact.

Each region past 1 takes its own colour, emission and specular values from its material block ("_Color2" to "_Color5", "_EmissionColor_MHY2" to "_EmissionColor_MHY5", "_SpecularColor2" to "_SpecularColor5", and the rest of each block). Exact on the selection; the block names are the uber's own.

### The metal gate

```text
metal = (Lm.r > 0.9)
```

Exact on the threshold: the program compares the literal 0.900000 with the lightmap's red as `lt 0.900000, Lm.r`, so `metal` holds strictly above 0.9. The lightmap is the texture the gate reads in all 100 body listings of the "shaders-09032823" dump (`{data-root}/genshin-parity/extracted/playergirl/shaders-09032823/programs/Shader/Shader#0/`, for example `00194.asm` lines 134 and 315), and the literal 0.930000 appears in none of them.

Where `metal` holds, the colour is a matcap read of "_MTMap" at the view-space normal, mixed between "_MTMapDarkColor" and "_MTMapLightColor" (Exact on the arithmetic, read from `00194.asm` lines 317 to 329). The view-space normal is the shading normal's `y`, `z` and `w` rotated by constant buffer 2's rows 14 to 16, which the layout reader does not name. The matcap's UV is `u = 0.5 + 0.5 * _MTMapTileScale * n.x / |n|` and `v = 0.5 + 0.5 * (n.y + c) / |n|`, where `c` is the fourth component of constant buffer 0 register 312, which the layout names "_MTSpecularOffset"; `|n|` is taken over `(n.x, n.z, n.y + c)`. The matcap sample is multiplied by "_MTMapBrightness" and clamped to 0 to 1 before the mix.

The matcap's texture slot is not the same in every body variant of that dump: it is "t2" in 50 listings and "t3" in the other 50, and no keyword separates the two. So the slot is named by the colour constants it feeds, not by a fixed slot. Provisional on the matcap's rendering, which is not yet checked against a rendered metal. Constant registers also differ per listing (for example "_MTMapBrightness" is `cb0[274].y` in `00194.asm` and `cb0[261].y` in `00038.asm`), so a constant is named by the layout, not by its register.

### The ramp row

Outside the metal gate the colour is shaded on the packed ramp. The ramp's rows are per region:

```text
v_row(r) = 0.05 + 0.1 * (r - 1)      (first row, Exact)
v_row2(r) = 0.55 + 0.1 * (r - 1)     (second row, used where _CoolShadowColorOrTex is set, Exact)
```

Both are sampled at `1 - v`, so a region's row is read from the ramp's own bottom-up layout (Exact on the coordinate, Provisional on the ramp's row order, which is the Body_Shadow_Ramp's rows as the texture reports them).

### The shade term

The ramp is sampled at a column `u` and a row `v`, read from the program's sampling sites (Exact):

```text
W  = "_LightArea"
x  = clamp((W - z) / W / w, 0, 1)
u  = 1 - x          (0 where the program's "v8.w" exceeds 1e-5)
S  = "_PackedShadowRampTex".sample(u, 1 - v_row(r)).rgb
```

`z` is the toon threshold, with its three branches read from the program's compare chain (Exact on the form, Provisional on the vertex input "v1.x" as the vertex colour's AO). The sun term `N_v` is a half Lambert with a scale of 0.4975 (Exact on the literal 0.497500 in the multiply-add, `00194.asm` line 279, which 74 of the 100 body listings of the "shaders-09032823" dump hold). The body's program takes it per pixel from its shading normal `N` and the light direction `D`, and the vertex programs that hand it to the hair's write the same form. In `00194.asm`, `N` is the shading normal normalised, unless its `w` exceeds 0.99, when it is the vertex normal `v7.xyz`. `D` is "mhy_AvatarLightDir" (`cb0[285]`), unless `cb0[289].w` is above zero, when it is "mhy_CharacterOverrideLightDir" (`cb0[289]`), or "mhy_CharacterOverrideLightDirInShadow" (`cb0[290]`) where the vertex's `v7.w` is nonzero. The 26 listings of the same dump whose matcap is in "t2" and that have no such multiply-add are not traced:

```text
N_v = 0.4975 * (N . D) + 0.5
L  = (_UseLightMapColorAO > 0.001) ? Lm.g : 0.5
Q  = 2 * (L - 0.5) * |L - 0.5| + 0.5
Q' = (_UseVertexColorAO != 0) ? Q * AO_v : Q
z  = 0 if Q' < 0.05;  1 if Q' > 0.95;  else (Q' + N_v) / 2
```

`w` is "_ShadowRampWidth", scaled by the vertex's ramp weight when "_UseVertexRampWidth" is set (Exact):

```text
w = (_UseVertexRampWidth != 0) ? max(2 * v1.y, 0.01) * "_ShadowRampWidth" : "_ShadowRampWidth"
```

Where the cool shadow is on ("_CoolShadowColorOrTex"), the row is read twice, at the first and second row, and mixed by "_ES_CharacterColorTone" (Exact on the mix; the rows are the two equations above).

`z` is per pixel and has no single value. The constant in `w` is the game's "_ShadowRampWidth", 1 in each of the four materials that `{data-root}/genshin-parity/extracted/playergirl/avatar.json` gives it, before the vertex factor of its equation.

### The lit colour (partly open)

The non-metal branch builds the lit colour from these terms, in the order the program applies them (Exact on each term and its operator, Provisional on the light factor and the hit terms):

```text
Mc   = M.rgb * tint                        (tint: "_Color" for region 1, "_Color2" to "_Color5" for the others)
Lit  = Mc * S * "_ES_CharacterMainLightBrightness"
Em   = Mc * "_EmissionColor_MHY" * "_EmissionScaler"   (the region's own colour and scaler)
E    = ("_MainTexAlphaUse" == 2 and a_M > 0.01) ? a_M : 0
C0   = lerp(Lit, Em, E)
Spec = step(1 - Lm.b, pow(max(N . H, 1e-5), "_Shininess")) * Lm.r * "_SpecularColor" * "_SpecMulti"
C    = (C0 + "_SpecualrInShaow" * Spec * brightness) * "_LightColor0".rgb
```

The emission's factor `E` is the main texture's alpha, gated, and not the lightmap's green. The program adds a dissolve term to it, which is zero while "_DissolveValue" is zero, and the body's values set "_MainTexAlphaUse" to two (Exact on the gate and the factor's form; Provisional on whether a pack's diffuse alpha ever holds the emission). A material whose alpha use is not two has no emission at all, so a pack that does not set it draws its lit colour alone.

`H` is the half vector of the view and the light, and `N` is "v7" (Exact on its form). The specular's own weight is "_SpecualrInShaow", added, not an attenuation of the specular. The light factor `f` is "min(2 * _LightColor0.w, 1)" where "mhy_AvatarLightDir.w" exceeds 0.5, and 1 otherwise, and it scales the specular and the lit colour in the branch that tests it (Provisional on its meaning). The main light's colour scales the lit colour and the specular, and not the emission (Provisional on the order; the material leaves `f` out, since the world's light carries no strength beside its colour). The rim and hit terms ("_ElementRimColor", "_HitColor") are added after this (Provisional on the order). The outputs use `C` through the desaturation below.

### The outputs (Provisional beyond `o0`)

```text
o0.xyz = 0.5 * N + 0.5                      (N as above)
o0.w   = 1/3 when region == 2, else 0       (the float bits of 0.333)
o1.xyz = 0.5 + (C_d - 0.5) * (1 + K)        (the tone-adjusted lit colour)
C_d    = lerp(C, dot(C, (0.0397, 0.4580, 0.0061)), D)
o2     = a second tone-adjusted colour, the same form as o1 (Provisional on its meaning)
o3.x   = q / 255, with q in {4, 21}         (region-dependent, Exact on the values)
o4.x   = a flag in {0, 1}                   (Provisional on its meaning)
o5.x   = (floor(F) & 15) / 255              (the material's nibble, Exact on the mask)
```

`00460.asm` has one `SV_Target`, `o0`, so its listing confirms `o0` alone and the terms for `o1` to `o5` are not yet confirmed.

`D` is "_DesaturateScale", read from the body's constant layout at byte 640, which is register 40's `x` (Exact by offset). `K` is "_ContrastScale", at byte 652, register 40's `w` (Exact by offset). `F` is the register 261 `x` field, which the layout names "_FlareType" (Exact on the value, Provisional on the name, since a "_FlareType" on a body would be unusual).

## The hair

The hair's base pixel program is 272 (DXBC), in the "BODY" pass (`{data-root}/genshin-parity/extracted/shaders/asm/uber/00272.asm`). It has no metal branch, so its shade is the ramp path alone (Exact, read from the program's branch structure).

### The hair's specular (pixel 272)

The specular is the body's form, with the same gate and the same lightmap channels (Exact on the operators, and on the channel each term reads):

```text
H    = normalize(V + L)                         (the half vector, as the body's)
Spec = step(1 - Lm.b, pow(max(N . H, 1e-4), "_Shininess"))
C_s  = Spec * Lm.r * "_SpecMulti" * "_SpecularColor" * tint * brightness
```

`Lm` is the "Hair_Lightmap" (the hair's program reads its red as the metal-free specular weight). Where the region is 1 the program takes "_Shininess", "_SpecMulti" and "_SpecularColor" from its base block, whose slots are not identified: `00272.asm` has 106 constant vectors, so cb0[220] and cb0[222] are not read there; other regions take their own block. The hair's specular is added to the colour as `"_SpecualrInShaow" * C_s` (Exact).

### The hair's ramp row

The ramp row is the body's: `v_row(r) = 0.05 + 0.1 * (r - 1)`, and the second row `0.55 + 0.1 * (r - 1)` where the cool shadow is on (Provisional: `00272.asm` holds no 0.1 literal, so the constants are the body's and not read from this program). The hair's packed ramp is sampled from texture slot "t3" in this program, where the body's is "t4", so the slot order differs between programs (Exact on the slot number here). Its column is `1 - x` as the body's, which is not traced in this program (Provisional).

Hair's equations are not fitted to a rendered frame, so no number is claimed.

## The face

The face is not shaded on the body's ramp (`packages/genshin-engine/src/character/shading/createFaceShadeNode.ts`). Its shadow is its face map compared with a threshold that turns with the light. In the game, the threshold and the flip are computed per vertex in the face-map vertex program from the light and the root bone's two rows (`{data-root}/genshin-parity/extracted/playergirl/shaders-09032823/programs/Shader/Shader#0/00838.asm`, lines 261 to 308). The engine sets both once a frame on the CPU (`packages/genshin-engine/src/character/shading/updateFaceDraw.ts`) from the body's main light, which is the same rule without the game's light override. The shadow colour is set per pixel, and its equations are below.

```mermaid
flowchart LR
  LIGHT["the main light and the root bone"] --> ANGLE["angle"]
  ANGLE -->|"face-map vertex program, per vertex"| THRESHOLD["threshold"]
  ANGLE -->|"face-map vertex program, per vertex"| FLIP["flip"]
  THRESHOLD --> LOOKUP["face-map lookup"]
  FLIP --> LOOKUP
  LOOKUP -->|"shader"| COLOUR["shadow colour"]
```

### The light's angle to the root bone

Let `L` be the main light's direction, the same the body is lit by, and let `A` and `B` be the root bone's local Y and Z axes in world space, the root bone's world rotation applied to the unit vectors `(0, 1, 0)` and `(0, 0, 1)`. Then with `a = L · A` and `b = L · B` (`packages/genshin-engine/src/character/shading/updateFaceDraw.ts` takes the same `-atan2` of the two dots, in its own units):

```text
angle = -atan2(b, a)                       in degrees, when a ≠ 0
angle = +90 if b < 0, otherwise -90        when a = 0
t     = |angle| / 180
```

The game's face-map vertex program takes the same angle (Exact on the form): it computes `atan2(b, a)` in radians with the arctangent's quadrants, and its threshold reads `t = |angle| / 180` as `|atan2| / π` (`00838.asm` lines 265 to 290). A simulation of those instructions against the arctangent over 120 pairs of `(a, b)` agrees to 1.2e-5 radians. Two things differ. The game's light is `mhy_AvatarLightDir` (`cb0[271]`), taken instead as `mhy_CharacterOverrideLightDir` (`cb0[275]`) or `mhy_CharacterOverrideLightDirInShadow` (`cb0[276]`) under a flag (lines 261 to 262), which the engine does not take. And `a` and `b` are dots with `cb2[1]` and `cb2[2]`, which no layout names, so that they are the root bone's Y and Z axes is not read from any file (see Open).

### The threshold

With `lo = max(_FaceMapRotateOffset, 0)` and `hi = min(_FaceMapRotateOffset + 1, 1)`:

```text
s         = saturate((t - lo) / (hi - lo))
threshold = clamp(s * s * (3 - 2s), 1e-4, 0.9999)
```

A light straight along the root's Y axis gives the minimum, `1e-4`, and a light from the opposite side gives the maximum, `0.9999` (`packages/genshin-engine/src/character/shading/constants.ts`, `MINIMUM_FACE_THRESHOLD` and `MAXIMUM_FACE_THRESHOLD`). The threshold stands where the page's depth term stood, and is what the face map's texel is compared against.

### The flip

`flip = angle > 0`, unless `_FaceFlipFactor` decides it (`packages/genshin-engine/src/character/shading/updateFaceDraw.ts`, `checkIsFlipped`): above one half the flip is on, below minus one half it is off. The face map is then sampled at the raw UV, with its u mirrored where the flip is on:

```text
uv = (flip ? 1 - uv.x : uv.x, uv.y)
```

The game's rule is the same, read from the face-map vertex program (`{data-root}/genshin-parity/extracted/playergirl/shaders-09032823/programs/Shader/Shader#0/00838.asm`, lines 82, 304 to 308). The mirror is on where `_FaceFlipFactor` is above one half, or where the angle is above zero and `_FaceFlipFactor` is not below minus one half; the mirrored u is `1 - u` in the same program. `_FaceFlipFactor` is named in the game's parameter table (`{data-root}/genshin-parity/extracted/playergirl/shaders-09032823/Shader/Shader#0.dat`), and Lumine's face material sets it to 0 (`{data-root}/genshin-parity/extracted/characters/playergirl/export/materials/Material/Avatar_Girl_Sword_PlayerGirl_Mat_Face.json`, line 417), so the angle alone decides her face. The other ten face-map vertex programs (00783, 00785, 00812, 00814, 00824, 00826, 00843, 01515, 01522 and 01528 of the same folder) carry the same flip instructions.

### The shadow's lookup

With the face map's texel `T` at that UV, which is its alpha, not its red (Exact: the program samples "t2" into a destination's `.w`), the softness window `s = max(_FaceMapSoftness, 1e-6)`, and the threshold above (`packages/genshin-engine/src/character/shading/createFaceShadeNode.ts`, a `smoothstep` of a saturated ratio):

```text
lo = clamp(threshold - s, 1e-4, 0.9989)
hi = min(threshold + s, 0.9999)
F  = smoothstep(0, 1, saturate((T - lo) / (hi - lo)))
```

The game's face program computes the same window, clamps and smoothstep (Exact: `{data-root}/genshin-parity/extracted/playergirl/shaders-09032823/programs/Shader/Shader#0/00432.asm`, lines 180 to 193, the face's pixel program in that dump). The engine lights a face that has no map, with `F` one (`createFaceShadeNode.ts`, `faceMap ? … : float(1)`). The game's listing has no such test, and Lumine's face material names a face map (`{data-root}/genshin-parity/extracted/characters/playergirl/export/materials/Material/Avatar_Girl_Sword_PlayerGirl_Mat_Face.json`, line 42), so that case does not arise for her; whether an unbound map samples alpha one in the game is not in the files (see Open).

The face map holds the nose's two flanks at its two ends, and both are at full alpha in `{data-root}/genshin-parity/extracted/characters/playergirl/raw/tex-12271586/Texture2D/Avatar_Tex_Face_Shadow.png` (rows 212 to 240), with zero alpha between them, so the lookup reads both flanks as lit whatever the threshold.

### The shadow colour

The face's colour is the material colour blended toward white by the lookup, over the face's shadow colour. With `Cm` the material colour on the main texture and `F` the lookup above:

```text
C = Cm * mix(S, 1, F)
```

In the game's face program this product is taken only where a gate in the same program is on (`00432.asm` lines 282 and 283). The gate is built from `F`, the lightmap terms (lines 194 to 236) and the vertex's flag `v8.w` (lines 237 and 283). Off the gate the product is the material colour times `_ES_CharacterMainLightBrightness` (`cb0[268].x`, lines 285 and 286), not times `S`. With Lumine's `_UseShadowTransition` at 0 (`{data-root}/genshin-parity/extracted/characters/playergirl/export/materials/Material/Avatar_Girl_Sword_PlayerGirl_Mat_Face.json`, line 581), the shade is `mix(S, 1, F)` where `v8.w` is zero and `S` where it is not (lines 277 to 281). The listing then adds its specular and emission terms (lines 300 to 345), so the equation is the shadow term of the colour, not the whole colour. The engine takes the product at every pixel, with no gate (`createCharacterShadingNode.ts`, lines 100 to 106 and 112).

`S` is the pixel's region's first shadow colour, read from the lightmap's alpha as the body's region is: `_FirstShadowMultColor` for region one and `_FirstShadowMultColor2` to `5` for regions two to five. Where `_UseCoolShadowColorOrTex` is set, `S` is mixed with the cool shadow colour of the same region, `_CoolShadowMultColor` (and `2` to `5`), by the colour tone. The game's listing mixes from the cool colour toward the first one (`00432.asm` lines 244 to 247):

```text
S = mix(S_cool, S, tone)    where _UseCoolShadowColorOrTex is set
```

The engine writes the other order (`createCharacterShadingNode.ts`, `createShadowMultiplyNode`, line 57: `mix(firstShadow, cool, tone)`), so at a tone of 1 it gives the cool colour where the game gives the first shadow colour. Lumine's face sets `_UseCoolShadowColorOrTex` to 1 (`{data-root}/genshin-parity/extracted/characters/playergirl/export/materials/Material/Avatar_Girl_Sword_PlayerGirl_Mat_Face.json`, line 560), so this applies to her face. The tone is `_ES_CharacterColorTone` (`cb0[269].w`), which no material file holds; the engine's default is 0 (`createCharacterShadingInputs.ts`, line 25). Under the game's order a tone of 0 gives the cool colour in full, so "the cool colour weighs nothing until it is set" holds only for the engine's order. The value the game sets is not in the files (see Open).

## The outline

The outline is the face's "OUTLINE" pass. Its vertex program is index 00958 of the `shaders-09032823` dump (`{data-root}/genshin-parity/extracted/playergirl/shaders-09032823/programs/Shader/Shader#0/00958.asm`, a `vs_5_0` program with keyword set "ENABLE_CHARACTER_PLANECLIPS_ON", "FACE_MAP_NEW_ON" and "TOON_LIGHTMAP_ON", non-skinned). Its skinned sibling with the fade is index 00952 of the same dump, and the body's comparison uses index 00936 (planeclips only) and 00928 (no keywords), since no OUTLINE program holds "METAL_MAT" or "SHADOW_RAMP_ON". Its pixel base is index 885 of the same dump, the same keyword set, a DXIL program with no listing on disk. The `shaders/asm/uber` folder numbers its programs differently: its `00958.asm` is a `ps_5_0` pixel program and its `00885.asm` a D3D disassembly, so neither is the dump's program of the same index. Every listing cited below as `NNNNN.asm` is in `{data-root}/genshin-parity/extracted/playergirl/shaders-09032823/programs/Shader/Shader#0/`, indexed by that dump's programs.tsv. The colour is set in the pixel program.

### The width

The vertex program moves each vertex in view space, before the projection (the repo's `OUTLINE_PROJECTION_SCALE` in `packages/genshin-engine/src/character/shading/constants.ts` is the game's literal, 2.414000, `00958.asm` line 247): along its ray from the eye by an offset, then along the screen direction of its tangent by a width `W`. The depth term `D` picks one of three knots of "_OutlineWidthAdjustZs", and the scale is read from the matching knots of "_OutlineWidthAdjustScales" (Exact on `00958.asm` lines 247 to 258; Lumine's knots are her own, `{data-root}/genshin-parity/extracted/characters/playergirl/inventory.md` lines 379 and 380):

```text
k  = 2.414 / cb2[7].y                       (the projection's y scale, by inference: the dump does not name cb2)
D  = -k * z                                 (z the view-space depth)
(Z0, Z1, S0, S1) = (Zs.x, Zs.y, Sc.x, Sc.y) if D < Zs.y, else (Zs.y, Zs.z, Sc.y, Sc.z)
t  = saturate((D - Z0) / max(Z1 - Z0, 0.001))
s  = t * (S1 - S0) + S0
W  = T_w * s * "_OutlineWidth" * "_OutlineCorrectionWidth" * v1.w * 0.41425     (the face sets; a body's has no T_w, and the repo builds neither T_w nor "_OutlineCorrectionWidth", see Open)
V.xy += normalize(vec3(T_view.xy, 0.01)).xy * W     (V the view-space position, T_view the view-space tangent)
```

The push is along the vertex's tangent, not its normal (Exact on the input): the program carries its NORMAL input to the lit normal it hands on and to the facing test of the depth bias (below), and its TANGENT, skinned and taken to view space by the object and view matrices, is the direction it pushes along. The game keeps each vertex's outline direction in its tangent.

`T_w` exists only in the face sets. It is the blue channel of texture "t0" (non-skinned, `00958.asm` line 246) or "t1" (skinned, `00952.asm` line 308), sampled at `v2`, which is TEXCOORD0 (the first texture coordinate, not the second), at lod 0 (Exact on the registers and the lod; Provisional on the texture's name, which the slot table does not yet give). The skinned variants read their bone palette from "t0" by the vertex's bone indices ("_VSSKinningParam"). The body variants (`00928.asm`, `00936.asm`, and the skinned `00934.asm` and `00944.asm`) read no width texture and have no `T_w` (Exact); both kinds push along the tangent. `v1.w` is the vertex's colour alpha, so a vertex with none is not pushed out at all.

The offset comes first, along the ray from the eye, not along the normal (Exact):

```text
f = (_OutlineOffsetBlockBChannel < 0.5) ? (v1.z - 0.5) : 1
V += normalize(V) * "_MaxOutlineZOffset" * 0.01 * f
```

A flag of zero with a blue of a half offsets nothing, so a face vertex is not pushed out by it. "_OutLineZOffset" (cb0[31].x, by the parser's table) biases the clip depth where the facing test is negative: `clip.z -= _OutLineZOffset` when `dot(eye - P, N) < 0`, with `P` the world position and `N = normalize(NORMAL · cb3[4..6])` (`00958.asm` lines 276 to 279). The repo does not build this bias, and Lumine's value is 0 (see Open).

The code (`createGameOutlineMaterial`, `getGameOutlineOffset`, `createAvatarShadingInputs`, in `packages/genshin-world/src/services/character/avatar/createAvatarShadingInputs.ts`, and `packages/genshin-engine/src/models/nodes/getGameOutlineOffset.ts`) takes the knots, the vertex weight, the offset and the flag from the game, in the program's view-space form: the push is the skinned tangent carried to view space by the model view matrix, since three's view normal and tangent turn inward on the back side the outline draws, the offset is the pure equation `getGameOutlineOffset`, the rule's one reference (the outline pass's TSL offset node is its GPU form, and a change to the rule lands in both; no test evaluates the node, since vitest has no GPU), and the width is `"_OutlineWidth"` times `OUTLINE_WIDTH_SCALE` (`packages/genshin-engine/src/character/shading/constants.ts`), weighted by the alpha, with neither `T_w` nor "_OutlineCorrectionWidth" (both unbuilt, see Open). The pack's outline is the world's own, unchanged, in clip space.

### The colour (pixel 885)

The outline's colour is its region's, drawn toward the main texture by its region's intensity (Exact on every operator, the factor read from `cb0[106].y` in `{data-root}/genshin-parity/extracted/shaders/asm/uber/00885.asm`, which holds no 0.200000 literal):

```text
Oc = "_OutlineColor"                       (no "_UseMaterial2" to "_UseMaterial5" on)
Oc = "_Color{k}" * "_OutlineColor{k}"      (any on; k the region, selected as the body's region(A) is)
I  = "_OutLineIntensity{k}"                (k one where none is on)
C  = Oc + I * (cb0[106].y * T_m - Oc)             (T_m the rgb of the main texture at the pixel's coordinates)
```

The region's `A` is the alpha of texture "t1" at the main texture's coordinates, taken as the lightmap's, as the body's is (Provisional on the texture's name). `T_m` is texture "t0" at the pixel's own coordinates, the sample the pixel's alpha clip reads. The code does not apply "_MainTex_ST" to it (Provisional: whether the game's values are the identity for these materials is not settled). With no region on, `Oc` is the colour the vertex program hands on: "_OutlineColor", or the vertex's colour where "_OutlineVertexColorPassthrough" is set.

The output colour uses the same tone form as the body's "o1": `O1 = 0.5 + (C_d - 0.5) * (1 + K)` with `C_d` the desaturation of `C`, where "_DesaturateScale" and "_ContrastScale" are read from the same registers as the body's (Exact).

The code (`packages/genshin-engine/src/character/shading/createOutlineColorNode.ts`) draws a game model's outline by these per pixel, toned as the body is; the vertex colour passthrough is not built, every material here holding it off. A pack's outline is its edge's one colour times its diffuse, toned the same way.

Nothing in the outline's equations has been fitted to a rendered outline, so no number is claimed for its width or colour.

## The deferred lighting pass's character branch

The pass is "Hidden/Internal-DeferredShading", named in its shader export `{data-root}/genshin-parity/extracted/login/shaders/raw/00612967/Shader/Shader#25.dat`, the one export of block 00612967 that names "HAS_CHARACTER_LIGHT". The parser reads all of its programs, its pass trailer being one word or two; all 765 carry an empty pass name, so they are told apart by stage and keywords. Its character programs are the fragment (pixel) programs keyed by "HAS_CHARACTER_LIGHT": 34 of them, at parser indices 386 to 401, 418 to 433, 759 and 760. Four vertex programs (450, 451, 763, 764) carry the keyword too. None of the 38 carries "DEFERRED_TOON_ON", so that keyword marks no character program and does not pair with the character set. The block file `00612967.blk` is not in `{data-root}/genshin-parity/extracted/maps/blocks/00`, and the extracted shader listing holds 375 of the 765 programs (indices 00000 to 00374, its own numbering), none of them keyed, so no keyed listing is on disk.

Program 394 (keywords "ELEMENT_VIEW_ON", "HAS_CHARACTER_LIGHT", "MHY_SHADER_HIGH", DXBC) is the chosen base, the first program of its keyword set, which has three keywords. The set of "HAS_CHARACTER_LIGHT" and "MHY_SHADER_HIGH" alone has two (programs 426, 427, 759 and 760), so 394 is not the fewest-keyword character set.

- The material byte is G-buffer channel t7.x, times 255, plus 0.5, as unsigned, with bits 6 and 7 cleared, which keeps the low six bits (Exact on the arithmetic). Which target that channel is bound to is Provisional, since the binding is set by the game's C#.
- The character gate tests that byte against 20, 12 and 5 (Exact on the comparisons). A low nibble of channel t9 is tested against 15 separately. Which material each value names is Provisional.
- The lit term the gate selects is C_branch = r6 * T10 * cb0[158].x + r14, where T10 is texture t10 at the pixel and r16 is r2 scaled by r3.w when the byte is not 20 (Exact on the arithmetic, Provisional on what r6 and r14 represent).
- Read for program 394, the one ELEMENT_VIEW_ON variant above, from its own bytes: the repo's parser (`readShaderPrograms`) and its disassembler (`disassembleDxbcDirectory`) on `{data-root}/genshin-parity/extracted/login/shaders/raw/00612967/Shader/Shader#25.dat`, with constant names from the export's layouts. The line numbers below are that program's disassembly. Loops B to D and the other variants are not read (see Open).
  1. Gate: M = uint(255 · t7.x + 0.5) & 0x3F. The character branch tests M = 20 (line 233) and M against 12 and 5 (line 646). The low nibble of t9 is tested against 15 (line 195).
  2. Cluster: z = cb2[14..17].z · (P,1); slice = min(15, trunc(log z · cb0[81].x + cb0[81].y)) (lines 216 to 223). The t25 texel gives loop A's range in the t23 index list, from base + (texel & 1023) to base + ((texel >> 10) & 1023) (lines 225 to 246).
  3. Light record (t11, stride 64): position and range at +0, colour C at +16, intensity I at +36, flags at +44 (bits 0 to 7 the 2D slice, bits 8 to 15 the cube index, bits 16 to 31 the LUT row). v = P − position.
  4. Attenuation A = t18[row](range · |v|²). Light-plane gate M = product of smoothstep(sat(plane · (P,1))) over the t15 entries (lines 255 to 262, 346 to 361).
  5. Cube shadow, when the cube index is not 255 (lines 265 to 279): Cube = k + (1 − k) · t19(v), with k = t12(+60).y.
  6. 2D shadow, when the slice is not 255 (lines 281 to 345): S2 = k' + (1 − k') · (1/12) · Σ over 12 taps of cmp_t22(uv, ref), with k' = t12(+0).x and ref = d / max|v axis| + e (d and e are t12(+0).y and .z). The taps are a 12-entry immediate table scaled by t12(+0).w and rotated by θ = frc(43758.5469 · sin(v̂ · (12.9898, 78.233, 144.7273))), taken in radians (lines 292 to 299).
  7. Diffuse: D += C · Cube · I · A · M (line 367). S2 is not in D. Only for M = 20, the specular block (lines 368 to 411) multiplies C · Cube by S2 · A · M before its lobe and adds the result to S. Not all of its constants are named.
  8. Character colour and output, for M = 20: T = 1 + z · (C_main − 1), with z = cb0[157].z (_ES_CharacterMainLightRatio) and C_main = cb0[159].xyz (_ES_CharacterMainLightColor). The diffuse sum of loops A and B is replaced by T (line 657). With L = 0.333R + 0.334G + 0.333B of T and T_n = T · L · min(1, cb0[157].y) / (L + 0.001), r14 = (cb0[156].z ≠ 0) ? T_n · cb0[156].w · r2 : r2 (lines 652 to 666). C = t6 · t10 · cb0[158].x + r14 (lines 667 to 668). Then r1 = r8 + r12 (line 1381) and r2 = S + r1, with S = r17, for M = 20 (lines 1391 to 1392). The element-view tail (lines 1397 to 1609) lerps r2 toward r0. Output: o0.rgb = r2 · (1 + cb0[160].x · (t26 − 1)) when cb0[160].x > 0, and o0.a = M (lines 1611 to 1619).
  - Not traced: loop B (lines 417 to 642) and loops C and D (lines 746 to 1033 and 1038 to 1380) beyond the points above. Loop C starts from C (line 744) and restarts its diffuse sum. Program 394 carries ELEMENT_VIEW_ON, so the element-view branches are in its path; the variant without it is not read.

## Inputs, and where each comes from

| Input                                                   | Lumine's value, from the game                                                              | What a player's MMD pack supplies in production                                                  | Default when the pack does not supply it                                                                                                                                                                                                                                                                                                         |
| :------------------------------------------------------ | :----------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Main texture "_MainTex"                                 | "Body_Diffuse", 1024 x 1024                                                                | The pack's diffuse texture for the material                                                      | The material's "_Color"                                                                                                                                                                                                                                                                                                                          |
| Lightmap "_LightMapTex" (metal, shadow, region)         | "Body_Lightmap", 1024 x 1024                                                               | Nothing. A PMX file has no lightmap channel                                                      | The flat lightmap of `packages/genshin-engine/src/character/shading/constants.ts`'s `FLAT_LIGHT_MAP`: red 0 (never metal), green 0.5, alpha 0 (region 1), not yet fitted                                                                                                                                                                         |
| Metal map "_MTMap" and its colours                      | The body's "_MTMap", and "_MTMapLightColor", "_MTMapDarkColor" from `inventory-values.txt` | Nothing. A PMX sphere is not this input: it is laid over the diffuse by its mode (see Decisions) | None: the metal branch needs a metal map, which only the development avatar sets (`packages/genshin-world/src/services/character/avatar/createAvatarShadingInputs.ts`'s `createAvatarShadingInputs`); the colours are black and white (`packages/genshin-engine/src/character/createCharacterShadingInputs.ts`'s `createCharacterShadingInputs`) |
| Packed shadow ramp "_PackedShadowRampTex"               | "Body_Shadow_Ramp", 256 x 20                                                               | The pack's toon texture, read up its one column as the ramp's row (one row for every region)     | The world's shared toon ramp ("toon01" to "toon10")                                                                                                                                                                                                                                                                                              |
| Specular "_SpecularColor", "_Shininess", "_SpecMulti"   | The body's values from `inventory-values.txt`                                              | The pack's specular colour and power                                                             | None: the pack's own PMX specular, which `packages/genshin-engine/src/character/createCharacterMaterial.ts`'s `createCharacterMaterial` passes                                                                                                                                                                                                   |
| Outline "_OutlineColor", "_OutlineWidth"                | The body's values from `inventory-values.txt`                                              | The pack's edge colour and size; an official release sets none, so the world's outline           | The PMX's own edge, and the unit width knots (`packages/genshin-engine/src/character/createCharacterShadingInputs.ts`'s `createCharacterShadingInputs`)                                                                                                                                                                                          |
| Region colours "_Color2" to "_Color5" and their toggles | The body's values from `inventory-values.txt`                                              | Nothing. A PMX file has one diffuse per material                                                 | The material's colour in every region, with the region toggles off (`packages/genshin-engine/src/character/createCharacterShadingInputs.ts`'s `createCharacterShadingInputs`)                                                                                                                                                                    |
| Keywords                                                | The four sets above                                                                        | Fixed by the material's type, not by the pack                                                    | The body's set                                                                                                                                                                                                                                                                                                                                   |

The values in the Lumine column are the game's own, read from its material bytes. The texture sizes are in `{data-root}/genshin-parity/extracted/characters/playergirl/inventory.md` (Body_Diffuse 1024x1024 BC7, Body_Lightmap 1024x1024 BC7, Body_Shadow_Ramp 256x20 RGB24). They are not committed here as numbers; `inventory-values.txt` is the extracted record. A player's pack supplies only what its own file holds, so for a production pack the regions and the lightmap take their defaults.

In development the Traveler's model reads these from the game's own values in `avatar.json` (`{data-root}/genshin-parity/extracted/playergirl/avatar.json`, which holds `_LightArea` and `_ShadowRampWidth`), not from a pack: the main texture, lightmap, metal map, packed shadow ramp and face map by their slots; the colours `_Color` and `_Color2` to `_Color5`, the metal colours and `_SpecularColor`; the floats `_Shininess`, `_SpecMulti`, `_LightArea`, `_ShadowRampWidth` and `_FaceMapSoftness`; the three `_UseLightMapColorAO`, `_UseVertexColorAO` and `_UseVertexRampWidth` switches; and the region toggles `_UseMaterial2` to `_UseMaterial5`. A value a material does not hold keeps its default, and a toggle it does not hold is off. The outline reads the game's own width, width knots and offset, and its region colours and intensities, "_OutlineColor" to "_OutlineColor5" and "_OutLineIntensity" to "_OutLineIntensity5", as "The outline" section sets out.

### Brightness, fog and tone (read off the body's program)

The body's program is "Shader#0" of the layout's shader export, with 693 compiled variants that have a disassembly, all SM5 (Exact on the counts; the register is the variant's header and its instructions). The export also holds 860 SM6 programs with no listing, which no count here reads.

- **The brightness is a plain multiply, Exact on the form and on the counts.** The body's parameter tables name "_ES_CharacterMainLightBrightness" in 490 of the 693 listings, each at the register that listing's own table gives it: `cb0[268].x` (190), `cb0[269].x` (114), `cb0[281].x` (104), `cb0[282].x` (56), `cb0[270].x` (18) or `cb0[283].x` (8). 466 listings read the constant at that register, 466 of the 467 body fragment listings and no other, and every reader uses it in at least two `mul` instructions, 222 of them in exactly two and nothing else, so no listing reads it through a single `mul`. Reading `cb0[269]` alone finds 388 listings, of which only 102 name 269 as the brightness (60 name it "_SpecOpacity5", 38 "_SpecMulti5", and 188 name nothing at 269), so `cb0[269].x` is not the brightness in general. No grouping gives 240: neither the keyword sets nor the first 693 entries of the parsed order (340 SM5 listings, 336 reading their own register) reach it. The value is not on the material: the shader's property table holds no "_ES_CharacterMainLightBrightness", and `{data-root}/genshin-parity/extracted/characters/playergirl/inventory-values.txt` holds no such key (Exact on the absence). The parameter tables give its offset, not its value. Its value is the game's own and is not read, so the world takes 1 (Provisional: a game-set value below 1 would be missing from the lit colour).
- **No fog reaches the body's program, Exact on the tables.** The body's parameter tables in `{data-root}/genshin-parity/extracted/characters/playergirl/export/shader/Shader/Shader#0.dat` name no fog value, and its property table holds no fog property. The four names the file does hold, "unity_FogStart", "unity_FogEnd", "unity_FogDensity" and "unity_FogColor", are the names that drive the Fog render state, once in each of the shader's ten pass states (the serialized reader's fog values, each followed by its driving name), so they are not constants and have no offset to read. None of the 693 listings reads a fog constant, and no keyword set holds a fog keyword; the 860 SM6 programs have no listing and are not read. So the body's shader draws without fog. The world's height fog is a depth pass in the post pipeline (`createHeightFogNode`, `createPostPipeline`), applied to every scene pixel with depth below 1, the avatar's included. Whether the game's own post pass fogs characters is not read (Provisional).
- **The haze at the close-up is zero above water, Exact on the form and Provisional on the evaluation.** The fog's integral starts at the world's start distance, so a pixel nearer than that gets no haze. At 3 m the factor is zero for every setting above water that sets a density: Windrise (its fog constants in `packages/genshin-world/src/services/windrise/constants.ts`) and the login's sky states (starting at 10 m, with densities in the hundreds to hundreds of thousands and falloffs of a tenth to one, each state in `packages/genshin-world/src/services/login/scene/LoginSkyStateMap.ts`), both level and tilted 10 degrees up. The evaluation is of the form `createHeightFogNode` writes, at the eye's height of 1.5 m, with the world's unit taken as the metre (the ground tiles are 1024 metres, Provisional on the unit). So the fog does not reach a close-up. Underwater the start distance is zero (`packages/genshin-engine/src/water/updateUnderwaterFog.ts`'s `updateUnderwaterFog`), so there the factor at 3 m is `1 - e^(-density × 3)`, not zero, at the water's density (`packages/genshin-world/src/services/windrise/constants.ts`'s `UNDERWATER_FOG_DENSITY`).
- **The tone curve is the game's, owned by [rendering style](../../rendering-style/design.md).** Against three's ACES Filmic, per channel on a grey, the game's curve gives 0.179 against 0.032 at scene 0.05, 0.335 against 0.213 at 0.18, 0.535 against 0.558 at 0.5, 0.702 against 0.763 at 1 (white, the sides differ by 0.061), and 0.968 against 0.952 at 4. So against ACES the game's curve is lighter in the shadows, darker from the upper midtones to white, and lighter again by scene 4. The game's own curve on characters is not read (Provisional).

### The colour space of each texture, per slot (Derived, Provisional)

A texture decodes as sRGB only where the shading multiplies the colour in the space the colour lives in. The game's bundle carries no colour-space field (the Texture2D exports hold no such field in any of the thirteen avatar textures, and their formats are BC7 or RGB24, which name no sRGB variant), so the rule comes from how the program uses each sample, and both pipelines the game could be built on give the same answer:

- **A gamma-space project** ignores the sRGB flag, and the program computes `main_g x ramp_g`. In linear terms that is `main_lin x ramp_lin`.
- **A linear project** gives a colour texture the default sRGB import, so the same product comes out as `main_lin x ramp_lin`.

The only case where a ramp stays raw is an artist painting it in linear values, and nothing in the data points to that. So the colour slots decode as sRGB: "_MainTex", "_PackedShadowRampTex", "_MTMap" (the metal map's matcap colour) and any ramp. The data slots are read as they are stored: "_LightMapTex", "_FaceMapTex", the face shadow, the masks and the noise, whose values are thresholds, distances or channels. Each slot's entry in `AVATAR_TEXTURE_SLOTS` carries this flag (`packages/genshin-world/src/services/character/avatar/constants.ts`, which defines it). Provisional until a game frame confirms the ramps.

## Key files

| File                                                                          | Role                                                                                        |
| :---------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------ |
| `packages/genshin-engine/src/character/shading/constants.ts`                  | The shading's configured values, each equation's constant named beside it                   |
| `packages/genshin-engine/src/character/shading/createCharacterShadingNode.ts` | The body's path as TSL nodes, from the region through the lit colour to the outputs         |
| `packages/genshin-engine/src/character/createCharacterShadingInputs.ts`       | The shading's inputs, each with the default the page sets out                               |
| `packages/genshin-engine/src/character/shading/createFaceShadeNode.ts`        | The face's shadow lookup as a TSL node, from the threshold and the face map                 |
| `packages/genshin-engine/src/character/shading/updateFaceDraw.ts`             | The face's threshold and flip, set once a frame from the light and the root bone's rotation |
| `packages/genshin-engine/src/character/shading/createOutlineColorNode.ts`     | The game outline's colour as a TSL node, by region and toned as the body is                 |

## Sources

- MMD's toon lookup, which a pack's toon is drawn for; [drawing a character](../drawing/design.md) names three-stdlib's `MMDLoader` as the oracle for the pose and mesh.

## Open

- [ ] **The colour space of each texture** — no source yet: a rendered frame that confirms the per-slot rule above.
- [ ] **The lit colour `C`** — no source yet: the rim, hit and sky ambient terms, which the lit-colour equation does not carry; a decoded listing of the body's pixel program would name their constants.
- [ ] **Hair constants** — no source yet: a rendered hair frame that fits the hair's equations, which are written and not fitted; the face's threshold and flip are read from the game's face-map vertex program (see The face), and a rendered face frame is still needed to confirm them on Lumine.
- [ ] **The deferred pass's loops B to D, and a character variant without "ELEMENT_VIEW_ON"** — no source yet: loop B and loops C and D of program 394 are not traced into its output, and no listing of a variant without "ELEMENT_VIEW_ON" (program 426, for instance) is decoded, so which variant draws a character in the world is not settled. The source is the parser's program list of `{data-root}/genshin-parity/extracted/login/shaders/raw/00612967/Shader/Shader#25.dat`, disassembled as program 394 was.
- [ ] **The register-to-texture binding** — no source yet: a check against a rendered frame of the order the parameter table lists the textures, which the bindings above use.
- [ ] **Which keywords each of Lumine's materials enables** — no source yet: the material export carries no enabled-keyword list (`{data-root}/genshin-parity/extracted/characters/playergirl/inventory.md`, line 29), so the table at the top of this page is not read from the materials. Known: the keyword set of every program (the `programs.tsv` files under `{data-root}/genshin-parity/extracted/playergirl/shaders-09032823/programs/Shader/`), and that TOON_SPECULAR_ON is defined by nine sibling character shaders and by no program of Character_Base_Uber. Open: which program set each material draws, and so whether any of her draws uses TOON_SPECULAR_ON.
- [ ] **The gate before the face's shadow product, and the undriven face constants** — no source yet: the game's gate (`00432.asm` lines 282 and 283) chooses between `Cm * mix(S, 1, F)` and `Cm * _ES_CharacterMainLightBrightness`, and the engine takes the product at every pixel (`createCharacterShadingNode.ts`, lines 100 to 106). Which branch a pixel of her face takes depends on `_ES_CharacterMainLightBrightness` (`cb0[268].x`) and `_ES_CharacterColorTone` (`cb0[269].w`), which the game sets at runtime and no material or extracted file holds. Also open: the no-face-map case. The engine lights a face with no map (`createFaceShadeNode.ts`, line 21); the game's listing has no such test, and whether an unbound map samples alpha one in the game is not in the files. The uber listing `{data-root}/genshin-parity/extracted/shaders/asm/uber/00432.asm` is a different program (`ps_5_0`, one `SV_Target`) from the face's pixel program `Shader#0/00432.asm` of the `shaders-09032823` dump (six `SV_Target`s), so the cited index is not that program. A recording of Lumine's face in light and in shadow would settle the undriven values.
- [ ] **The engine's face cool mix and face light** — the engine writes a face's cool shadow mix as `mix(S, S_cool, tone)` (`createCharacterShadingNode.ts`, line 57), the reverse of the game's `mix(S_cool, S, tone)` (`00432.asm` lines 244 to 247). The engine takes the face's light from the body's main light only (`updateAvatarFaces.ts`, line 11), where the game's face program takes `cb0[271]` unless a flag picks `cb0[275]` or `cb0[276]` (`00838.asm` lines 261 and 262). Open: whether the body's own light takes the same override, which the body's listings would show, and whether the engine's body cool-ramp mix (`createCharacterShadingNode.ts`, line 108) matches the game's body listing; neither is read here.
- [ ] **The outline's region intensities `_OutLineIntensity{k}`** — the read is still open. Neither outline vertex listing reads them (`00958.asm` and `00936.asm` read no register above `cb0[246]`). The pixel program that reads them is index 885 of the `shaders-09032823` dump, a DXIL program with no listing on disk, so its read needs a DXIL disassembly. The slots are known from the parser's table over `{data-root}/genshin-parity/extracted/playergirl/shaders-09032823/Shader/Shader#0.dat` (layouts 56 and 130 agree): `_OutLineIntensity` at `cb0[258].x`, and `_OutLineIntensity2` to `5` at `cb0[251].w`, `cb0[253].w`, `cb0[255].w` and `cb0[257].w`. For Lumine all five are 0 on all four materials (`{data-root}/genshin-parity/extracted/characters/playergirl/inventory.md` lines 177 to 181), so her outline colour is `C = Oc`.
- [ ] **Unbuilt and inert for Lumine: the outline's depth bias, the ToonPerspective move, the dither jitter and the vertex colour passthrough** — the repo builds none of the four, and each is off on all four Lumine materials, so none changes her outline. The depth bias is `clip.z -= _OutLineZOffset` where `dot(eye - P, N) < 0` (`00958.asm` lines 276 to 279; `_OutLineZOffset` is 0, `inventory.md` line 182). The ToonPerspective move runs only when `_ToonPerspectiveEnable` (`cb0[186].y`) is nonzero and the root index (`cb0[188].z`) is above zero (`00958.asm` lines 62 to 160; Enable is 0, `inventory.md` line 247). It scales the vertex's view depth from its root point `R` by `w = f + (1 - f) * smoothstep(saturate((|P - R| - (Radius - Smooth)) / (2 * Smooth)))`, where `f` blends the begin and end scales by the eye-to-root distance, lifted toward one by the elevation of the root, or is `_ToonPerspectiveScale` when `_ToonPerspectiveUseCamDistScale` is zero. The dither jitter is `clip.xy += 2 * clip.w * (_mhyJittered.z, _mhyJittered.w * _ProjectionParams.x)` when `_UsingDitherAlpha` is nonzero and `_DitherAlpha` is below 0.95 (`00958.asm` lines 280 to 287; `_UsingDitherAlpha` is 0, `inventory.md` line 289). The passthrough sets `o1` to the vertex colour where `_OutlineVertexColorPassthrough` is above a half and otherwise to `_OutlineColor` (`00958.asm` lines 205 to 210; the flag is 0, `inventory.md` line 189). The names are the parser's table's.
- [ ] **Unbuilt: the face outline's width texture** — the game multiplies a face outline's width by the blue channel of texture `t0` (non-skinned, `00958.asm` line 246) or `t1` (skinned, `00952.asm` line 308), sampled at `v2` (TEXCOORD0) at lod 0. The repo's width reads no texture (`packages/genshin-engine/src/models/nodes/createOutlineMaterial.ts` and `packages/genshin-engine/src/models/nodes/SharedToonOutlinePassNode.ts` line 83). The body's width has no such factor. Still open: which texture slot Lumine's face texture is bound to (the register-to-texture binding is open) and whether its blue channel varies.
- [ ] **Unbuilt: `_OutlineCorrectionWidth`** — the game multiplies every outline width, face and body, by `cb0[240].w`, the parser's `_OutlineCorrectionWidth` at offset 3852 (`00936.asm` line 254, `00958.asm` line 257). The repo never reads it. Lumine holds it on no material (`inventory.md` has no row for it), so its value is the shader's declared default, which the dump's property table does not give. The width stays open until that default is read.
- [ ] **The nose shows a dark mark in front light, as the character screen draws it** — no source yet: the Hydro Lumine character-screen video (https://www.youtube.com/watch?v=KPlvZW6udfk, 0:18) is not on disk; only a frame of it at 0:18 settles it.
- [ ] **A pale dot on the nose of a back-lit face is the lit flank** — no source yet: a rendered back-lit frame of the face.
- [ ] **The tone curve is the game's** — no source yet: a read of the game's tone curve from the raw shader exports under `{data-root}/genshin-parity/extracted/shaders/Shader/`.
- [ ] **The game's tone curve against ACES at scene 0.05, 0.18, 0.5, 1 and 4** — no source yet: a script evaluating both curves must print the values the tone-curve bullet gives; none is committed.
- [ ] **Lumine's body draws without fog** — no source yet: the game's own post pass for characters, whether it fogs the body, is not read; the body's program reads no fog constant, which is the shader side only; only a frame of Lumine inside the game's haze settles it.
- [ ] **The outline's region toggle slot** — the read is still open. The outline vertex program reads no region toggle, and its gate `cb0[246].w` (`00958.asm` line 211, which decides whether output `o2` carries the object normal) has no name in the parser's layout. The parser's region block (layouts 56 and 130) puts `_UseMaterial2` to `5` at `cb0[250].x`, `cb0[252].x`, `cb0[254].x` and `cb0[256].x`, but other layouts put `_UseMaterial2` at `cb0[233].x`, so the slot waits on the pixel read of index 885 (see the intensities item). Lumine's toggles are `_UseMaterial2` 1 on Body, Face and Dress and 0 on Hair, `_UseMaterial3` 1 on Body and Face, and 4 and 5 are 0 (`{data-root}/genshin-parity/extracted/characters/playergirl/inventory.md` lines 272 to 275).

Related: [drawing a character](../drawing/design.md), [derived assets](../../derived-assets/design.md), [game data formats](../../game-data-formats/design.md).
