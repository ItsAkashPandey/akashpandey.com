# Redesign audit, round three

Branch `polish/round-three`, from `main` at b5e0c96. Every request from the two
redesign rounds, checked in the code and on the running site, then fixed where
it fell short.

## How it was checked

- Dev server on localhost, viewed in Claude in Chrome in a visible, focused tab
  (`document.visibilityState` was `visible`), so time-based animation ran.
- The Chrome window was maximised and would not resize, so each page was loaded
  into fixed-width frames through a local proxy that only drops the
  anti-framing headers (nothing in the repo changed for this). Widths: 360,
  375, 1280, 1366 (700 tall), 1440. Every width in light (the default) and dark.
- A script walked every element of each frame for horizontal overflow; all
  pages came back clean at 360 and 375.
- Kasi was tested through `/api/chat` and through the chat window, with polite,
  playful, rude, swearing, Hinglish, Devanagari, prompt-injection and
  code-request messages.

Status key: **done** means it was already right and seen working; **fixed**
means it was partly done or broken and is now done.

## Round 1

- [x] **Whole site redesigned, glass and 3D spatial.** Done. Glass header,
  chips, Kasi window and map controls; the hero deck leans on a spring; the
  globe and the isometric drawing on /skills are the spatial pieces. Seen at
  all widths, both themes.
- [x] **Thinking orbs of different styles.** Done. Six variants in use: orbit
  (hero "now" chip, survey button), sphere (Kasi demo, chat), grid (globe
  loading), scan (search), ripple (map), flow (contact form). Watched the
  sphere and orbit animate.
- [x] **Good animations.** Fixed. Watched each one play: hero deck card change,
  Kasi demo, survey drone flight, globe arc, activity photo rise. The Kasi demo
  jumped in height at the end and clipped its send button; see round 2.
- [x] **Photo sections and their animation.** Done. Hero deck, justified photo
  rows, masonry on activity pages with a scroll rise.
- [x] **Paper collage somewhere.** Done. Lives on the 404 page (photo sticker,
  torn strips, tape). The home collage was removed in round 2 at your request.
- [x] **Follow every part of the web-design skill.** Fixed. Swept the banned
  list again: removed the footer "Updated" date, the count badge in the map
  legend, the middots in Kasi's link cards and the repeated name chip on the
  hero photo.
- [x] **Test alignment and missing pieces on phone and laptop.** Done for this
  round at the widths above. Issues found and fixed are listed under the
  round 2 items they belong to.

## Round 2

- [x] **Use the premium-web-design skill again.** Done. Loaded with
  design-router and motion-ux-principles for this round.
- [x] **My photos first on home, stylised.** Done. The hero is a 3D deck of
  your own photos. Fixed: on phones the name chip covered the deck's back
  arrow; that chip only repeated the name and "Co-founder" from the text
  beside it, so it is gone. The deck is now 435 x 580 on screens at least
  1280 wide and 820 tall (was 390 x 520).
- [x] **No glows in the carousels.** Done. No glow or blur behind any deck;
  checked the CSS and the activities page in both themes.
- [x] **Logos centred; experience and education clearly separate.** Fixed. The
  IIT Roorkee, BHEL and MANIT logos had black boxes baked into the image files,
  and every logo had different margins, so they looked off-centre in their
  white tiles. All five were cleaned (background removed, trimmed, padded to
  the same square). Experience and education sit side by side with their own
  headings on laptops and stacked on phones.
- [x] **"Co-founder" with my name.** Done. "Co-founder, Bhoomicam" chip next to
  the name; Co-Director stays the job title, as you chose.
- [x] **No "how a season becomes a curve".** Done. Not anywhere in the code.
- [x] **A personal site that shows work, experience, activities, publications,
  skills.** Done. Home runs hero, experience and education, publications,
  activities, skills, Kasi, places.
- [x] **Publications: no featured item, no misleading click.** Done. Four equal
  papers, each a plain link to its page.
- [x] **Recent activities: no slider, no cropped photos.** Fixed. Rows keep each
  photo's own shape. On laptops the last row stopped short of the right edge;
  rows are now fixed at three, so both rows fill the width.
- [x] **Skills section redesign, no overlaps.** Done. Bento checked at all widths
  with no overlap.
- [x] **Ask Kasi animation not working; a little faster.** Fixed. In a visible
  tab it did play, so the "not working" came from three faults: the window
  grew at the end and pushed the page down, the send button was cut off on
  laptops, and the start check could miss when the browser reported the
  crossing a hair under its threshold. Now the finished answer holds the
  height from the start, the window stays inside its stage, the start check
  has slack, and the run is about 5 s instead of 6.4 s. With reduced motion it
  waits for the play button. Watched start to finish at 360, 375 and 1440.
- [x] **Places globe looks better and stays a globe.** Done. No zoom, so it
  cannot stop behaving like a globe; arcs animate; checked both themes.
- [x] **Places section rethought, no positions.** Done, and fixed: each city
  showed its photos cropped to 4:5. They now sit in one row at their own
  shapes, same height, nothing cut.
- [x] **Better footer.** Fixed. Removed the "Updated" date.
- [x] **robots.txt, sitemap, SEO and security without blocking crawlers.** Done.
  `/robots.txt` allows all crawlers including the AI ones and blocks only
  `/admin/` and `/api/`; `/sitemap.xml` lists pages with images; HSTS and the
  other headers are set. Share images now use the headline font.
- [x] **New silhouette favicon.** Done. Pine on a ridge, in the header, footer
  and tab.
- [x] **Best photos in the hero deck.** Done. Five of your photos, set in
  `src/data/home.json` (change the list there to swap any).
- [x] **Activities: straight into the list, better side rail.** Fixed. The page
  opens on the filters and the list. On the rail, the month chip sat on top of
  the year label ("Jul" over "2026"); the covered year now steps above or
  below the chip.
- [x] **Thinner side bars everywhere.** Done. 196 px filter column on
  activities and publications.
- [x] **Publications page: alignment and overlaps.** Fixed. Figures were cropped
  in their deck (a poster lost its left column); they now show whole on white.
- [x] **Simple, uncluttered, no AI slop.** Fixed with the sweep listed under
  round 1.
- [x] **No counts.** Fixed. The last one was a "3" badge in the contact map
  legend; it is now a plain ring.
- [x] **Skills page: drop the first part, improve the second.** Fixed. The
  isometric drawing was taller than the screen and the subheading above it
  repeated the page title. It now fits in one screen beside a panel that lists
  each part with its tools; pointing at a part or its row lights both, and the
  survey button sits in the panel. The visible subheading is gone.
- [x] **3D skill icons, consistent.** Done. One clay family, one light, checked
  in both themes.
- [x] **Better contact map.** Done. Vector map, cool palette, satellite toggle.
- [x] **Use the thinking orbs.** Done; see round 1.
- [x] **Kasi: fast, no leaks, no code, mirrors tone.** Fixed. Answers came in
  1.1 to 3.2 s. The English injection test was answered in Hinglish; Kasi now
  works out the reply language from each message on the server and puts it in
  the prompt, and honours a plain request like "in hindi". Rechecked: English
  injection gets English, Hinglish swearing gets Hinglish back, Devanagari gets
  Hindi, "write me a python script" is refused, "which model are you" is
  refused. Also fixed: wrong-year papers (facts are now grouped by year),
  paths shown as link text, and links written the wrong way round (repaired
  before display). Hard limits unchanged.
- [x] **Light mode by default, checked everywhere.** Done. Every page checked in
  light at all widths, and again in dark.
- [x] **No needless text: counts, image credits, subheaders, header and footer
  extras.** Fixed with the removals above. No image credits are shown.
- [x] **Use 3D spatial.** Done; see round 1.

## Added this round

- [x] **Original headline font back.** Fixed. Calistoga, the face the site used
  before the redesign, is back on every headline ("hi, akash here", page and
  section titles, detail-page titles, city names), on the wordmark and on the
  share images. Body text stays in Geist. Checked at 360 and 1440, both themes,
  with no overflow.
- [x] **Kasi window on short laptop screens.** Fixed. At 1366 x 700 it covered
  the header; it now stops below it, and its title bar shows a close mark.

## Not checked

- Reduced-motion paths were reviewed in code, not in the browser (Chrome could
  not be switched to reduced motion from here).
- Kasi's accuracy still depends on the free models behind it; the year and
  link fixes cut the mistakes seen in testing but cannot rule them out.
