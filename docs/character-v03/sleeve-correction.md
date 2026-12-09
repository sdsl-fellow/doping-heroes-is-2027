# Worn sleeve attachment correction

The previous renderer placed the original isolated sleeve cutout over the arm. That artwork contains a dark, empty mannequin cuff. It therefore covered the continuous foreleg with a hollow oval, making the leg appear attached below the sleeve. Moving the shoulder and generating a pet torso did not solve this compositing error.

`src/modular-character.ts` now takes only the exterior material from the sleeve artwork and fits it to a tapered fabric surface along the actual arm bones. The cuff has a narrow hem, with the underlying limb continuing directly below it. Long sleeves bend at the elbow and end at the wrist. In pet profile views, the far sleeve is drawn behind the torso along with the far foreleg.

![Actual dog sleeve joints before and after, front and side views](sleeve-fit.webp)

The upper row is the production renderer at `9c5d5ce4e76c9a3bb6c85eb15b585fcf95f58f37`; the lower row uses this correction. Columns show the front idle pose, side idle pose, and a side walking pose. These are enlarged render crops, not newly generated concept images.

Review performed:

- Enlarged the dog T-shirt cuff/foreleg joints in front, profile and walking views to check the reported hollow-cuff defect directly.
- Rendered all four bodies in the T-shirt with front, rear, both profiles and two walking extrema. Also checked raised-arm lab poses in a T-shirt and long lab coat.
- Inspected all ten outfits on the male, dog and cat bodies in four directions, including short sleeves, long sleeves and armour.
- Existing 246 automated tests, production build, asset checks and unchanged backend generation passed. These structural checks do not replace the visual inspection above.

This is a renderer-only correction. Artwork files, item identities, saved appearance fields, authentication, rewards and learning progress retain their existing contracts. No data migration is required.

## Fuller pet legs and paws

The next visual adjustment increases dog limb width by 40% and cat limb width by 50%. Forelegs, hindlegs and the paws in their artwork share the increase. Sleeve and cuff widths, footwear and wrist equipment use the same species scale; cat shoes have an additional width fit so they do not extend excessively beyond the smaller paws. Footwear height is adjusted while keeping its existing contact point on the ground.

![Actual dog and cat renders before and after the limb-width adjustment](pet-leg-fit.webp)

The before images use `4c8a5f5de96fa5f04cfe9d75f7155bf0fb4f715c`. The comparison shows the actual production renderer in front and profile. Directional and walking previews were also inspected with bare legs, a T-shirt, a long lab coat, shoes and a wrist band. The production build and asset checks passed. Human limb proportions and pet walking anchors are unchanged.
