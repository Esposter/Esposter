# Specular ramp

The rendering style's proposal gave the environment material a second ramp beside the diffuse one: a narrow band of highlight where the half-vector meets the normal, stepped the way the diffuse light is, for metal fittings and wet stone.

**Why deferred:** nothing built needs the stepped band. Windrise has no metal, and rain already puts a smooth glint on wet ground (`packages/genshin-engine/src/nodes/createWetSheenNode.ts`), so a ramp would cost every environment fragment to change the shape of a highlight no reference has asked for.

**Revisit when:** a region's landmarks include metal, which the first Liyue or Fontaine build does, or a reference shows the game's wet ground with a stepped highlight.
