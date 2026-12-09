# South-entry stage layout · v0.1

Updated 2026-12-09 (Asia/Seoul).

## Visible changes

- All 12 stage interiors now start at the south (6 o’clock) entrance and automatically walk toward the central plaza. The arrival point sits beside the progress board so its labels do not cover the hero. Returning to the continent uses the same south walkway.
- The five activities occupy the 8, 10, 12, 2 and 4 o’clock positions: preview, reading, experiment, translation and review. Their walking paths, interaction targets, NPC location and experiment sign share the same coordinates.
- The desktop menu is centered and capped at 1000 CSS pixels. Mobile keeps the compact two-row menu and draws the world behind the full viewport, with translucent HUD panels.
- Human avatars have visible trouser legs, smaller low shoes, an anchored foot baseline, balanced walking frames and a ground shadow.

## Asset record

Saved asset: `public/art-v01/crystal-cave-south-entry.webp`.

Mode: image edit using the previous `public/art-v01/crystal-cave.webp` as the visual reference. The generated PNG was converted to lossless WebP without pixel changes. The previous background is retained for rollback. Only Stage 1 uses the new illustration; all other stages retain their themes and share the updated floor and activity layout.

Final edit prompt:

> Edit the supplied crystal cave game background. Preserve the same polished luminous blue-purple crystals, hand-painted 2.5D fantasy RPG style, top-down three-quarter view and 1536x1024 landscape composition. No characters, objects, furniture, interface, words, numbers or icons.
> Change ONLY the navigable stone floor layout: one large central round stone plaza centered at (768,520), approx 470x350 pixels, with FIVE smaller empty circular activity platforms and ONE entry walkway.
> The five platform centers must be near these image coordinates: bottom-left (400,720), upper-left (400,320), directly top (768,200), upper-right (1136,320), bottom-right (1136,720). These are the 8,10,12,2,4 o'clock positions around the central plaza. Platforms about 290x180 each, connected to the center by clear 100px-wide stone paths. The only entrance/exit path runs SOUTH at 6 o'clock, from the middle plaza to the bottom edge (768,1024), entirely clear: NO sixth circular platform in the south walkway. Remove the old north exit corridor and replace it with the top circular activity platform, closed by beautiful crystals behind it. All upper platforms have enough open stone space to place tables later. Keep every path flat and walkable, the five round platforms separate, cave formations/crystals only outside paths. Detailed rounded paving stones, soft crystal light, generous continuous clear floor between the center and each station. Preserve visual orientation of stalactites and architecture; do not rotate or flip the whole image. No huge glow in the central floor, no embedded props.

## Verification

- 240 unit tests pass, including south-entry/return paths for all 12 stages and activity placement.
- TypeScript and Vite production build pass.
- Avatar preview checks cover 792 directional/walking frames across body, hair, outfit, footwear and legacy pet combinations.
- Browser checks cover desktop menu centering, a 390×844 mobile viewport with continuous map coverage, Stage 1 entry and the reading interaction at its new position.

No changes to PIN authentication, saved learning completion, quiz contents, rewards or Apps Script endpoints.

