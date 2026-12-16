# Personal-Page

Personal homepage of Zhiyue Zhang. Static site, no build step: `index.html` + `assets/`.
Layout follows the editorial style of the [PRISM](https://github.com/xyjoey/PRISM) template family
(sticky profile card on the left, numbered sections with an INDEX strip on the right).

## Preview locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Deploy (GitHub Pages)

Pages serves the `main` branch root at https://alexxx-yyer.github.io/Personal-Page/. Every push updates the site within a minute or two.

## Layout

| Path | Contents |
|---|---|
| `index.html` | All content: sidebar card, then sections 01 About → 09 Misc |
| `assets/css/style.css` | Styles. Theme tokens (light + dark) at the top |
| `assets/css/fonts.css`, `assets/fonts/` | Self-hosted Inter, Cormorant Garamond, JetBrains Mono (loads in mainland China too) |
| `assets/js/field.js` | The DEPTH.FIELD wireframe animation in the profile card |
| `assets/js/main.js` | Theme (system / light / dark), EN/中文 bio, FIG. 01 panels, news filter, Abstract/BibTeX, lightbox, scroll spy |
| `assets/img/` | Avatar, paper and project thumbnails, `logos/` for education and experience |

## Common edits

- **After editing CSS or JS**: bump `?v=3` on those links in `index.html` so visitors do not get a cached copy.
- **CV**: drop a PDF at `assets/cv.pdf`. Until it exists, the CV links are dimmed automatically.
- **News**: add a `.news-item` at the top of `#news-list` with `data-year`. Items marked `data-more` sit behind the "earlier entries" button; the count updates itself.
- **New paper**: copy one `<article class="pub">`, bump `[W.0x]`, and give its drawers unique ids (`abs-N`, `bib-N`, `bibtxt-N`).
- **Google Scholar / other profiles**: uncomment the Scholar square in `.socials`, or copy it for ORCID / LinkedIn.
- **Status pill** on the card (`3D Vision @ DJI`): edit `.field-status`.
