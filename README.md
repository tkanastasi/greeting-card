# A Holiday Wish

A dark themed, responsive GitHub Pages site with a browser-based 3D holiday card. Drag to rotate the model and use a pinch or mouse wheel to zoom. Select **Open the card** to view the inside message and **Close the card** to return to the cover.

The browser viewer uses `model-viewer` from Google CDN, so it needs an internet connection. The original USDZ is available through Quick Look on iPhone and iPad.

## Files

- `card.glb` — closed cover with the latest cat artwork and its metallic crown map.
- `card-open.glb` — open spread with the cat on the left and a paper interior on the right.
- `Holiday_Card_2K.usdz` — latest supplied card, linked for Apple Quick Look.
- `card-front.png`, `card-metallic-roughness.png`, and `card-interior-spread.png` — texture sources for the two web models.
- `generate-glb.mjs` and `generate-open-glb.mjs` — scripts used to build the GLB models.

The web models are lightweight previews and do not preserve the full USDZ geometry. Replace the temporary inside spread and cover with the revised design when it is ready.

## Publish with GitHub Pages

In the repository, open **Settings → Pages**. Choose **Deploy from a branch**, select `master` and `/(root)`, then save.
