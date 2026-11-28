# Design

The look of akashpandey.com, written down so later changes keep it. The
tokens live in `src/app/globals.css`; this file says what they are for.

## Idea

Akash sees a field in several bands at once: visible light, near-infrared, an
index. The site is built the same way, in planes. Photos and renders sit at
the back, type in the middle, glass chrome in front. His own fieldwork photos
and PhenoCam frames carry the colour; the interface stays neutral around
them.

## Colour

- Ground: cool near-white `--background` (dark: near-black). No cream, beige
  or paper texture on the page.
- Ink: `--foreground` for text, `--muted-foreground` for secondary text.
- One accent, chlorophyll green (`--accent-ink`, `--primary`, `--ring`): the
  primary action, links that go somewhere, focus rings, selection, data
  highlights. It should cover well under a tenth of any screen.
- Map and category colours (`--activity-accent`, `--education-accent`,
  `--experience-accent`, `--accent-warm`, `--tone-*`) are data colours, used
  only for pins, legends and type badges.
- Values are HSL triplets because the globe and the map read them from CSS.

## Type

- Geist for everything, Geist Mono for dates, counts, coordinates and small
  data labels. Weights 400 to 600; contrast comes from size.
- `.display` (home h1), `.title` (page h1), `.section-title` (h2) set the
  scale. Headings balance, paragraphs use `text-wrap: pretty`.
- Page titles keep Akash's lowercase voice: "hi, akash here",
  "my activities.", "my publications.".

## Surfaces

- `.surface` / `.record-surface`: white sheet, 0.5px hairline ring, soft lift.
- `.glass`, `.glass-strong`: only for floating chrome over something rich
  (header, Kasi, search, map controls, band labels). `.glass-dark` for chips
  on photos. All fall back to solid under `prefers-reduced-transparency`.
- `.liquid`: real refraction through `#liquid-glass` (Chromium only, set on
  `<html>` by `SvgFilters`), used once, on the hero's band switch.
- Radii nest: 6 (chips), 10 (buttons, inputs), 14 to 16 (panels), 20 to 28
  (media and large tiles).
- Elevation: `--e-1`, `--e-2`, `--e-3`, neutral black, never coloured.

## Buttons

`src/components/ui/Button.tsx`: 32 / 40 / 48px tall, radius 8 / 10 / 12, one
primary per view, press to 0.97, 2px accent focus ring, dimmed disabled
state, `aria-busy` while loading. Icon buttons keep a 44px hit area (`.hit`).

## Motion

- Curves `--ease` (out) and `--ease-in`; press 100ms, small moves 160 to
  240ms, panels 380ms.
- Content is present on load. Scroll drives mechanisms only: the band stack
  spreads (`--spread`), photo-wall columns drift, reel photos pan, figures
  and photo tiles rise into place, the field-kit model turns.
- Every moving piece has its own reduced-motion path; there is no global
  zero-duration rule. Anything that plays on its own for more than five
  seconds has a pause control.

## Pieces

- **Band stack** (`components/home/BandStack.tsx`): the Almora PhenoCam frame
  in visible, near-infrared and false colour, as plates in perspective.
- **Paper collage** (`components/collage/PaperCollage.tsx`): pastel paper
  inside the frame only, torn strips (`#torn-edge`) whose letters type on,
  photo stickers with tape, marker doodles. Pieces land at 12fps
  (`steps()`), scenes push up. Each scene has phone placements (`m`).
- **Thinking orbs** (`components/fx/ThinkingOrb.tsx`): sphere (thinking,
  Kasi), scan (searching, search palette and empty lists), orbit (composing,
  Kasi send), ripple (locating, map), grid (loading, globe and map), flow
  (sending, contact form). Always beside a text status.
- **3D icons** (`public/img/3d`): one clay family, one camera, one top-left
  light, rendered by `scripts/render-3d-assets.mjs`. Used for field
  instruments and the tools bento; controls keep line icons.
- **Isometric mechanism** (`components/skills/IsoStation.tsx`): hairline
  drawing whose shadows and camera state follow the real sun over Roorkee.
- **Faux Kasi** (`components/home/KasiDemo.tsx`): one exchange, every string
  from the site's data, payoff frame shown at rest.

## Photos

Each activity's photos follow `src/data/photo-order.json`: cover first, then
each photo beside the one most like it in colour and layout, so one moment's
shots sit together and colours shift gradually. `npm run order-photos`
rebuilds it. Galleries deal photos row by row, so the order reads across.

## Never

Cream grounds, paper grain outside collages, gradient text, glows, coloured
left borders, dots between words, eyebrow labels, sparkle icons, sections
fading in on scroll, invented numbers.
