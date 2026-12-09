# Illustrated player update · 2026-12-09

The human player now uses original illustrated art rather than enlarged LPC pixels. The shared avatar renderer uses native 256 px frames, packed into a 3-column × 4-direction sheet. Existing 9-frame animation callers map onto three poses. World proportions, foot anchors and boat/portal scaling remain in the same 64-unit coordinate system. Animal avatars retain their existing assets.

Village guide label: Ms. 캐리. Stage 1's separate quiz NPC label remains 동굴의 루미.

Customization retains the existing saved Character shape and catalogue IDs: six hairstyles, hair/skin palettes, body build, ten outfits, footwear and equipment. Front, left and back garment drawings are separate; right view is mirrored. Stage 3 equipment attachments use the illustrated hand/eye positions. No authentication, PIN, save schema, rewards or progression logic changes.

Assets were generated with the built-in image generation tool, from the approved v0.1 village mockup and existing NPC atlas, with actual alpha transparency. Original generated pixels are committed without background replacement. Runtime crops select individual pieces.

- public/art-hero-v01/bodies.png: 1024 × 1536, 9 neck-down directional walking poses.
- public/art-hero-v01/heads.png: 1024 × 1536, 6 hairstyles × 3 directions.
- public/art-hero-v01/clothing.png: 887 × 1774, 10 outfits × 3 directions.

The human sprite cache is bounded to eight packed sheets; replaced world textures are released.

Validation: TypeScript/Vite build, 238 existing tests, existing character/save/equipment asset checks; a local, uncommitted visual QA page checked 792 directional frames across 22 combinations for visible, unclipped silhouettes. Browser review covered front/side/back, wardrobe, Stage 3 equipment and a 390 px mobile game viewport. The QA page is excluded from Git and the production build.

Rollback baseline: e33016d6ecd376d1bc98a12a6e8b359d24c0d5d6.

## Generation prompts

### Body atlas

Use case: stylized-concept. Asset type: transparent modular character BODY animation atlas for a top-down Korean fantasy learning RPG.
Reference image 1 is the approved village mockup: match the main brown-haired little adventurer in the central plaza. Reference image 2 is the already implemented NPC art style. Create matching soft, highly polished hand-painted 2.5D chibi art with clean dark brown contours, gentle shading, detailed fabric, NO pixelation.
This is a modular BODY-ONLY game asset. Do NOT draw heads, hair, hats or faces; the head is attached by game code. Draw the small neck stump, cream short-sleeved shirt with simple blue vest, dark navy trousers and brown leather ankle boots, empty relaxed hands. Compact chibi body, broad shoulders, short legs. Exactly NINE isolated bodies in a perfectly even 3 COLUMN x 3 ROW grid on a 1024x1536 transparent canvas. Every body is centered within its own equal 341x512 cell, ample transparent padding and no overlap. Consistent size, shoulders at cell y=90, feet baseline y=440. All body widths around 210 pixels and neck-to-boot height 350 pixels. NO ground shadows, glow, backdrop, labels or guides.
ROW 1: facing FRONT. Columns: idle feet together; walking with left leg forward/right arm forward; opposite walking stride.
ROW 2: LEFT SIDE PROFILE looking left. Columns idle; walking stride A; walking stride B.
ROW 3: directly BACK view looking up/away. Columns idle; walking stride A; walking stride B.
The very same character's clothes and anatomy throughout. Shirt cuffs, fingers, boot soles and blue vest in identical design. Walking is subtle natural steps appropriate for a top-down RPG. Transparent pixels between all parts. No extra objects. Output only the atlas.

### Head atlas

Use case: stylized-concept. Asset type: modular HEAD atlas for the same top-down fantasy RPG character as the little adventurer in reference 1 and the illustrated NPCs in reference 2. Soft polished painterly 2.5D chibi, clean contour, smooth high-resolution facial features, glossy brown eyes, friendly little smile, pale warm peach skin. This is game sprite artwork.
Create EXACTLY 18 isolated HEADS including hair, ears and chin, NO neck, clothing or torso, arranged evenly on a 1024x1536 canvas in a 3 COLUMN x 6 ROW grid. Each equal 341x256 cell contains one complete head, around 210px wide and 210px high, centered. Head silhouette NEVER touches cell boundaries. Use actual TRANSPARENT background, no ambient glow, no colored matte, no drop shadow, no labels, no divider lines.
Columns in EVERY row: FRONT view facing viewer, LEFT PROFILE facing left, BACK view facing away with no face. Same head scale and same cheerful gender-neutral face between all hairstyles. Hair color uniformly chestnut brown with warm soft highlights. Large round chibi head and eyes, NOT realistic.
Row 1: tousled short spiky brown hair, matching the central hero in reference 1.
Row 2: smooth short brown hair with neat straight bangs.
Row 3: chin-length rounded bob brown hair.
Row 4: long straight brown hair with bangs.
Row 5: long wavy brown hair.
Row 6: short voluminous tightly curly brown hair.
Keep long hairstyles compact enough within their cell. The face, eyes, ears and chin positions should align consistently. No accessories, hats, text or extra objects. Every direction accurately shows that hairstyle. Alpha transparency essential.

### Clothing atlas

Use case: stylized-concept. Production game modular CLOTHING atlas, matching the polished illustrated chibi NPC style in reference 1 and the body proportions in reference 2. Generate 30 isolated garments in an exact 3 columns by 10 rows grid, portrait 1024x2048. Each tile is 341x204. All garments centered, consistent torso proportions, shoulder line at tile y=25, hem at y=160 for short shirts and 190 for long coats. Each garment ~170 pixels wide (front/back), ~115 pixels wide (profile), padded. Front in column 1, LEFT PROFILE in column 2, BACK in column 3. Side and back must genuinely show that side of the garment: no front buttons, pocket or neck opening facing viewer on back. Neck holes indicate empty outfit, as if worn on an invisible chibi body. NO head, face, hair, skin, hands, legs, shoes, body mannequin, shadow or labels. Transparent background. Smooth hand-painted high-resolution RPG art, dark thin contour, fabric folds and strong clean readable silhouettes. Use same small body proportions from reference 2, but only the garment. Every garment has sleeves, NEVER separated sleeves. Side view must show the nearer sleeve. No hands attached.
Rows from top:
1 plain off-white short-sleeved T-shirt, simple crew neck.
2 cream long-sleeved traveler shirt, folded collar and brown small buttons.
3 navy blue cardigan, cream collar and little round buttons.
4 bright azure blue long-sleeved shirt.
5 muted forest green long-sleeved shirt.
6 scarlet red cardigan.
7 golden yellow short-sleeved T-shirt.
8 long white laboratory coat over navy inner shirt, folded lapels, small pockets, blue pen; coat hangs to upper thigh.
9 pale cyan cleanroom coverall UPPER BODY only, long sleeves, cyan zipper, small blue chest badge, waist seam. No hood.
10 blue-silver crystalline knight breastplate with segmented shoulder armour and waist armour, cyan jewel centered at chest (front only).
Use genuine alpha transparency with clean cutout edges, no glow. All 30 garments separate and no overlapping cells.

