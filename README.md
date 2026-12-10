# Portfolio

Personal site of Roua Bouhouch, served by GitHub Pages at https://rouabouhouch.github.io/portfolio/.

## Edit content

All text lives in `src/content.mjs`, in English and French. Do not edit the HTML files by hand: they are generated.

```sh
node src/build.mjs
```

This writes:

- `index.html` (English) and `en.html` (same page, old URL)
- `fr.html` (French)
- `ai.html` and `llms.txt` (plain facts for AI assistants)

Styles are in `assets/site.css`, interactions in `assets/site.js`, scroll and entrance animation in `assets/motion.js` (GSAP and ScrollTrigger from a CDN; if they fail to load, the site falls back to the simpler CSS reveals in `site.js`). No framework and no build step besides the script above.

The LinkedIn QR code (`images/qr-linkedin.svg`) is generated once. To regenerate it, delete the file and run the build with `QR_TOOLS` pointing to a folder where the `qrcode` npm package is installed.
