# Personal-Page

Homepage of Zhiyue Zhang: https://alexxx-yyer.github.io/Personal-Page/

Static site, no build step: `index.html` + `assets/`. Pages serves the `main` branch root, so every push updates the site within a minute or two.
Preview locally with `python3 -m http.server 8000`.

## Common edits

- **After editing CSS or JS**: bump `?v=` on those links in `index.html` so visitors do not get a cached copy.
- **CV**: drop a PDF at `assets/cv.pdf`. The CV link next to Email and GitHub appears by itself.
- **Google Scholar**: uncomment the line in `.links`.
- **Photo**: `assets/img/portrait.jpg`, the full 2:3 original. Keep the ratio.
- **News**: add an `<li>` at the top of the first list; move old ones into "Earlier news".
- **New paper**: copy an `<article class="work">` and give its `abs-N` / `bib-N` new ids.
- **Biography**: exists twice, `data-lang="en"` and `data-lang="zh"`. Edit both.
- **Glass demo**: `assets/clips/<scene>.mp4` is one row of four aligned 600x480 tiles (left camera, ARStereo, PromptStereo, FoundationStereo), `<scene>.jpg` its first frame. Captions live in `SCENES` in `assets/js/main.js`.
