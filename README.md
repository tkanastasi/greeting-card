# Holiday Greeting Card

A small static website with an interactive 3D greeting card. Drag the card with a mouse or your finger to rotate it. Use the mouse wheel or a two-finger pinch to zoom.

## Run locally

Open `index.html` in a browser. The 3D viewer loads from Google CDN, so the browser needs an internet connection. For the most reliable preview, serve this folder over HTTP instead of opening the file directly.

## Publish with GitHub Pages

1. Sign in to GitHub Desktop with the GitHub account that owns or can write to `tkanastasi/greeting-card`.
2. Clone `https://github.com/tkanastasi/greeting-card.git` to a new folder. The current project folder already contains files, so choose a different empty folder for the clone.
3. Copy the project files into the cloned repository folder:
   - `index.html`
   - `styles.css`
   - `card.glb`
   - `Holiday_Card_2K.usdz`
4. In GitHub Desktop, create a branch named `master` if it does not already exist.
5. Enter a commit message such as `Add interactive holiday card`, then choose **Commit to master**.
6. Choose **Push origin** to upload the commit to GitHub.
7. On GitHub, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, choose `master` and `/(root)`, then save.
8. GitHub will show the published website URL in the Pages section after deployment.

## Files

- `card.glb` — browser-friendly 3D card used by the interactive viewer, including the metallic and roughness maps from the supplied USDZ.
- `Holiday_Card_2K.usdz` — original card file, linked for AR Quick Look on iPhone and iPad.
- `card-front.png` and `card-metallic-roughness.png` — cropped color image and packed material map used by the web model.
- `generate-glb.mjs` — script used to build `card.glb` from those images.

The web model recreates the card as a textured card with thickness and a plain reverse side. It does not preserve the original USDZ geometry. The interactive viewer library is loaded from Google CDN.
