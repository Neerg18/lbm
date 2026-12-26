# NEERG 7.0.21
### A fork of [LBM — Leaflet Blog Manager](https://lbm-test.neocities.org) by applesaucy

> Self-hosted digital art archive for Neocities. Post your art, comics and commission info, all managed from your browser. No code editing needed.

Every update has its own version number (7.0.1, 7.0.2 and so on). See what changed in each one in the [changelog](CHANGELOG.md), with links to each version's code on GitHub.

Prefer an older version? [Older versions](older-versions/README.md) has a ready-to-upload file for each one, and shows how to switch without losing your posts.

---

## What's New Since 5.0

- **Full Light & Dark Palettes:** Edit a separate dark and light palette, with a live preview and a contrast check. 18 ready-made presets for each (Evening Walk, Retro Poster, Aurora Pastel, Terracotta, Palace Spring, Peach Fuzz, Neon Lights, Mysterious Depths, Volcanic Ash, Dragon Tales, Wildflower and more)
- **Color Generator:** Pick one color and a harmony (analogous, complementary, triadic and more) to build a whole palette
- **Profile Ring Editor:** Gradient ring around your profile picture with presets, direction, thickness and glow
- **18+ Age Check:** Optional content warning for first-time visitors, remembered for 30 days
- **NSFW Blur:** Posts tagged NSFW stay blurred until a visitor taps to reveal
- **Reaction Styles:** Thumbs, arrows, or your own custom like/dislike text
- **Better Sorting:** Sort the feed by newest, oldest, most liked, least liked or most discussed
- **Featured Comic Page:** Under your banner and profile picture, up to five featured pieces (newest, most liked or pinned posts, or hidden) share one comic page with slanted panels. The featured one fills the big panel, with its title, board, date and likes in a yellow caption box, a **New** burst if it's from the last two weeks, and a View piece button. Clicking a small panel swaps it into the big one, and the page moves to the next piece every 7 seconds, pausing while the mouse is on it. A piece with a sketch fades between the finished picture and the sketch while it's in the big panel. With fewer than five pieces the panels rearrange to fill the page, and phones get a taller page of their own with three panels, where the other pieces take their turn
- **Side Sliders:** Tall sliders beside Recent works show one piece at a time and keep moving to the next, like promo ads. Pick a style: **Event banner** (slanted art, moving tape and a big title in the picture's own colors), **Now showing** (a cinema front with the title in lights and a ticket button), **Takeover** (both sides and a strip over Recent works show one piece together) or **Original**. On laptops only the right one shows, and on phones one runs sideways under the comics bar. In **Admin → Home page** you choose the style, where they sit, what they show (random art, newest art, pieces you pick, comics, a mix with a commissions ad, or your own images with any link), how fast they change and which way they slide
- **About Covers:** About is drawn like a retro magazine cover, in one of three designs you pick under **Site info → About page**: **Broadcast** (a VHS screen playing your newest art, with TV listings), **Mixtape** (a cassette label, a tape deck and a shelf of tapes) or **Spectrum** (a rainbow label poster with your posts as tour dates). Each one shows your name, tagline, bio, latest work, counts, commission status and links, and its pictures get WebGL effects (VHS wobble, pixel art, halftone print) for visitors who allow motion
- **Comics Bar:** Under Recent works, a bar points visitors to a comic, picking up where they left off, next to a commissions card with your status. It's the newest comic unless you choose one in **Admin → Site info**
- **Art of Today:** Once a day, visitors are greeted by a pop-up with one piece from your archive, in one of three poster designs: **Chapter frame** (your art in a colored frame with cut-out corners), **Tabloid** (the headline pasted all over the wall, with your piece slammed on top) or **Calendar** (a giant date filled with your art, and the piece taped next to it). Tabloid and Calendar always show the whole piece in full color. The poster's colors match the piece: it takes a second color from the art, or the opposite of its main color, so the art stands out. Each design has its own entrance and exit and a tall phone version. Everyone gets the same piece and design on the same day, and it waits until after the age check. In **Admin → Site info** you choose a different design every day or one design always, which designs are in the rotation, whether each one matches the art or keeps one color, where the art comes from (any post, one board, or a piece you pick), whether NSFW posts are skipped, the headline and message, how long it waits, the animation, and whether phones get it, with a preview for each design
- **Both Themes Everywhere:** Home, Gallery and Comics all switch with the light/dark button (the About covers keep their own colors)
- **Zine Gallery:** The Gallery is a collage of colored paper cards, one per board with "All media" first, and each board opens into taped-on polaroids
- **Zine Comics:** The Comics page matches the Gallery: a paper card for each comic with its cover stuck on, a reading progress bar, a "Continue" shortcut back to where you left off, and each comic's page list has a header in that comic's color
- **Comic Reading Modes:** The comic reader has three ways to read: **Page** (one page at a time), **Scroll** (every page stacked, large enough to read, for long-scroll comics) and **Two pages** (side by side like an open book, with a page-turn animation). Visitors pick one with the buttons at the top and the site remembers their choice for each comic. Two pages only shows on wide screens; phones switch to one page. In **Admin → Comics** you choose which mode each comic opens in
- **Comic Page Notes and Comments:** Each comic page can have a short author's note under it, and every page has its own comments. In the reader, the speech-bubble button at the top (with the page's comment count) opens a side panel on computers, or a sheet from the bottom on phones, with that page's note, its comments and a comment box. In Scroll mode the note and a comment link sit under each page. Write notes in **Admin → Comics → Edit**, with the feather button on each page
- **Panel by Panel:** A fourth reading mode, **Panels**, zooms through a page one panel at a time, like a guided view: tap or click the right side (or press →, or scroll the mouse wheel down) for the next panel, the left side (or wheel up) for the one before, and **Whole page** to zoom back out. It works on phones and computers, glides from panel to panel, and shows the whole page for a moment when you reach a new one. The button only shows on comics that have panels marked. In **Admin → Comics → Edit**, the feather button on a page lets you draw the panel boxes, or press **Find panels** to have them found for you on pages with straight gaps between panels (or **Find panels on every page** for the whole comic), then check and fix them. For slanted or odd-shaped panels, **Make it a shape** lets you drag each corner onto the panel's edges and add or remove corners, and only that shape lights up when reading. The page editor has a **Full screen** button and zoom (**−**, **Fit**, **+**, or Ctrl + mouse wheel) for close work. You can set a comic to read right to left, and choose **Panel by panel** as the mode it opens in
- **Working On:** A card on Home with a peek at what you're drawing now: a teaser of the work in progress taped on like a polaroid (a peek hole in a blurred picture, all blurred, a close-up of one spot, or pixelated), what it is, a line about it, the stage it's at (Sketch, Lines, Colors, Shading, Done) and a block meter for how far along it is. It's a wide card under the banner or a small card in the bar at the bottom of Home. Set it up in **Admin → Site info → Working on**: Admin makes the teaser for you and only the teaser goes on your site (a picture you upload there stays on your computer). When you pick the finished post, the card turns green, says Finished! and links to it
- **Comic Countdown:** Give a comic the date and time of its next page when you post it, when you add pages to it, or in **Admin → Comics → Edit**, and it counts down with a little ticking clock: a "New page in 2d 14h" sticker and a "Next page" figure on its card, a Coming soon tile after its last page, a live days / hours / minutes / seconds countdown when readers reach the end, and a line in the comics bar on Home. Each visitor sees the time in their own time zone, and it goes away by itself when the time comes or when you add the page
- **Sketch to Finished:** Add the sketch to a post and its first picture gets a slider: drag the line across to wipe from the sketch to the finished piece, or tap **Sketch**, **Half** or **Finished**. Posts with a sketch get a small "Sketch" badge on their tiles and polaroids
- **Characters Page:** A page for your characters, with a paper card each. Opening one shows their reference picture, a short bio, a few facts, their colors (picked from the reference picture for you), who they're often drawn with, and every piece carrying their tag. The menu link only appears once you've added a character in **Admin → Characters**
- **Series:** Group pieces into a numbered set, like an Inktober run, in **Admin → Series**. Each series gets its own card at the top of the Gallery, its pieces show as Part 01, 02 and onward, and a post in a series links to the parts before and after it
- **Wide-Screen Layout:** Home, Gallery and Comics fill big monitors edge to edge, with more work per row
- **Commissions Poster:** A zine-style Commissions page with a tier card for each kind of commission (example art, price badge, notes) and a terms box, plus a one-click switch that tapes the whole page off with hazard tape when you're closed
- **One-Click Backup:** Download all four data files from the dashboard
- **Clean Up Tool:** Storage overview plus tools to trim, de-duplicate and compact your data
- **Backup Reminder:** When this device's last **Back up** is two weeks old (or there isn't one), the dashboard reminds you, with a one-click Back up now
- **Smaller Images:** PNG and JPG uploads are saved as WebP automatically, and **Clean up → Shrink images** converts the ones already on your site (then lists the old files to delete on Neocities)
- **Faster Posting:** Paste an image straight into the post editor, or bulk upload many images as separate posts
- **Small Previews:** Every picture you upload also gets a small copy (in `img/p/`) that cards, tiles, boards, sliders and covers show, so pages load much faster; opening a piece shows the full picture. **Clean up → Small previews** makes them for pictures posted before. If a copy is ever missing, the full picture shows instead
- **Boards in Batches:** Big boards show 48 pictures at a time with a **Show more** button, and the pictures already on screen stay where they are. Each picture's shape is saved when you upload it, so boards hold the right space while pictures load
- **Scheduled Posts:** Pick a date and time in New post and the post goes up on its own then. Until then only you see it, in **Posts**
- **Picture Descriptions:** An optional description for each post's pictures, read aloud to people who use screen readers
- **RSS Feed:** `feed.xml` (or `rss.xml`, if your site's upload helper refuses that name) with your 20 newest posts, updated when you save a post and linked in the footer (switch it off in **Site info → Search and sharing**)
- **Clear Tab Titles:** The browser tab names the page, board, comic or piece you're on
- **First-Visit Theme:** Choose dark, light or "match their device" for first-time visitors in **Site info → Visitors**
- **Link Previews and Tab Icon:** In **Site info → Search and sharing**, pick the picture that shows when someone shares your link on Discord, Bluesky, X or in a text message, and the icon in the browser tab, with a live mock-up. **Update link preview** writes them into your site's `index.html`; if your site won't let Admin change that file, it hands you the finished file to upload yourself. Installing an update resets it, and the next time you open Admin it puts your saved preview back by itself
- **Accessibility:** Keyboard navigation, screen reader labels and a skip-to-content link
- **Hold to Delete:** Deleting a post, comic, comment or commission tier (and the big Clean up erases) takes a one-second press and hold, by mouse, finger or the Enter key, so nothing goes by accident. Other questions use the same pop-up with a normal button
- **Button Tooltips:** Icon-only buttons show their name when you hover over them or tab to them. The first one waits a moment, then the next ones appear right away
- **Glass Shine:** Commission tier pictures catch a diagonal glass glare as the mouse moves on and off them (and when you tab to them). Nothing else on the site gets it, and devices that ask for less motion skip it
- **Staggered Phone Menu:** On phones, two color layers in your accent color sweep in, then the menu panel, then each link rises into place with its number. The Menu button rolls to Close and its plus turns into a cross
- **Retro Loading Screen:** First-time visitors get a small `loading.exe` window in your colors: a big counter, a bar of blocks that light up one at a time, and a line each for your settings, artwork, comics, and likes and comments that turns to OK as it arrives. It hands over to the age check's `verify.exe`
- **Loads Only What's Needed:** Visitors never download the Admin dashboard, and the Art of Today pop-up, the About covers and the other Commissions designs only load on a visit that shows them
- **No Flash on Load:** Your saved theme and colors appear instantly for returning visitors

---

## Getting Started

1. Pick one way to put NEERG on your Neocities site:
   - **One file (easiest):** download [`one-file/index.html`](one-file/index.html) and upload it to your site. The rest of the code loads from this GitHub through [jsDelivr](https://www.jsdelivr.com), a free service that serves code to websites.
   - **Every file:** upload `index.html` and the `css`, `js` and `fonts` folders. Your site then doesn't rely on jsDelivr.
2. Open your site. A **Setup Wizard** appears automatically
3. Enter a password (8+ characters) and your Neocities API key (Neocities → Settings → API). That's it, you're live

No code editing required. Everything is managed from the **Admin** page (the ⚙️ gear icon). Either way, your posts, comics, pictures and settings are saved on your own site.

### Upgrading from an earlier NEERG

NEERG 7 stores your content in the same format as 6.0, so your posts, comics, likes and settings stay where they are.

- **One file:** upload the newest `one-file/index.html` over your `index.html`. If you used to upload every file, you can then delete the other code: the `css`, `js` and `fonts` folders (or, from before 7.0.21, `style.css`, `logic.js`, `admin.js`, `marked.min.js`, `about.js`, `about.css`, `comm.js`, `comm.css` and `vfx.min.js` in your main folder).
- **Every file:** replace `index.html` and the `css`, `js` and `fonts` folders. Coming from before 7.0.21, upload the new folders first, then `index.html`, then delete the old code files from your main folder: `style.css`, `logic.js`, `admin.js`, `marked.min.js`, `about.js`, `about.css`, `comm.js`, `comm.css` and `vfx.min.js` (and `sky.js` and `sky.css` if you have them). Your data files (`system.js`, `posts.js`, `comics.js`, `interactions.js`) stay where they are.

> Tip: hit **Back up** in the dashboard before upgrading, just in case.

Don't like the new version? You can [go back to an older one](older-versions/README.md).

---

## File Structure

```
your-neocities-site/
├── index.html          ← main page
├── css/
│   ├── style.css       ← the styles every visitor needs
│   ├── admin.css       ← the admin tools' styles (loads only when Admin opens)
│   ├── about.css       ← the About page covers (loads only when About opens)
│   ├── aotd.css        ← the Art of Today pop-up (loads only on a day it shows)
│   └── comm.css        ← the new Commissions designs (loads only when one is picked)
├── js/
│   ├── logic.js        ← the site's logic
│   ├── admin.js        ← the admin tools and the dashboard itself (loads only when Admin opens)
│   ├── marked.min.js   ← turns Markdown captions into formatted text
│   ├── about.js        ← the About page covers (loads only when About opens)
│   ├── aotd.js         ← the Art of Today pop-up (loads only on a day it shows)
│   ├── comm.js         ← the new Commissions designs (loads only when one is picked)
│   └── vfx.min.js      ← WebGL picture effects for the About covers
├── fonts/              ← the site's icons (a trimmed Font Awesome)
├── system.js           ← your posts, comics and settings, auto-generated on first setup
├── posts.js, comics.js ← only on sites from before December 2026: read until your first save, which moves them into system.js
├── interactions.js     ← auto-generated on first like/comment
├── feed.xml or rss.xml ← your RSS feed, written by Admin when you save a post
└── img/                ← uploaded images stored here (plus link-preview.jpg, favicon.png and apple-touch-icon.png)
    ├── p/              ← small preview copies
    └── comics/         ← one folder per comic, named after it
        └── space-cats/ ← a comic's pages (small copies in space-cats/p/)
```

Only the files above `system.js` live in this repository. The rest are created on your Neocities site by the Admin page. A one-file site has only `index.html` from the top part; its other code files load from jsDelivr.

### Icons

The site carries only the Font Awesome icons it uses (about 9 KB instead of about 300 KB). The list is at the top of `style.css` (the icons only Admin uses are at the top of `admin.css`). To use an icon that isn't on it, add a line such as `.fa-star{--fa:"\f005"}` (the code is on the icon's page at fontawesome.com), then rebuild the files in `fonts/` from the free Font Awesome 6.7.2 download with the icon's code included, for example with fontTools: `pyftsubset fa-solid-900.woff2 --unicodes=U+F005,... --flavor=woff2`.

---

## Customization

All visual customization is done through the **Admin** dashboard. No code editing needed:

| Admin tab | What you can change |
|---|---|
| **New post** | Write captions (Markdown works), add tags, pin posts, upload images/video/audio, add a sketch for the sketch-to-finished slider (Featured on Home fades between the two) |
| **Posts** | Find, edit, pin and delete existing posts |
| **Comics** | Create comics, reorder pages by dragging, add new pages later, pick how each comic opens (one page, scroll, two pages or panel by panel), write a note for any page, mark or find each page's panels, and set when the next page comes out for a countdown |
| **Characters** | Add your characters with a reference picture, bio, colors, facts and the tag that links their art; reorder them and write the page intro |
| **Series** | Make numbered sets of pieces, put them in order and give them a title and description |
| **Commissions** | The page design (original taped poster, Rounded panels, Poster frame or Character strips), the open/closed switch, status badge, tiers (example art, price, notes, color, spots), add-ons, terms, request link, hazard-tape words and poster colors. Tier colors and the poster's Ink and Paper show on every design |
| **Site info** | The Working on card (the teaser, where it shows, stage, progress and the finished post), site name, tagline, profile picture, About page cover design, bio, age check, comments, reactions, featured posts, recommended comic, Art of Today pop-up, theme for first-time visitors, search engine description, link preview picture, tab icon and RSS feed |
| **Colors & style** | Dark and light palettes, presets, color generator, reaction button colors, profile ring |
| **Home page** | Header images (latest posts or your own picks), the scrolling text band and the side sliders |
| **Social links** | Links shown on the header, About page, Commissions page and footer |

For deeper edits:
- **Custom CSS** → Admin → Site info → Advanced
- **Page background image** → Admin → Site info → Advanced
- **Nav tab labels** → change the link text in `index.html` (it appears in the top bar, the mobile menu and the footer; search `href="#/`)

---

## Features (inherited from LBM)

- 📝 Post editor with Markdown support
- 🖼️ Multi-image uploads per post
- 🗂️ Image boards auto-generated from post tags
- 📚 Comics / long-form reader
- ❤️ Likes, dislikes, and comments
- 🔍 Search and tag filtering
- 🌙 Dark / light mode toggle
- 📱 Fully responsive, mobile first
- 🔒 Password-protected admin panel
- 🎨 Customizable accent colors and gradients

---

## Credits

- **Original engine:** [LBM by applesaucy](https://lbm-test.neocities.org)
- **This fork:** NEERG 7.0.21 by [Neerg18](https://github.com/Neerg18)
- **Previous version:** [NEERG 5.0](https://github.com/Neerg18/lbm/tree/219467fa6bcdc0d06dc786a3bc935ef99e58cf8f)
- **Icons:** [Font Awesome Free 6.7.2](https://fontawesome.com) (icons CC BY 4.0, fonts SIL OFL 1.1, code MIT), trimmed to the icons this site uses
- **Markdown:** [marked 15.0.12](https://github.com/markedjs/marked) (MIT)
- **About cover picture effects:** [VFX-JS 1.1.0](https://github.com/fand/vfx-js) by AMAGI (MIT; bundled as `vfx.min.js` with its notice at the top). The shaders are written for this site, after VFX-JS's glitch, halftone and slit-scan presets
- **Hold button, tooltip, glass shine and staggered menu ideas:** [React Bits](https://reactbits.dev) by David Haz (written fresh in plain JavaScript for this site)

---

## License

MIT. See [LICENSE](LICENSE).

*NEERG 7 is a community fork. All core functionality belongs to the original LBM project.*
