# SILSILA Freight Group — demo landing page

A fictional freight-forwarding brand built as a front-end showcase piece. Single page,
hand-written HTML, CSS and JavaScript — no frameworks, no build step.

**SILSILA is not a real company.** All copy, stats, routes and the contact address are
invented for the demo. The footer says so on the page.

## Files

```
index.html   markup (nav + menu overlay, hero, ticker, tracking, services, network, features, quote, footer)
style.css    all styling, layout, responsive breakpoints
main.js      scroll choreography: hero mask reveal, parallax, route drawing, counters, reveals
assets/      three photographs (Unsplash)
```

## Motion

Scroll-driven, no animation library:

- hero headline lines wipe up from a mask on load, headline and photo drift on scroll
- a tracking section that pins while an SVG route draws itself against scroll progress
- counters that run once when their block enters the viewport
- reveal-on-enter for text blocks, parallax on the two photo sections
- a thin scroll-progress bar at the top, plus a vertical side tab
- `prefers-reduced-motion` turns all of it off

## Run locally

Open `index.html`, or serve the folder:

```
python3 -m http.server 8000
```

## Credits

Type: Archivo and Inter Tight (Google Fonts). Photography: Unsplash. The brand,
the numbers and the copy are original and fictional.
