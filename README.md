# A Holiday Wish

A monochrome dark themed, responsive GitHub Pages site with a browser-based 3D holiday card. A blinking garland at the top can be switched off or cycled through Classic, Warm, and Frost lighting modes.

Drag the card to rotate it and use a pinch or mouse wheel to zoom. Select **Open the card** to view the inside and **Close the card** to return to the cover. The browser viewer uses `model-viewer` from Google CDN, so it needs an internet connection. The original USDZ is linked for Quick Look on iPhone and iPad.

## Files

- `card.glb` — closed card with the cat cover, tree-pattern back, and metallic material maps.
- `card-open.glb` — open spread with the green greeting panel and decorated inner page.
- `Holiday_Card_2K.usdz` — latest supplied card, linked for Apple Quick Look.
- `card-front.png`, `card-back.png`, `card-interior-spread.png`, and the matching metallic-roughness maps — texture sources for all four card sides.
- `generate-glb.mjs` and `generate-open-glb.mjs` — scripts used to build the GLB models.

The web models are lightweight previews and do not preserve the full USDZ geometry. Replace them with the final design when it is ready.

## Publish with GitHub Pages

In the repository, open **Settings → Pages**. Choose **Deploy from a branch**, select `master` and `/(root)`, then save.
