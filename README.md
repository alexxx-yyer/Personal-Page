# Homepage of Zhiyue Zhang

Static site, no build step. Preview with `python3 -m http.server 8766`, or open `index.html` directly.

- **Content**: everything is in `index.html`, one `<section>` per block.
- **Glass demo**: each `assets/clips/<scene>.mp4` is one row of four aligned 600x480 tiles (left camera, ARStereo, PromptStereo, FoundationStereo), cut from the ARStereo project page clips; `<scene>.jpg` is its first frame. Scene captions live in `SCENES` in `assets/js/main.js`.
  Make a new one: `ffmpeg -i <id>.mp4 -an -vf "crop=2800:560:0:54,scale=2400:480" -crf 27 -pix_fmt yuv420p -movflags +faststart <scene>.mp4`
- **New paper**: copy an `<article class="work">` and give `abs-N` / `bib-N` new ids.
- **CV and Google Scholar**: add `assets/cv.pdf` (without phone numbers) and uncomment the marked lines in `index.html`.
- **Colors**: tokens at the top of `assets/css/style.css`, light and dark.
- **Photo**: `assets/img/portrait.jpg`, the full 2:3 original. Keep the ratio, do not crop it to a square.
- **After editing CSS or JS**: bump `?v=2` on those links in `index.html` so visitors do not get a cached copy.
