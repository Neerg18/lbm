# NEERG changelog

Every update to the site gets its own version number. The numbers stay under 7.1 and count up from 7.0: **7.0.1, 7.0.2, 7.0.3** and so on.

- **Where the number lives:** `NEERG_VERSION` in `logic.js`. The site's footer shows it, and the `?v=` tags in `index.html` and the header at the top of each file carry the same number.
- **On GitHub:** each version below links to its pull request and to its code, so you can always open the site's files exactly as they were in that version.
- **One-file copy:** after committing a release, run `sh one-file/make.sh` and commit `one-file/index.html`, so one-file sites can get the new version.
- **Older versions:** [older-versions](older-versions/README.md) keeps a ready-to-upload copy of each one. `make.sh` saves the outgoing version there, so add its row to that list and commit it too.

---

## 7.0.29 · 2026-12-23
**Three promo styles for the Side sliders** · [#43](https://github.com/Neerg18/lbm/pull/43) · [code](https://github.com/Neerg18/lbm/tree/80c4966)
- **Pick a style:** the Side sliders on Home can now look like the ads you see for games, films and events. **Admin → Home page → Side sliders** has a new **Style** menu, and the preview next to it shows each one with your own art:
  - **Event banner:** a tall banner with slanted art, moving tape and a big title, in colors taken from each picture;
  - **Now showing (cinema):** the title in lights, your art in a lit poster case, two small **Next up** pictures you can click, and a ticket for a button;
  - **Takeover:** both sides and a strip over Recent works show one piece together. With one side, that side shows the art and the words;
  - **Original:** the look from before.
- **What you see after updating:** Event banner, since it's the first style. Pick **Original** to go back. Where the sliders sit and what they show stay as you set them.
- **They write themselves:** the words come from the piece: its title, board or page count, date and likes, with **New art** or **New comic** for its first two weeks and **Most liked** for your top piece. Your own images have no title, so Event banner shows them plain and the other two use your site's name.
- **Easier to read and click:** the new styles stay in view while Recent works scrolls by, wait while the mouse or keyboard is on them, and don't move by themselves for visitors who ask for less motion. If your sliders changed every 3 seconds (the old setting), they now change every 5; the **Change every** setting still works.
- **Fewer doubles:** the two sides now stay half a list apart, so they don't show the same piece at the same time, which could happen with random art and the commissions mix. Holding one side still with the mouse can still bring them together for a moment. On phones, the slider now starts with the first piece in your list instead of one from the middle.
- **Checked:** with the Original style on, every page was compared with 7.0.28 element by element, on a computer and a phone, and only the order of the slides differs.
- **Updating by hand:** upload `css/style.css`, `js/logic.js` and `js/admin.js`, then `index.html`. Installing a new `index.html` resets your link preview, and the next time you open Admin it puts it back by itself.
- **Hotfix (Dec 23): posts, pins and comics save again.** Admin said "Couldn't sync posts.js. The upload helper said: Forbidden filename." The helper that saves your site to Neocities changed on December 3 and now only takes the file names the original LBM uses, so nothing in `posts.js` or `comics.js` could be saved. (The sync hotfix under 7.0.28 only stopped sending files that hadn't changed, which hid this.) Your posts and comics now go into `system.js`, the way the original does it. They move by themselves the first time you save anything, and the old `posts.js` and `comics.js` stay on your site untouched. Since one save now carries everything, it's also more careful: it won't save if your posts didn't load, or if your site was changed in another tab or on another device after the page opened. **Back up** still gives you all four files. If you update by hand, upload `js/logic.js` and `js/admin.js`, then `index.html`. Versions before this fix can't save posts or comics anymore: see [older versions](older-versions/README.md). · [#44](https://github.com/Neerg18/lbm/pull/44)
- **Hotfix (Dec 23): a full check of the code.** Every file was checked, and nearly every button was pressed on a test copy of the site. What needed fixing:
  - **Security:** a comment made by hand to do harm could run code in the browser of anyone who opened it, including yours while logged in to Admin. Comments and like counts are now cleaned as they load.
  - **No more false good news:** Admin said "Published", "Comic created" or "Synced changes" even when the save had failed. Now it only says so when it's true, and the sync label shows a save that was stopped.
  - **The sync label** no longer says "Last sync failed" when only the RSS feed or link preview was refused.
  - **RSS feed:** if the upload helper refuses `feed.xml`, the feed moves to `rss.xml`, the name the original LBM uses. The footer link follows.
  - **Shrink images** only lists your old pictures as safe to delete once your posts are saved with the new ones.
  - **Run all safe cleanups** no longer removes pictures stored inside posts, and **Strip inline images** asks first.
  - If you update by hand, upload `js/logic.js` and `js/admin.js`, then `index.html`. · [#45](https://github.com/Neerg18/lbm/pull/45)
- **Hotfix (Dec 23): Featured shows the sketch and the finished piece.** When a post with a sketch fills the big panel on Home, the picture fades from the finished piece to the sketch and back, then the page moves on to the next piece as before. It's a soft fade in place, with no slide, and it works for every post that has a sketch, old and new. Posts without one look the same as before, and so does the slider inside a post. Visitors who ask for less motion just see the finished piece. If you update by hand, upload `css/style.css`, `js/logic.js` and `js/admin.js`, then `index.html`. · [#46](https://github.com/Neerg18/lbm/pull/46)
- **Hotfix (Dec 23): more room in Featured on phones.** Phones now show three panels, the big one and two under it, so each picture is easier to see. All five featured pieces still take their turn. Computers and tablets keep five panels. If you update by hand, upload `css/style.css` and `js/logic.js`, then `index.html`. · [#47](https://github.com/Neerg18/lbm/pull/47)
- **Hotfix (Dec 26): new Art of Today designs.** Seven designs are gone (Botanical, Cinema, Calligraphy, Magazine, Caption strip, Editorial and Award band), and two of the three that stay are redrawn:
  - **Tabloid:** the headline runs across the whole poster in slanted rows, with your piece on top, the date on a star-shaped sticker, and a black band with the title and button.
  - **Calendar:** the day's number fills the poster with your art inside it, and the whole piece is taped on next to it as a print.
  - **Chapter frame** is the same as before.
  - Both new posters show your piece whole and in color (only very long or very wide pictures get white edges), fill the screen better on phones, and have their own entrance and exit.
  - **Your settings carry over:** the colors, headline, message and timing stay. If you had picked a design that's gone, Tabloid shows instead.
  - If you update by hand, upload `css/aotd.css`, `css/admin.css`, `js/aotd.js`, `js/admin.js` and `js/logic.js`, then `index.html`. · [#48](https://github.com/Neerg18/lbm/pull/48)
- **Hotfix (Dec 26): Art of Today matches the art.** Each poster now takes its color from the piece it shows: a second color that's in the art, or the opposite of its main color if it only has one. The Tabloid's red headline and the Calendar's tape follow too, and the words always stay easy to read.
  - **In Admin → Site info → Art of Today**, the color menu under each design starts on **Match art**. You can still pick one color that always stays. Colors picked before this update start over on Match art.
  - Black and white art, and pictures from another website, get the design's usual colors.
  - If you update by hand, upload `css/aotd.css`, `css/admin.css`, `js/aotd.js`, `js/admin.js` and `js/logic.js`, then `index.html`. · [#49](https://github.com/Neerg18/lbm/pull/49)

## 7.0.28 · 2026-12-23
**Featured is now a comic page** · [#40](https://github.com/Neerg18/lbm/pull/40) · [code](https://github.com/Neerg18/lbm/tree/d61ab45)
- **New look for Featured on Home:** the dark frame with the crosshair is gone. Your featured pieces now share one comic page with slanted panels: the featured one fills the big panel, with its title, board, date and likes in a yellow caption box, and a red **New** burst if you posted it in the last two weeks.
- **Pick a piece:** click a small panel and it glides into the big one while the others move round. Click the big panel, or **View piece**, to open the post. It still moves to the next piece every 7 seconds, and now it waits while the mouse is on it. Visitors who ask for less motion don't get the automatic turning.
- **Any number of pieces:** there are page layouts for one, two, three, four and five pieces, and phones have a taller page with the small panels along the bottom.
- **Same settings:** **Admin → Site info → Featured posts on Home** works as before (newest work, most liked, pinned posts only, or hidden), and pieces you blur as NSFW are still left out.
- **Checked:** every other page was compared with 7.0.27 element by element, on a computer and a phone, and nothing else changed.
- **Updating by hand:** upload `css/style.css` and `js/logic.js`, then `index.html`. Installing a new `index.html` resets your link preview, and the next time you open Admin it puts it back by itself.
- **Hotfix (Dec 23): Sync everything only sends what changed.** Admin could say "3 of 4 files didn't sync" when your site was already up to date, because it sent all four files every time and counted any the upload helper turned down as a failure. Now a file whose copy on your site already matches isn't sent again, one that fails gets a second try after a few seconds, and if it still fails, the message names the file and says why. It also no longer undoes likes and comments visitors add while you have Admin open. Only `js/admin.js` changed.

## 7.0.27 · 2026-11-21
**A "Working on" card and comic countdowns** · [#38](https://github.com/Neerg18/lbm/pull/38) · [code](https://github.com/Neerg18/lbm/tree/b7bb626)
- **Working on:** a card on Home with a peek at what you're drawing now. Your work in progress is taped on like a polaroid, shown as a peek hole in a blurred picture, all blurred, a close-up of one spot, or pixelated. Next to it are what it is, a line about it, the stage it's at (Sketch, Lines, Colors, Shading, Done) and a block meter like the loading screen's, with "Updated 2 days ago". It can be a wide card under your banner or a small card in the bar at the bottom of Home, next to the comics and commissions cards. When you pick the finished post, the card turns green with a Finished! stamp and a **See it** button.
- **Setting it up:** in the new **Admin → Site info → Working on** section: switch it on, pick where it shows, pick the picture (from your posts or upload it), choose how much to show, and click the preview to choose the spot the peek hole or close-up shows. Then set the title, line, stage and progress, and save. Admin makes the teaser picture and uploads only that (`img/wip/teaser.webp`), so a picture you upload there never leaves your computer.
- **Comic countdown:** in **Admin → Comics → Edit**, set the date and time of a comic's next page. The comic then counts down with a little ticking clock:
  - a "New page in 2d 14h" sticker and a "Next page" figure on its card on the Comics page;
  - "New page in 2 days" in its header and a Coming soon tile after its last page;
  - a live days / hours / minutes / seconds countdown at the end of Scroll mode, and a "Next page in…" line on the last page in the other modes;
  - a line in the comics bar on Home.
- **The countdown takes care of itself:** each visitor sees the time in their own time zone, and the countdown goes away by itself when the time comes, or as soon as you add the page.
- **Checked:** every page was compared against 7.0.26 element by element on a computer and a phone. Visitors see no change until you switch these on, and in Admin only the new fields differ.
- **Updating by hand:** upload `css/style.css`, `css/admin.css`, `js/logic.js` and `js/admin.js`, then `index.html`. Installing a new `index.html` resets your link preview, and the next time you open Admin it puts it back by itself.
- **Hotfix (Nov 22): set the next page while posting.** The **New comic** form and the **Add pages** window in **Admin → Comics** now have the same **Next page** date and time as the comic's edit form. Posting a new comic or new pages with a date starts a countdown to the page after them, so there's no need to open Edit afterwards. A time already past is caught before anything uploads. Leaving it empty when you add pages lets the old countdown end by itself as usual. Only `js/admin.js` changed; press Ctrl+F5 once if the fields don't show yet. · [#39](https://github.com/Neerg18/lbm/pull/39)

## 7.0.26 · 2026-11-20
**Notes and comments on comic pages, and panel by panel reading** · [#34](https://github.com/Neerg18/lbm/pull/34) · [code](https://github.com/Neerg18/lbm/tree/f13e8ec)
- **Notes and comments on comic pages:** each comic page can carry a short author's note, and every page has its own comments. The reader has a new speech-bubble button at the top showing the page's comment count; it opens a panel beside the page on computers, or a sheet from the bottom on phones, with the page's note, its comments, replies and a comment box. A note also shows as a small strip under the page. In Scroll mode, each page has its note and a comment link under it. Write notes in **Admin → Comics → Edit**: each page has a feather button. Comments stay with their page when you reorder pages, and replacing a page's picture keeps its comments.
- **Panel by panel:** a new **Panels** reading mode zooms in on one panel at a time and glides to the next, like a guided view, on phones and computers alike. Tap or click the right half (or press → or the space bar) for the next panel, the left half to go back, and **Whole page** zooms out. Reaching a new page shows the whole page for a moment first, then zooms to the first panel; visitors who ask for less motion get plain cuts. The button only appears on comics that have panels marked. To mark them, open **Admin → Comics → Edit** and press the feather button on a page: drag on the page to draw a box around each panel (you can start on top of another one), click a panel to select it, drag its number to move it or its corner to resize it, and use **Read earlier** and **Read later** to change the order. You can also set a comic to read right to left, and pick **Panel by panel** as the mode it opens in.
- **Panels of any shape:** for slanted or odd-shaped panels, select a panel and press **Make it a shape**, then drag its corners onto the panel's edges. The **+** on each edge adds a corner, **Remove corner** takes the selected one away, and **Make it a box** turns it back. When reading, only the shape lights up, so the corners of the panels around it stay dimmed.
- **Find panels:** finds panels for you on pages with straight gaps between them, even very thin ones (**Find panels on every page** does the whole comic). Slanted borders, art that crosses the borders, and full-page art are left for you to draw, so check what it found.
- **Small phones:** the reader's top bar has one more button, so on phones 420 pixels wide or less the comic's title steps aside to give every button room.
- **Updating by hand:** upload `css/style.css`, `css/admin.css`, `js/logic.js` and `js/admin.js`, then `index.html`. Installing a new `index.html` resets your link preview, and the next time you open Admin it puts it back by itself.
- **Hotfix (Nov 20): smoother panels on phones, and a full-screen panel editor.** Reading panel by panel on a phone could stutter or flash, mostly moving to a big panel and back on large pages: the whole picture was laid out at its full size (thousands of pixels across) and shrunk while it moved, and the dimming around the panel was redrawn on every frame, so it could fall behind the picture. Now the picture is laid out only as big as that page's closest panel needs (the same sharpness on screen, about a sixteenth of the work on a phone), the dimming glides exactly like the picture, and a new page appears once it's ready to draw. The page editor in **Admin → Comics → Edit** has a **Full screen** button (remembered on that device) and zoom: **−**, **Fit** and **+** up to 500%, or Ctrl + mouse wheel, with the page scrolling in its frame, so touching panels are easy to tell apart. Unselected panels are a lighter tint, so the art shows through. `css/style.css`, `css/admin.css`, `js/logic.js` and `js/admin.js` changed; press Ctrl+F5 once if the old version still shows. · [#35](https://github.com/Neerg18/lbm/pull/35)
- **Hotfix (Nov 20): no thin lines around the panel.** After the hotfix above, reading panel by panel on a phone could show faint light lines running across the screen along the top and bottom of the panel. The dimming was made of see-through pieces that met edge to edge, and where they met, phone screens drew a lighter line. The pieces are now solid and overlap, and are made see-through together, so they join cleanly. Only `css/style.css` and `js/logic.js` changed; press Ctrl+F5 once (or close and reopen the tab on a phone) if the lines still show. · [#36](https://github.com/Neerg18/lbm/pull/36)
- **Hotfix (Nov 21): the mouse wheel steps through panels.** Reading panel by panel on a computer, scrolling the mouse wheel down goes to the next panel and up goes back, one panel per notch (or per flick on a trackpad, whose drift afterwards is ignored). Past the last panel it goes on to the next page, and at the very end of the comic it stops instead of closing the comic. Ctrl + wheel still zooms the browser, and the other reading modes are unchanged. Only `js/logic.js` changed; press Ctrl+F5 once if it doesn't work yet. · [#37](https://github.com/Neerg18/lbm/pull/37)

## 7.0.25 · 2026-11-12
**A lighter site for visitors, and a new loading screen** · [#33](https://github.com/Neerg18/lbm/pull/33) · [code](https://github.com/Neerg18/lbm/tree/5763cba)
- **Visitors download about a third less:** the whole Admin dashboard and the Art of Today pop-up's ten designs used to be sent to every visitor on every visit. Now the dashboard only loads when Admin opens, and the pop-up only on a visit where it's due to show. What a visitor downloads before the site appears went from about 620 KB to about 420 KB (`index.html` 99 → 36 KB, `style.css` 207 → 132 KB, `logic.js` 274 → 213 KB). Nothing looks or works differently: every page, every Admin tab and all ten pop-up designs were compared against 7.0.24 element by element, on a computer and a phone.
- **New loading screen:** the loading bar is now a small retro window, `loading.exe`, to go with the age check's `verify.exe`: a big counter, a bar of 20 blocks that light up one at a time, and a line each for your settings, artwork, comics, and likes and comments that turns to **OK** as it arrives. It uses your site's colors in both themes. As before, it shows to first-time visitors, and again after 30 days.
- **Three new files:** `css/admin.css` (the admin tools' styles), and `css/aotd.css` and `js/aotd.js` (the Art of Today pop-up). `admin.js` now also holds the dashboard itself, so most future Admin changes won't need a new `index.html`.
- **Tidier code:** one shared "load this when it's needed" helper replaced three copies, and code only Admin uses moved out of `logic.js` into `admin.js`.
- **Updating by hand:** upload the `css` and `js` folders, then `index.html`. Installing a new `index.html` resets your link preview, and the next time you open Admin it puts it back by itself.

## 7.0.24 · 2026-11-05
**Reading modes, sketch slider, Characters and Series** · [#28](https://github.com/Neerg18/lbm/pull/28) · [code](https://github.com/Neerg18/lbm/tree/c88d468)
- **Comic reading modes:** the comic reader has **Page**, **Scroll** and **Two pages** buttons at the top. Scroll stacks every page, up to 1100 pixels wide so the words stay readable, and remembers where you stopped. Two pages shows pages side by side like an open book (the cover sits on its own on the right) and turns the page with a flip animation; it needs a wide screen, so phones stay on one page, and visitors who ask for less motion get a plain page change. Each visitor's choice is saved per comic. In **Admin → Comics** you can set the mode a comic opens in, for new comics and in each comic's edit form.
- **Sketch to finished:** New post and the post editor have a **Sketch** field. A post with a sketch shows a slider on its first picture: drag the line, or tap Sketch, Half or Finished. You can choose whether it starts on the sketch, the middle or the finished piece. Tiles and polaroids get a small "Sketch" badge.
- **Characters page:** a new **Admin → Characters** tab. Each character has a name, a one-line description, a bio (Markdown works), a reference picture, three colors (filled in from the reference picture, change any of them), "First drawn" and "Appears in", and the tag that links their art. The Characters page shows a paper card for each, and each character's page shows their profile, who they're often drawn with and every piece with their tag. The menu link stays hidden until you add a character.
- **Series:** a new **Admin → Series** tab. Pick pieces by tapping their pictures, put them in order, and add a title and description. Series show as cards at the top of the Gallery, open into polaroids marked Part 01, 02 and so on, and a post in a series says "Part 2 of 4" with links to the parts around it.
- **Updating by hand:** upload `css/style.css`, `js/logic.js` and `js/admin.js`, then `index.html`. Installing a new `index.html` resets your link preview, and the next time you open Admin it puts it back by itself.
- **Hotfix (Nov 5): series cards keep their picture shape.** A series card on its own stretched across the whole row and squashed its three pictures into wide strips. It's now drawn like the **All media** card: the title on the left and the pictures fanned across the right half (under the title on phones). Two series sit side by side like your other boards; with an odd number, the first one is the wide one. `css/style.css` and `js/logic.js` changed. · [#29](https://github.com/Neerg18/lbm/pull/29) · [#30](https://github.com/Neerg18/lbm/pull/30)
- **Hotfix (Nov 5): the sketch slider opens full size.** Opening a post with a sketch could show the slider as a tiny box in the middle of the screen, until you went to another post and back. It happened when your browser already had the pictures saved: the slider was measured just before the post window opened, while it had no size yet. Now it measures again as soon as the window opens (and whenever the browser window changes size). Only `js/logic.js` changed. · [#31](https://github.com/Neerg18/lbm/pull/31)
- **Hotfix (Nov 6): your colors on every Commissions design.** Each tier's color from Admin › Commissions now shows on **Rounded panels**, **Poster frame** and **Character strips**, not just the original taped poster, with dark or white words on it, whichever reads better. On those three designs the poster's **Ink** is the page background, **Paper** colors the terms box and the **Status color** colors the open dot; the corner tape only shows on the original poster. Also fixed: on Rounded panels the yellow and red tiers' words were white and hard to read, and on the original poster **Let the art pop out of its frame** now only pops out cut-out art with a see-through background, so a picture with a solid background stays in its frame instead of spilling over the tier's name and notes. `css/comm.css`, `js/comm.js`, `js/logic.js` and `js/admin.js` changed. · [#32](https://github.com/Neerg18/lbm/pull/32)

## 7.0.23 · 2026-11-02
**Comic folders box removed** · [#26](https://github.com/Neerg18/lbm/pull/26) · [code](https://github.com/Neerg18/lbm/tree/96718f1)
- **Done with the move:** every comic now lives in its own folder, so the **Comic folders** box and its **Move into folders** button are gone from Admin › Comics. New comics, added pages and swapped pages still go into the comic's own folder automatically.
- **Updating by hand:** upload `index.html`, `css/style.css`, `js/logic.js` and `js/admin.js`. Installing a new `index.html` resets your link preview, so press **Update link preview** in Site info afterwards.
- **Hotfix (Nov 2): the link preview survives updates.** Installing a new `index.html` still resets the link preview, but the next time you open Admin it puts your saved preview back by itself and says so. No more pressing **Update link preview** after every update. It reuses the preview pictures already on your site, so nothing is redrawn. Only `js/admin.js` changed. · [#27](https://github.com/Neerg18/lbm/pull/27)

## 7.0.22 · 2026-11-02
**Comic folders** · [#24](https://github.com/Neerg18/lbm/pull/24) · [code](https://github.com/Neerg18/lbm/tree/5460ac3)
- **Each comic gets its own folder:** a new comic's pages now upload into a folder named after it inside `img/comics/`, like `img/comics/space-cats/` for "Space Cats", with their small copies in `img/comics/space-cats/p/`. Pages you add or swap later go into the same folder, even if you rename the comic.
- **Move your older comics:** Admin › Comics has a new **Comic folders** box. **Move into folders** copies each older comic's pages (and their small copies) into its own folder and switches the comic over. Nothing is lost if it stops partway: the old files stay on Neocities until you delete them, and the box lists them. The list clears itself once they're gone.
- **Updating by hand:** upload `index.html`, `css/style.css`, `js/logic.js` and `js/admin.js`. Installing a new `index.html` resets your link preview, so press **Update link preview** in Site info afterwards.
- **Hotfix (Nov 2):** folder names drop apostrophes, so "Girl's Night" goes in `img/comics/girls-night/` instead of `girl-s-night/`. A comic already in a dashed folder shows up in the **Comic folders** box, and **Move into folders** moves it to the new name. The box also never moves a page that sits in another comic's folder (like a cover borrowed from it), and switches only each comic's own pages, never another comic's, a post's or your settings. Only `js/admin.js` changed. · [#25](https://github.com/Neerg18/lbm/pull/25)

## 7.0.21 · 2026-11-01
**Code files in folders** · [#22](https://github.com/Neerg18/lbm/pull/22) · [code](https://github.com/Neerg18/lbm/tree/a6856f6)
- **Tidier Neocities files:** the style files are now in a `css` folder and the code files in a `js` folder. Your main folder keeps `index.html`, your data files (`system.js`, `posts.js`, `comics.js`, `interactions.js`), `feed.xml` and the `fonts` and `img` folders. Your data files didn't move.
- **Updating by hand:** upload the new `css` and `js` folders first, then `index.html`, then delete the old code files from your main folder (see the README). Installing a new `index.html` resets your link preview, so press **Update link preview** in Site info afterwards.
- **Hotfix (Nov 2):** on phones and tablets, the **Rounded panels** Commissions design no longer stacks words on top of each other. "Pick a tier" and the "From" price circle sit side by side, tier names stay in one piece (no more "CO / LOR"), the spots labels stay on one line, and the third tier's price and note sit on the red instead of over its picture. Computers look the same. Only `css/comm.css` changed. · [#23](https://github.com/Neerg18/lbm/pull/23)

## 7.0.20 · 2026-10-31
**Pick a design for your Commissions page, with a page for each tier, add-ons, terms and spots** · [#20](https://github.com/Neerg18/lbm/pull/20) · [code](https://github.com/Neerg18/lbm/tree/0d86b22)
- **Page design:** in **Commissions → Page design**, choose your original taped poster or one of three new designs: **Rounded panels**, **Poster frame** or **Character strips**. Your page stays the same until you pick one and press Save. The new designs only load when picked, so the original stays as quick as before.
- **A page for each tier:** in the new designs the main page shows only your tiers. Picking one opens its own page with what's included, your add-ons with − and + buttons and a running total, your terms of service, and the request button.
- **Spots:** give each tier a number of **Spots** and how many are **Filled**. Visitors see "2 of 3 spots left", and when every spot is filled the tier says "Full right now" and its request button turns off.
- **Add-ons:** list extras like an extra character with their price. A tier's page adds them to the total.
- **Terms of service in sections:** write your terms as sections, like Ordering or Payment, that open and close on the page, plus **Will draw** and **Won't draw** lists (Won't draw shows in red). The original poster shows them too. You can ask buyers to tick "I've read the terms" before the request button works.
- **Two new files:** if you upload every file yourself, add `comm.js` and `comm.css`.
- **Hotfix (Nov 1):** after a save worked, Admin showed "Settings synced" and then, wrongly, "Couldn't sync system.js" (or comics.js). Your saves were going through, and now only the "synced" message shows. A save that really fails still shows the error. Only `logic.js` changed. · [#21](https://github.com/Neerg18/lbm/pull/21)

## 7.0.19 · 2026-10-31
**Backup reminder and tidier terms** · [#20](https://github.com/Neerg18/lbm/pull/20) · [code](https://github.com/Neerg18/lbm/tree/0d86b22)
- **Backup reminder:** your posts, comics, likes and settings live only in a few files on Neocities, so Admin now reminds you to press **Back up** when your last backup from that computer or phone is two weeks old, or you haven't made one there yet. **Back up now** saves everything in one click, and **Remind me in a week** puts it off.
- **Commissions terms:** a short terms box (a line or two) now reads as one column, instead of splitting a sentence across two columns. Longer terms still use two columns on wide screens.

## 7.0.18 · 2026-10-31
**Scheduled posts, steady boards, picture descriptions, an RSS feed and more** · [#20](https://github.com/Neerg18/lbm/pull/20) · [code](https://github.com/Neerg18/lbm/tree/0d86b22)
- **Schedule posts:** in New post, tick **Schedule it to go up later** and pick a date and time. Until then only you can see the post (in **Posts**, marked "Goes up …"). Visitors don't see it anywhere, even with a direct link, and it appears on its own at that time, as your newest piece. To change the time or put it up now, use Edit. The post sits in your site's data file until then, so someone digging through that file could find it early.
- **Boards don't jump:** Admin remembers each picture's shape when you upload it, so boards keep the right space for every picture while it loads. For pictures you posted before, press **Clean up → Make small previews** again; it saves their shapes too (quickly, from the small copies).
- **Picture descriptions:** New post and Edit have an optional description box. People who use screen readers hear it instead of the caption.
- **RSS feed:** your site keeps a `feed.xml` with your 20 newest posts, updated when you save a post, so people can follow you in a feed reader. Your footer links to it. You can turn it off in **Site info → Search and sharing**.
- **Clearer tab titles:** the browser tab shows where you are, like "Gallery · NEERG", a board's name, or the piece you're looking at.
- **Theme for first-time visitors:** in **Site info → Visitors**, choose dark, light, or match their phone or computer. Visitors can still switch with the sun/moon button, and their choice sticks.

## 7.0.17 · 2026-10-30
**Faster pictures, big boards in batches, and link previews** · [#19](https://github.com/Neerg18/lbm/pull/19) · [code](https://github.com/Neerg18/lbm/tree/2618be4)
- **Small previews:** every picture you upload now also gets a small copy, about a quarter of the size. Cards, Recent works, boards, sliders, comic covers and profile pictures show the small copy, so pages load much faster. Opening a piece still shows the full picture. For pictures you posted before, press **Clean up → Make small previews** once. If a small copy is ever missing, the full picture shows instead.
- **Boards in batches:** big boards show 48 pictures at a time, with a **Show more** button for the rest. The pictures already on screen stay where they are.
- **Link previews and tab icon:** in **Site info → Search and sharing**, choose the picture that shows when someone shares a link to your site (Discord, Bluesky, X, text messages) and the little icon in the browser tab. A mock-up shows how both will look. **Update link preview** puts them on your site. If your site doesn't let Admin change `index.html`, it gives you the finished file to upload in your Neocities dashboard. Installing a NEERG update resets the link preview, and the dashboard reminds you to put it back.

## 7.0.16 · 2026-10-25
**Smoother hovering and a lighter home page** · [#18](https://github.com/Neerg18/lbm/pull/18) · [code](https://github.com/Neerg18/lbm/tree/9aabc06)
- Pointing at Gallery boards, Comics and the pictures inside a board no longer makes the page stutter. The cards and pictures still lift, tilt and cast a shadow the same way, but the computer now moves them in one piece instead of redrawing them for every frame. In tests that cut the drawing work by about 8 times on Gallery boards and by over 100 times inside a board.
- The moving grid lines and the scanning light in the home page's featured frame work the same way now. The home page uses about a tenth of the drawing work it did while you're just looking at it.
- Nothing looks different.

## 7.0.15 · 2026-10-25
**Make a site by uploading one file** · [#17](https://github.com/Neerg18/lbm/pull/17) · [code](https://github.com/Neerg18/lbm/tree/ba08794)
- Anyone making their own NEERG site can now upload just one file, `one-file/index.html`, instead of 8 files and a folder. The rest of the code loads from this GitHub through jsDelivr, a free service that serves code to websites. Their posts, comics, pictures and settings still live on their own site.
- To update a one-file site, upload the newest `one-file/index.html` over the old one. Until then it stays on the version it has.
- Sites that upload every file, like this one, work exactly as before.

## 7.0.14 · 2026-10-25
**New home page** · [#16](https://github.com/Neerg18/lbm/pull/16) · [code](https://github.com/Neerg18/lbm/tree/9e6ddb9)
- **Featured frame:** the top of the home page is now a dark animated screen that shows one featured piece at a time. The title scrolls along the edges, the picture floats, and a crosshair spins over it. It moves to the next piece every 7 seconds, with a timer bar and up/down arrows to flip through by hand.
- **Side sliders:** tall picture strips run beside Recent works, from the top of the list down to the comics bar. They show one picture at a time and then slide to the next. Laptops show only the right strip. Phones show one sideways strip under the comics bar.
- **Customize the sliders in Admin:** under Home page → Side sliders you choose where they show (both sides, left, right or off), what they show (random art, newest art, pieces you pick, comics, your own pictures with links, or a mix of art, comics and a Commissions ad), how many seconds each picture stays, and which way they slide. A live preview shows the result.
- **Comics bar:** the comic you're reading (or the newest one) and the Commissions link now sit together in one bar under Recent works.
- Recent works cards show their number, tag and date, and the old paper-style home pieces were removed.
- Your header banner, profile picture and nav bar stay as they were.

## 7.0.13 · 2026-10-24
**Long titles shrink to fit** · [#15](https://github.com/Neerg18/lbm/pull/15) · [code](https://github.com/Neerg18/lbm/tree/043592c)
- Long board and comic names like "Animation" or "Commissions" get smaller until each word fits on one line, instead of breaking in the middle ("Animati / on"). Short names keep their full size. This works on every screen size, and again when the window is resized.

## 7.0.12 · 2026-10-24
**No shine on Gallery boards and comics** · [#14](https://github.com/Neerg18/lbm/pull/14) · [code](https://github.com/Neerg18/lbm/tree/7d5590b)
- The glass shine no longer sweeps over Gallery boards and comic cards when you point at them. Commission tier pictures still have it.

## 7.0.11 · 2026-10-24
**Comic pages fan out on computers like on phones** · [#13](https://github.com/Neerg18/lbm/pull/13) · [code](https://github.com/Neerg18/lbm/tree/6528654)
- On computers, the page previews on the top Comics card now bunch up in an overlapping fan at the card's right end, the way they look on phones, instead of spreading across the card.

## 7.0.10 · 2026-10-24
**Random board previews, upright comic pages** · [#12](https://github.com/Neerg18/lbm/pull/12) · [code](https://github.com/Neerg18/lbm/tree/f9cb831)
- Each Gallery board's preview shows three pictures picked at random from that board instead of the newest ones. You get a new mix on every visit, and boards skip pictures another board already shows, so boards that share posts still look different.
- The top card on the Comics page shows its page previews standing upright like pages, instead of in wide frames.

## 7.0.9 · 2026-10-15
**About covers fill wide screens** · [#9](https://github.com/Neerg18/lbm/pull/9), [#10](https://github.com/Neerg18/lbm/pull/10) · [code](https://github.com/Neerg18/lbm/tree/d0b1f94)
- On screens wider than a laptop, the About cover grows like a poster, up to twice its size, instead of leaving empty space on both sides. The picture effects stay lined up.
- Every update now has a version number, shown in the code, in the footer and in this changelog.

## 7.0.8 · 2026-10-15
**Browsers pick up updates** · [#8](https://github.com/Neerg18/lbm/pull/8) · [code](https://github.com/Neerg18/lbm/tree/c654d82)
- `style.css` and `logic.js` are linked with a `?v=` tag, so visitors get the new files right after an update instead of an old saved copy.

## 7.0.7 · 2026-10-15
**About covers you pick in Admin** · [#7](https://github.com/Neerg18/lbm/pull/7) · [code](https://github.com/Neerg18/lbm/tree/af84e58)
- About is drawn as a magazine cover in one of three designs, picked under **Admin › Site info › About page**:
  - **Broadcast:** a VHS screen and TV listings
  - **Mixtape:** a cassette label, a tape deck and a shelf of tapes
  - **Spectrum:** a rainbow label poster with your posts as tour dates
- The pictures get WebGL effects from VFX-JS: VHS wobble, pixel art, halftone print and a slit-scan entrance.
- The sky scene (sun, moon, sea and train) is gone.
- The admin tools load only when Admin opens, so visitors download about 70 KB less on every page.

## 7.0.6 · 2026-10-14
**Gallery and Comics follow the theme** · [#6](https://github.com/Neerg18/lbm/pull/6) · [code](https://github.com/Neerg18/lbm/tree/5015c6c)
- The Gallery and Comics pages take their colors from your palette in light and dark mode. The rainbow "Gallery" title square keeps its own colors.

## 7.0.5 · 2026-10-14
**11 more color presets** · [#5](https://github.com/Neerg18/lbm/pull/5) · [code](https://github.com/Neerg18/lbm/tree/4f34904)
- 11 new ready-made palettes for dark and light mode in **Admin › Colors & style**, for 18 in each mode.

## 7.0.4 · 2026-10-13
**About sky** · [#4](https://github.com/Neerg18/lbm/pull/4) · [code](https://github.com/Neerg18/lbm/tree/59a2ec1)
- About opened on a live cartoon sky over the sea. It was replaced by the covers in 7.0.7.

## 7.0.3 · 2026-10-13
**Speed and safety pass** · [#3](https://github.com/Neerg18/lbm/pull/3) · [code](https://github.com/Neerg18/lbm/tree/e690cf5)
- The icons and the Markdown reader load from the site itself, and the gallery loads pictures only as they come near the screen.
- Saving pauses if one of your data files didn't load, so a hiccup can never overwrite your posts, comics or settings.

## 7.0.2 · 2026-10-10
**Glass shine and phone menu** · [#2](https://github.com/Neerg18/lbm/pull/2) · [code](https://github.com/Neerg18/lbm/tree/30681ab)
- A glass glare passes over gallery boards, comics and commission tiers.
- The phone menu slides in with staggered links.

## 7.0.1 · 2026-10-10
**Hold-to-delete and tooltips** · [#1](https://github.com/Neerg18/lbm/pull/1) · [code](https://github.com/Neerg18/lbm/tree/0328026)
- Deleting in Admin asks you to hold the button.
- Icon buttons show a small label when you point at them.

## 7.0 · 2026-10-10
[code](https://github.com/Neerg18/lbm/tree/91cb4dc) · The starting point for these numbers: NEERG 7 with the Art of Today pop-up, the zine Gallery and Comics, the Commissions poster page and WebP uploads.
