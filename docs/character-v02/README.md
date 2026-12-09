# Character renderer v0.2

The approved v0.1 male, female, ivory dog and tabby cat now use painted, transparent parts rather than a flattened body sprite. Eight walk phases plus an idle frame are rendered in all four directions at 192 px. Left-facing frames mirror the complete right-facing pose so equipment remains attached.

## Independent layers

- `src/character-pose.mjs`: one coordinate system for shoulders, elbows, wrists, hips, knees, ankles, paws and eye positions. Includes a separate raised-hand/paw lab pose.
- `src/modular-character.ts`: body and limbs, detachable torso/sleeves, independent footwear and headwear. Preserves the existing hair, skin, body and fur colour choices. A bounded four-sheet cache limits RGBA sheet memory to about 21 MB. Static profile/rank avatars use a one-column portrait sheet and do not run a continuous redraw loop.
- `src/player-equipment.ts`: hand-gripped weapons, wrist bands, glasses, headbands, badges, necklaces and pet carrying harnesses, all positioned from the pose.
- `src/player-art.mjs`: crop rectangles, front/right/back; `public/art-player-v02/` contains the versioned production PNGs.
- `CarrierEquipmentPreview` uses the same rig in its lab pose. Only the temporary preview suppresses a conflicting weapon, glasses or wrist accessory. The saved character is never mutated. A wafer renders above the bracelet and below the gripping fingers/paw.

Inventory and save contracts are unchanged: C/F/H/W/A/T item IDs, ownership, sale prices, rewards, PIN authentication and Apps Script are untouched. F/H art is resolved through `assetCode` because catalogue display order differs from historical art order. Clothing “none” exposes a modest undershirt for humans or natural fur for animals; footwear “none” exposes feet/paws.

## Artwork

Seven transparent atlases were produced with the built-in image generation tool from the approved concept and existing catalogue designs. `prompts.json` records the prompts. Metadata was stripped from PNGs without changing their dimensions or alpha channel. New hats and footwear have separate front/profile/back silhouettes; torso and sleeves are separate pieces. Existing additional human hairstyle art remains available.

## Verification

`npm test`, `node --experimental-strip-types scripts/check-character-assets.mjs`, `npm run build`. The pose tests check ground contact, all directions, sufficient distinct walk phases, item/art mappings and lab/save isolation. Rendered contact sheets check all 50 wearables on all four bodies, plus Stage 3 equipment subsets. See the deployment commit for the verified production state.

To roll back, revert the character-renderer commit and redeploy Pages. No user-data migration or server rollback is needed.
