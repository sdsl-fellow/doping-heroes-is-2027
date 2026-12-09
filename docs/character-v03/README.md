# Character fit correction — 2026-12-09

**Follow-up:** the first fit review below missed an opaque empty sleeve opening covering the foreleg. The corrected sleeve renderer and its enlarged comparison are documented in [sleeve-correction.md](sleeve-correction.md). The earlier board does not demonstrate correct sleeve attachment.

The previous renderer passed structural checks but still fitted glasses to a generic head box and reused human shirts on pets. The user's screenshot exposed the visual problems: off-centre lenses and sleeves that looked like pockets on the chest.

## Corrections

- `src/player-head-fit.mjs` measures eye/temple positions on each actual cropped head. The painter and equipment now share the same head width, aspect ratio and walking offset. Male/female hairstyles and dog/cat profiles each have their own coordinates.
- Ordinary glasses use thin curved bridges and short temple arms; they no longer draw a strap across the back of the head. Safety goggles retain a rear strap. Lenses sit over the pupils in front and profile views.
- `public/art-player-v03/pet-garments.png` contains ten tailored pet torso designs in front, right and rear views. No sideways rotation of a human shirt is used. `src/pet-garment-art.mjs` records the crop bounds.
- Foreleg shoulders and sleeves join the outside of the chest. Short and long sleeves use the appropriate elbow/wrist segments. Fore/hind leg and tail occlusion changes with viewing direction.
- Dog hats and headbands sit above the eyes. Pet necklaces follow the neck, earrings use the ear locations, and chest badges remain visible below the fur.

Body, clothing and equipment remain independent. No item IDs, ownership, progress, reward values, save contracts, PIN authentication or Apps Script logic changed.

## Review evidence

![Actual production renderer before and after](fit-review.png)

The board uses output from the real character renderer, not a proposed concept image. The before panel was captured from commit `f0156c923acafa358ea308576d41f3c4b79c4224`.

Checks completed locally:

- 246 tests passed, including artwork-based eye placement, all hairstyle aspect ratios, walking offsets, and pet shoulder placement.
- Production build, asset/crop checks and unchanged generated backend passed.
- All 50 wearables rendered on each of the four bodies: 200 individual configurations, 2,400 selected directional/walking frames, plus 64 lab previews. No blank frames, crop-edge contact or rendering exceptions. These checks measure structural validity; enlarged visual inspection separately checked clothing, glasses, headwear and equipment overlap.
- After the final headwear/necklace adjustments, the affected dog headwear and accessory sets were rendered and visually checked again.

## Asset provenance

The new transparent pet garment atlas was generated with the built-in image tool using the existing garments and dog/cat artwork as references. `prompt.json` records the complete prompt and input paths. The PNG is stored in the project at `public/art-player-v03/pet-garments.png`; its alpha channel is preserved.

Revert this change and redeploy Pages to return to the preceding fit. No data migration is involved.
