/*
 NEERG 7.0.29 · aotd.js
 Art of Today: a pop-up with one piece from the archive, once a day per visitor.
 Three designs. Each one is drawn by a function below that returns its HTML; aotd.css lays it out as a wide
 poster on computers and a tall one on phones, and gives it its own entrance and exit.
 logic.js loads this file and aotd.css on a day the pop-up is due, and with Admin (for its settings and
 previews), so other visits never download them. It shares logic.js's helpers and state.
*/
'use strict';

// `fonts` is the Google Fonts query a design needs (loaded only when it's shown), `check` the faces to wait for,
// `colors` the fixed colors offered in Admin next to Match art (the first one stands in for art without colors),
// `ink` how far a matched color has to stand out from black text
const AOTD_DESIGNS = [
    { id: 'chapter', name: 'Chapter frame', fonts: 'family=Archivo+Black&family=Permanent+Marker', check: ['40px "Permanent Marker"', '20px "Archivo Black"'], colors: ['Frame', [['#F4A6C8', 'Pink'], ['#F2C230', 'Yellow'], ['#9ED6C8', 'Mint'], ['#C9A7F5', 'Lilac']]], ink: 7 },
    { id: 'tabloid', name: 'Tabloid', fonts: '', check: ['40px Anton'], colors: ['Paper', [['#FFE53B', 'Yellow'], ['#FF8CC6', 'Pink'], ['#7FD3F7', 'Blue'], ['#F3EBDD', 'Cream']]], ink: 8 },
    { id: 'calendar', name: 'Calendar', fonts: 'family=Archivo+Black&family=Caveat:wght@700', check: ['20px "Archivo Black"', '700 40px Caveat'], colors: ['Accent', [['#8B6CF6', 'Violet'], ['#E5483A', 'Red'], ['#8FD19E', 'Green']]], ink: 5.5 }
];
const AOTD_DEFAULTS = { mode: 'random', off: [], design: 'tabloid', art: 'all', board: '', post: '', skipNsfw: true, headline: 'Art of Today', message: 'One piece a day, picked just for you.', delay: 2, anim: 'design', phones: true, inks: {} };
const AOTD_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const AOTD_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const AOTD_ARROW = '<svg class="aotd-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

function aotdSettings(cfg = currentConfig) {
    const s = Object.assign({}, AOTD_DEFAULTS, cfg.aotd || {});
    // Settings saved before the end of 2026 can name designs that are gone, or leave out all the ones that stayed
    s.off = Array.isArray(s.off) ? s.off.filter(aotdDesign) : [];
    if (s.off.length >= AOTD_DESIGNS.length) s.off = [];
    if (!aotdDesign(s.design)) s.design = AOTD_DEFAULTS.design;
    // Fixed colors picked in Admin, by design. The others match the art. (`colors` is from before Match art)
    s.inks = Object.assign({}, s.inks);
    delete s.colors;
    s.delay = [1, 2, 5].includes(Number(s.delay)) ? Number(s.delay) : 2;
    if (!['design', 'fade', 'none'].includes(s.anim)) s.anim = 'design';
    return s;
}
function aotdDesign(id) { return AOTD_DESIGNS.find(d => d.id === id) || null; }
function aotdFixed(design, s) { return design.colors[1].map(c => c[0]).find(c => c === s.inks[design.id]) || ''; }
/* Match art. The poster takes a color that goes with the picture but isn't its main one, so the art stands out:
   the picture's own second color, or the opposite of its main color if it only has one. The red headline and the
   yellow tape take the main color. Art without colors, or from another website, gets the design's own colors */
function aotdColors(design, s, url) {
    const fixed = aotdFixed(design, s), pic = aotdPics.get(url), tint = !fixed && pic && pic.tint;
    if (!tint) return { ink: fixed || design.colors[1][0][0], pop: '#E5202B', tape: '#FFE53B' };
    const [h, sat] = hexToHsl(tint.a), [h2, sat2] = hexToHsl(tint.b), own = Math.abs((h2 - h + 540) % 360 - 180) >= 45;
    // Yellow is the painter's opposite of purple. The one on a screen's color wheel is a murky lime
    const facing = (h + 180) % 360, hue = own ? h2 : facing > 58 && facing < 115 ? 52 : facing;
    // Goes lighter or darker until the color reads well
    const shade = (hue, sat, l, step, reads) => { let c = hslToHex(hue, sat, l); while (!reads(c) && l > 6 && l < 95) c = hslToHex(hue, sat, l += step); return c; };
    // Bright greens glare, so those stay softer
    const ink = shade(hue, hue > 95 && hue < 170 ? clamp(sat2, 40, 52) : own ? clamp(sat2, 80, 95) : 85, 56, 2, c => contrastRatio(c, '#111111') >= design.ink);
    // Dark yellow and orange are mud: orange art gets a red headline, and yellow art a dark shade of the poster's color
    const deep = x => x > 18 && x < 45 ? 10 : x >= 45 && x < 100 ? 0 : x || 360;
    return {
        ink,
        pop: shade(deep(h) || deep(hue) || 350, clamp(sat, 72, 92), 48, -2, c => contrastRatio(c, ink) >= 3),
        tape: shade(h, clamp(sat, 78, 100), 60, 2, c => contrastRatio(c, '#111111') >= 9)
    };
}
function aotdPaint(el, c) { for (const k in c) el.style.setProperty('--aotd-' + k, c[k]); }
function aotdDayNumber() {
    const d = new Date();
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}
// Everyone gets the same design on the same day. The designs take turns in a fixed shuffled order, so one never shows twice in a row.
function aotdDesignFor(s) {
    if (s.mode === 'one') return aotdDesign(s.design);
    const list = AOTD_DESIGNS.filter(d => !s.off.includes(d.id));
    let seed = 20261010;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list[aotdDayNumber() % list.length];
}
function aotdAllowed(p, s) { return !!firstImage(p) && !isScheduled(p) && !(s.skipNsfw && isNsfw(p)); }
// Everyone gets the same piece on the same day. Stepping by a large prime walks through every post before repeating.
function aotdPick(s) {
    if (s.art === 'pick') {
        const p = postsCache.find(x => String(x.id) === String(s.post));
        if (p && aotdAllowed(p, s)) return p;
    }
    let pool = postsCache.filter(p => aotdAllowed(p, s));
    if (s.art === 'board' && s.board) {
        const k = s.board.toLowerCase();
        const onBoard = pool.filter(p => postTags(p).some(t => t.toLowerCase() === k));
        if (onBoard.length) pool = onBoard;
    }
    if (!pool.length) return null;
    pool.sort((a, b) => a.id - b.id);
    return pool[(aotdDayNumber() * 7919) % pool.length];
}

/* ─── The three designs ─── */

function aotdData(post, s) {
    const now = new Date(), url = firstImage(post), cap = excerpt(post.content, 60), title = cap || 'Untitled piece';
    const head = String(s.headline || '').trim() || AOTD_DEFAULTS.headline, words = head.split(/\s+/);
    const msg = String(s.message || '').trim();
    // Two halves of about the same length, for the line that runs behind the Tabloid's picture. A single word goes on both sides
    const halves = words.slice(1).map((w, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]);
    const half = halves.sort((a, b) => Math.max(a[0].length, a[1].length) - Math.max(b[0].length, b[1].length))[0] || [head, head];
    return {
        img: esc(url), cssImg: esc('url("' + new URL(url, location.href).href.replace(/["\\\n]/g, encodeURIComponent) + '")'), alt: esc(post.alt || cap ? 'Today\'s artwork: ' + (post.alt || cap) : 'Today\'s artwork'),
        title: esc(title), len: 'style="--len: ' + Math.max(8, title.length) + '"', tag: esc(stampTag(post)), posted: esc(formatDate(post)), no: postNumbers().get(post.id) || '', site: esc(siteName()),
        head: esc(head), lead: esc(words.slice(0, -1).join(' ')), last: esc(words[words.length - 1]), left: esc(half[0]), right: esc(half[1]),
        wall: (esc(head) + ' ').repeat(Math.ceil(44 / head.length) + 1), msg: esc(msg),
        y: now.getFullYear(), dd: String(now.getDate()).padStart(2, '0'), day: now.getDate(), month: AOTD_MONTHS[now.getMonth()], weekday: AOTD_DAYS[now.getDay()],
        week: AOTD_DAYS.map((wd, i) => ({ wd: wd.slice(0, 3), n: new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() + i).getDate(), today: i === now.getDay() })),
        link: 'href="#/post/' + post.id + '" data-action="aotd-view" data-id="' + post.id + '"'
    };
}
const aotdImg = d => '<img src="' + d.img + '" alt="' + d.alt + '" decoding="async">';

const AOTD_RENDER = {
    chapter: d => '<div class="ch-art">' + aotdImg(d) + '</div>'
        + '<a class="ch-view" ' + d.link + '>View post ' + AOTD_ARROW + '</a>'
        + '<div class="ch-tl"><span class="ch-presents">' + d.site + '<br>presents</span><h2 class="ch-title" id="aotd-title">' + (d.lead ? '<span class="aotd-fit aotd-fit2">' + d.lead + '</span>' : '') + '<span class="aotd-fit">' + d.last + '</span></h2></div>'
        + '<div class="ch-bl"><span class="ch-when">' + d.weekday + ',<br>' + d.month + ' ' + d.day + ', ' + d.y + '<br>' + (d.msg || 'Today\'s pick') + '</span>'
        + '<span class="ch-name"><span class="ch-big" ' + d.len + '>' + d.title + '</span><span class="ch-small">' + (d.tag ? d.tag + ' · ' : '') + (d.posted ? 'posted ' + d.posted : 'from the archive') + '</span></span></div>'
        + '<div class="ch-br"><span>Piece</span><span class="ch-no aotd-fit">' + d.no + '</span></div>',

    // The same headline on every line of the wall. The red one is the heading: it splits around the picture on computers
    tabloid: d => '<div class="aotd-stage"><div class="tb-wall">' + '<span class="tb-line" aria-hidden="true">' + Array(9).fill(d.wall).join('</span><span class="tb-line" aria-hidden="true">') + '</span>'
        + '<h2 class="tb-title aotd-fit" id="aotd-title" aria-label="' + d.head + '"><span class="aotd-fit">' + d.left + '</span> <span class="aotd-fit">' + d.right + '</span></h2></div>'
        + '<a class="tb-art" ' + d.link + '>' + aotdImg(d) + '<span class="tb-date"><span><span>' + d.weekday + '</span> <span>' + d.month + '</span> <span>' + d.day + '</span></span></span></a></div>'
        + '<div class="tb-band"><div class="tb-text"><p class="tb-name" ' + d.len + '>' + d.title + '</p>' + (d.msg ? '<p class="tb-msg">' + d.msg + '</p>' : '') + '</div><a class="tb-view" ' + d.link + '>View piece</a></div>',

    calendar: d => '<div class="aotd-stage"><p class="ca-num" role="img" aria-label="' + d.month + ' ' + d.day + '" style="--img: ' + d.cssImg + '"><span>' + d.dd + '</span><span>' + d.dd + '</span></p>'
        + '<span class="ca-mon" aria-hidden="true">' + d.month.slice(0, 3) + (d.month.length > 3 ? '.' : '') + '</span>'
        + '<a class="ca-print" ' + d.link + '>' + aotdImg(d) + '<div class="ca-tape"><h2 class="aotd-fit" id="aotd-title">' + d.head + '</h2></div></a></div>'
        + '<div class="ca-strip"><div class="ca-text"><p class="ca-name" ' + d.len + '>' + d.title + '</p>' + (d.msg ? '<p class="ca-msg">' + d.msg + '</p>' : '') + '</div>'
        + '<div class="ca-week" aria-hidden="true">' + d.week.map(x => '<span' + (x.today ? ' class="is-today"' : '') + '>' + x.wd + '<b>' + x.n + '</b></span>').join('') + '</div>'
        + '<a class="ca-view" ' + d.link + '>View piece</a></div>'
};

/* ─── Showing and closing ─── */

function aotdFonts(design) {
    if (design.fonts && !byId('aotd-font-' + design.id)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet'; link.id = 'aotd-font-' + design.id;
        link.href = 'https://fonts.googleapis.com/css2?' + design.fonts + '&display=swap';
        document.head.appendChild(link);
    }
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    // Give the fonts a moment; if they're slow the pop-up still opens with a stand-in font
    const loaded = new Promise(r => { if (!design.fonts) return r(); const l = byId('aotd-font-' + design.id); if (l.sheet) return r(); l.addEventListener('load', r, { once: true }); l.addEventListener('error', r, { once: true }); })
        .then(() => Promise.all(design.check.map(f => document.fonts.load(f).catch(() => {}))));
    return Promise.race([loaded, wait(2500)]);
}
// Loads the picture ahead of time and remembers its shape (width / height) and its two strongest colors
const aotdPics = new Map();
function aotdStudy(img, url) { if (img.naturalWidth) aotdPics.set(url, { ar: img.naturalWidth / img.naturalHeight, tint: pictureTint(img) }); }
function aotdImage(url) {
    return new Promise(r => { const img = new Image(); img.onload = () => { aotdStudy(img, url); r(); }; img.onerror = r; img.src = url; setTimeout(r, 2500); });
}
function aotdPrepare(design, post) { return Promise.all([aotdFonts(design), aotdImage(firstImage(post))]); }

// Shrinks a headline until it fits its box, for long custom headlines. Headlines marked aotd-fit2 shrink a
// little on one line first, then take a second line if they still don't fit. When the pop-up opens, the
// entrance animations are paused for the measurement.
function aotdFitOne(el) {
    el.style.fontSize = ''; el.style.whiteSpace = ''; el.style.textWrap = '';
    const cs = getComputedStyle(el);
    const base = parseFloat(cs.fontSize);
    const lines = parseInt(cs.getPropertyValue('--fit-lines'), 10) || 1;
    const wide = () => el.scrollWidth > el.clientWidth + 1;
    // Counts the lines the text actually takes (the box itself may have padding or a minimum height)
    const tall = () => {
        const r = document.createRange(); r.selectNodeContents(el);
        const half = parseFloat(getComputedStyle(el).fontSize) / 2, tops = [];
        for (const rc of r.getClientRects()) if (rc.width && !tops.some(t => Math.abs(t - rc.top) < half)) tops.push(rc.top);
        return tops.length > lines;
    };
    let size = base;
    const shrink = (tooBig, floor) => { let n = 0; while (tooBig() && size > base * floor && n++ < 40) { size *= .94; el.style.fontSize = size + 'px'; } };
    if (lines < 2) return shrink(wide, .18);
    el.style.whiteSpace = 'nowrap';
    shrink(wide, .72);
    if (!wide()) return;
    size = base; el.style.fontSize = '';
    el.style.whiteSpace = 'normal'; el.style.textWrap = 'balance';
    shrink(() => wide() || tall(), .3);
}
function aotdFit(opening) {
    const box = byId('aotd');
    if (opening) box.classList.add('aotd-measure');
    $$('#aotd .aotd-fit').forEach(aotdFitOne);
    if (opening) box.classList.remove('aotd-measure');
}
const aotdRefit = debounce(() => { if (Modals.isOpen(byId('aotd'))) aotdFit(); }, 150);

function openAotd(post, design, s, preview) {
    const el = byId('aotd');
    if (!el || Modals.isOpen(el)) return;
    const paper = byId('aotd-paper'), url = firstImage(post);
    paper.className = 'aotd-paper aotd-' + design.id;
    paper.innerHTML = '<div class="aotd-frame">' + AOTD_RENDER[design.id](aotdData(post, s)) + '</div>';
    el.dataset.design = design.id;
    // The colors match the picture, and the Tabloid and Calendar fit themselves around its shape. Very long pictures
    // get some white around them
    const suit = () => {
        aotdPaint(paper, aotdColors(design, s, url));
        const ar = (aotdPics.get(url) || {}).ar || 0, room = Math.min(2.2, Math.max(.5, ar || .75));
        paper.style.setProperty('--ar', room);
        paper.style.setProperty('--fit', room === ar ? 'cover' : 'contain');
    };
    suit();
    // A slow picture can arrive after the pop-up opened
    if (!aotdPics.has(url)) $('img', paper).onload = e => { aotdStudy(e.target, url); suit(); aotdFit(); };
    // Visitors whose device asks for less motion get a simple fade
    const anim = reduceMotion() && s.anim === 'design' ? 'fade' : s.anim;
    el.dataset.anim = anim;
    el.classList.remove('aotd-in', 'aotd-out', 'aotd-fadein', 'aotd-fadeout');
    if (anim === 'design') el.classList.add('aotd-in');
    else if (anim === 'fade') el.classList.add('aotd-fadein');
    Modals.open(el, { onRequestClose: () => closeAotd(), focus: '.aotd-card' });
    paper.scrollTop = 0;
    aotdFit(true);
    if (!preview) try { localStorage.setItem(KEYS.aotdSeen, aotdToday()); } catch (e) {}
}
// logic.js has already checked that the pop-up is switched on and hasn't been shown today
async function showAotd() {
    const s = aotdSettings();
    if (!s.phones && window.matchMedia(AOTD_PHONE).matches) return;
    const post = aotdPick(s);
    if (!post) return;
    const design = aotdDesignFor(s);
    // Fonts and the picture load during the wait, so the entrance plays with everything in place
    await Promise.all([aotdPrepare(design, post), wait(s.delay * 1000)]);
    // Don't cover a post someone came to see from a shared link, or the admin page; it'll wait for their next visit
    if (aotdBlocked()) return;
    openAotd(post, design, s, false);
}
async function closeAotd(then) {
    const el = byId('aotd');
    if (!Modals.isOpen(el) || el.classList.contains('aotd-out') || el.classList.contains('aotd-fadeout')) return;
    const anim = el.dataset.anim;
    if (anim !== 'none') {
        el.classList.remove('aotd-in', 'aotd-fadein');
        el.classList.add(anim === 'design' ? 'aotd-out' : 'aotd-fadeout');
        const running = el.getAnimations ? el.getAnimations({ subtree: true }).map(a => a.finished.catch(() => {})) : [];
        await Promise.race([Promise.all(running), wait(1000)]);
    }
    Modals.close(el);
    if (then) then();
}

window.addEventListener('resize', aotdRefit);
window.NEERG_AOTD = true;
