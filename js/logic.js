/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  NEERG 7.0.29 · logic.js                                         ║
 ║  Built on the LBM bridge pattern by applesaucy.                  ║
 ║                                                                  ║
 ║  Parts only some visits need load when they're used (see lazy):  ║
 ║  admin.js, about.js, comm.js, aotd.js and their styles.          ║
 ║  Your content lives in two files on Neocities:                   ║
 ║    system.js        posts, comics, settings, admin hash, token   ║
 ║    interactions.js  likes, dislikes, comments                    ║
 ║  Sites from before December 2026 also have posts.js, comics.js:  ║
 ║  read until the first save, which moves them into system.js.     ║
 ╚══════════════════════════════════════════════════════════════════╝
*/
'use strict';

/* ═════════════════════════════════════════════
   CONSTANTS
   ═════════════════════════════════════════════ */

// The site's version (see CHANGELOG.md). Raise it with every update, and the ?v= tags in index.html too:
// the lazy files below are fetched with it, so a new number makes browsers get fresh copies.
const NEERG_VERSION = '7.0.29';
const NEERG_BUILD = NEERG_VERSION + 'g'; // the ?v= tag on the code files: a new letter for each hotfix, so browsers don't mix old files with new ones
// Where the code files live: the js folder beside index.html, or on jsDelivr for a one-file site (one-file/index.html).
// The files that load when they're needed (see lazy below) come from this same folder, their styles from the css folder beside it.
const CODE_BASE = new URL('.', document.currentScript ? document.currentScript.src : location.href).href;
const FIXED_BRIDGE_URL = 'https://applchu.link/lbm/0.4/bridge.html?v=' + Date.now();
const BRIDGE_ORIGIN = new URL(FIXED_BRIDGE_URL).origin;
const IS_LOCAL_FILE = location.protocol === 'file:';

const KEYS = {
    system: 'NEERG_SYSTEM_BACKUP',
    posts: 'NEERG_POSTS_BACKUP',
    comics: 'NEERG_COMICS_BACKUP',
    interactions: 'NEERG_INTERACTIONS_BACKUP',
    reactions: 'NEERG_USER_REACTIONS',
    ops: 'NEERG_PENDING_OPS',
    theme: 'neerg_theme',
    startTheme: 'neerg_start_theme',
    paletteCache: 'neerg_palette_cache',
    age: 'neerg_age_ok',
    commenter: 'neerg_commenter_name',
    banner: 'neerg_banner_settings',
    ring: 'neerg_pfp_ring_style',
    social: 'neerg_social_links',
    bio: 'neerg_about_bio',
    recoveryDismissed: 'neerg_recovery_dismissed',
    comicProgress: 'neerg_comic_progress',
    readerModes: 'neerg_reader_modes',
    shrinkLeftovers: 'neerg_shrink_leftovers',
    shrinkSkipped: 'neerg_shrink_skipped',
    previewSkipped: 'neerg_preview_skipped',
    lastBackup: 'neerg_last_backup',
    backupSnooze: 'neerg_backup_snooze',
    sizeSkipped: 'neerg_size_skipped',
    aotdSeen: 'neerg_aotd_seen'
};

const AGE_OK_DAYS = 30;
const FEED_STEP = 12;
const BOARD_STEP = 48;
const VIEWS = ['home', 'gallery', 'characters', 'comics', 'commissions', 'about', 'admin'];

const DEFAULT_DARK = {
    bg: '#000F08', text: '#F0F0F0', sidebar: '#0A1A10', accent: '#FB3640', leaflet: '#0A1A10',
    border: '#1A3322', navActive: '#FB3640', like: '#FB3640', dislike: '#C4182A', likeBtn: '#000F08', dislikeBtn: '#000F08'
};
const DEFAULT_LIGHT = {
    bg: '#F6F4EF', text: '#16130F', sidebar: '#ECE8E1', accent: '#C8102E', leaflet: '#FFFFFF',
    border: '#DCD5CA', navActive: '#16130F'
};

/* Palette order in presets: [bg, text, cards, accent, post bg, borders, highlight] */
const PALETTE_KEYS = ['bg', 'text', 'sidebar', 'accent', 'leaflet', 'border', 'navActive'];
const DARK_PRESETS = [
    { name: 'Night & Imperial Red', colors: ['#000F08', '#F0F0F0', '#0A1A10', '#FB3640', '#0A1A10', '#1A3322', '#FB3640'] },
    { name: 'Neon Night', colors: ['#0D0D0D', '#F0F0F0', '#1A1A1A', '#FF6B35', '#141414', '#2A2A2A', '#C8FF00'] },
    { name: 'Sakura', colors: ['#1A0A12', '#FCE8F0', '#2A1020', '#FF7EB3', '#200818', '#3A1828', '#FFB3D1'] },
    { name: 'Ocean Deep', colors: ['#050D1A', '#E0F0FF', '#0A1828', '#00D4FF', '#071020', '#102238', '#7A4FFF'] },
    { name: 'Forest', colors: ['#0A1208', '#E8F8E0', '#142010', '#B8FF38', '#0C1A0A', '#1A2C18', '#38FFD4'] },
    { name: 'Grape', colors: ['#0D0A1A', '#EDE8FF', '#1A1530', '#8B5CF6', '#120F22', '#221C3A', '#C084FC'] },
    { name: 'Vintage', colors: ['#1A1408', '#FAF2E0', '#2A2010', '#D4A843', '#221A08', '#342A18', '#E06432'] },
    { name: 'Evening Walk', colors: ['#1F3434', '#F1D49A', '#2A4343', '#D35E36', '#253C3C', '#416B66', '#C0C29D'] },
    { name: 'Retro Poster', colors: ['#1C1C1C', '#F2E8D5', '#262E2D', '#C94E44', '#222727', '#3E6868', '#C1AB85'] },
    { name: 'Aurora Pastel', colors: ['#15122A', '#E5EBF8', '#211C3D', '#F4A4F5', '#1B1734', '#352E5C', '#BEFFEA'] },
    { name: 'Terracotta', colors: ['#2E1818', '#F5DFBB', '#452424', '#F2542D', '#3A1F1F', '#5E3434', '#0E9594'] },
    { name: 'Palace Spring', colors: ['#12233A', '#FFF6E8', '#1B3150', '#FA9058', '#172A45', '#2A4468', '#FECC64'] },
    { name: 'Peach Fuzz', colors: ['#1A1730', '#FFEEDD', '#262145', '#9381FF', '#201C3B', '#3A3366', '#FFD8BE'] },
    { name: 'Neon Lights', colors: ['#14122E', '#EEF0FF', '#222174', '#E23D8B', '#1B1A50', '#2A28AD', '#5DEA90'] },
    { name: 'Mysterious Depths', colors: ['#0C0827', '#E6E8FF', '#14194D', '#1EA598', '#100F38', '#25387A', '#5950B8'] },
    { name: 'Volcanic Ash', colors: ['#212529', '#E9ECEF', '#2B3035', '#FB5607', '#262A2F', '#3A4047', '#8338EC'] },
    { name: 'Dragon Tales', colors: ['#2A1D2A', '#F6EEDC', '#4B344B', '#F93C0A', '#3A283A', '#5E465E', '#ADDCCC'] },
    { name: 'Wildflower', colors: ['#172A1F', '#EAF3F8', '#264431', '#EAA043', '#1F3829', '#3A5A47', '#BED9EB'] }
];

// Commissions poster (Admin, Commissions). New tiers take these colors in turn.
const TIER_COLORS = ['#35E04A', '#5B2EE8', '#C04BFF', '#FF6B2C', '#00B8F5', '#FF3D7F'];
const HAZARD_WORDS = ['COMMISSIONS CLOSED', 'CLOSED', 'CHECK BACK SOON'];
const COMM_DEFAULTS = { open: true, design: 'original', title: '', handle: '', contact: '', button: '', tiers: [], addons: [], terms: '', termSections: [], willDraw: [], wontDraw: [], agreeCheck: true, termsImage: '', tapeWords: [], closedNote: '', paper: '#DFDAD0', ink: '#161616', tape: '#3AA6F2' };
// Hazard tapes all over the page while closed: [kind (y yellow, k black, s stripes), distance down the page in %, tilt in degrees]
const HAZARD_LAYOUT = [['y', 5, -6], ['s', 13, 10], ['k', 21, 3], ['y', 30, -9], ['s', 38, 6], ['k', 46, -4], ['y', 55, 8], ['s', 63, -11], ['k', 71, 4], ['y', 79, -6], ['s', 87, 9], ['k', 94, -3]];
// Comic "POW" burst behind each price, tinted with the tier's color (viewBox 0 0 220 150)
const BURST_PATH = 'M37 67 61 62 60 51 75 49 74 33 97 44 108 36 120 41 138 32 141 50 183 42 156 64 178 71 164 79 182 89 154 92 156 102 141 104 135 118 115 107 101 114 90 107 68 114 73 97 56 94 55 81Z';
const ARROWS_SVG = '<svg class="cm-arrows" viewBox="0 0 44 18" aria-hidden="true"><path d="M2 16 14 4M5 3h10v10" fill="none" stroke="currentColor" stroke-width="3.4"/><path d="M26 16 38 4M29 3h10v10" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';

const PLATFORMS = {
    'twitter': { icon: 'fa-brands fa-x-twitter', color: '#1d9bf0' },
    'x': { icon: 'fa-brands fa-x-twitter', color: '#1d9bf0' },
    'instagram': { icon: 'fa-brands fa-instagram', color: '#e4405f' },
    'bluesky': { icon: 'fa-brands fa-bluesky', color: '#0085ff' },
    'tumblr': { icon: 'fa-brands fa-tumblr', color: '#36465d' },
    'youtube': { icon: 'fa-brands fa-youtube', color: '#ff0000' },
    'tiktok': { icon: 'fa-brands fa-tiktok', color: '#ee1d52' },
    'deviantart': { icon: 'fa-brands fa-deviantart', color: '#05cc47' },
    'pixiv': { icon: 'fa-brands fa-pixiv', color: '#0096fa' },
    'twitch': { icon: 'fa-brands fa-twitch', color: '#9146ff' },
    'ko-fi': { icon: 'fa-solid fa-mug-hot', color: '#ff5e5b' },
    'patreon': { icon: 'fa-brands fa-patreon', color: '#ff424d' },
    'discord': { icon: 'fa-brands fa-discord', color: '#5865f2' },
    'threads': { icon: 'fa-brands fa-threads', color: '#444444' },
    'cara': { icon: 'fa-solid fa-palette', color: '#d33f49' },
    'email': { icon: 'fa-solid fa-envelope', color: '#6b7280' },
    'other': { icon: 'fa-solid fa-link', color: '' }
};

/* ═════════════════════════════════════════════
   STATE
   ═════════════════════════════════════════════ */

let postsCache = [];
let comicsCache = [];
let interactionsCache = {};
let interactionsRemote = {};
let pendingOps = [];
let globalAdminHash = null, globalSalt = null, globalAuthToken = null, globalApiKey = null;
let sessionPassword = null;
let isAdminLoggedIn = false;
let dataReady = false;
let savedAt = 0; // when the system.js this page knows was saved

let currentConfig = {
    siteName: 'NEERG', metaTitle: 'NEERG // Art Blog', metaDescription: 'Digital art archive by NEERG',
    tagline: 'Digital Art Archive', leafletsName: 'Works', allowComments: true, copyright: '2026 NEERG',
    bgImage: '', bannerImage: '', pfpImage: '', customCss: '', reactionsEnabled: true,
    reactionIcon: 'thumb', likeLabel: '^ NICE', dislikeLabel: 'MEH ^', widgetPadding: '15px',
    socialLinks: [], bannerSettings: null, homeSliders: null, aboutBio: '', aboutStyle: 'broadcast',
    commissionStatus: 'AVAILABLE FOR COMMISSIONS', statusColor: '#FB3640',
    commissionsInfo: '', commissionsLink: '',
    ageGate: true, featuredMode: 'recent', recommendedComic: '', blurNsfw: false, webpUploads: true,
    artOfToday: true, aotd: null,
    colors: { ...DEFAULT_DARK },
    lightColors: null,
    pfpRingStyle: null
};

const ui = {
    view: null,
    feed: { tag: 'all', q: '', sort: 'newest', limit: FEED_STEP, cols: 1 },
    gallery: { mode: 'boards', board: null, limit: BOARD_STEP },
    revealed: new Set(),
    post: { id: null, img: 0, list: [], pushed: false },
    viewer: { list: [], i: 0 },
    comic: { id: null, pushed: false },
    reader: { id: null, page: 0, panel: 0, side: false, sidePage: null, peek: 0, back: null },
    character: null,
    featured: { i: 0, timer: null, fade: null, list: [] },
    lastCommentAt: 0
};

/* ═════════════════════════════════════════════
   SMALL HELPERS
   ═════════════════════════════════════════════ */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const byId = id => document.getElementById(id);
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const esc = escapeHtml;

function safeUrl(url) {
    const u = String(url || '').trim();
    if (!u) return '';
    if (/^\s*(javascript|vbscript):/i.test(u)) return '';
    if (/^data:/i.test(u) && !/^data:(image|video|audio)\//i.test(u)) return '';
    return u;
}

function unicodeToBase64(str) {
    return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (m, p1) => String.fromCharCode(parseInt(p1, 16))));
}
function base64ToUnicode(str) {
    return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(str), c => c.charCodeAt(0)));
}
async function sha256(message) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(message));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}
function downloadFile(content, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: 'text/plain' }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function readText(key) {
    try { return localStorage.getItem(key) || ''; } catch (e) { return ''; }
}
function readJSON(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
}
function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
}
function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
function debounce(fn, ms) { let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); }; }
function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
function plural(n, word, many) { return n + ' ' + (n === 1 ? word : (many || word + 's')); }
function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

/* Parts only some visits need (the other Commissions designs, the About covers, the Art of Today pop-up, the
   admin tools) load the first time they're used. `files` are names in the js and css folders; `ready` hands
   back the part once every file has arrived, and a file that failed is fetched again on the next try. */
const lazyFiles = {};
function lazyFile(name) {
    return lazyFiles[name] || (lazyFiles[name] = new Promise(resolve => {
        const css = /\.css$/.test(name), el = document.createElement(css ? 'link' : 'script');
        if (css) el.rel = 'stylesheet';
        el[css ? 'href' : 'src'] = CODE_BASE + (css ? '../css/' : '') + name + '?v=' + NEERG_BUILD;
        el.onload = () => resolve(true);
        el.onerror = () => { el.remove(); delete lazyFiles[name]; resolve(false); };
        document.head.appendChild(el);
    }));
}
function lazy(files, ready) { return Promise.all(files.map(lazyFile)).then(all => (all.every(Boolean) && ready()) || null); }

function getMediaType(url) {
    if (!url) return 'none';
    const u = String(url).split('?')[0].toLowerCase();
    if (/^data:video/.test(u) || /\.(mp4|webm|mov|m4v)$/.test(u)) return 'video';
    if (/^data:audio/.test(u) || /\.(mp3|wav|ogg|m4a|flac|aac)$/.test(u)) return 'audio';
    return 'image';
}
function mediaList(post) {
    if (!post || !post.media) return [];
    return (Array.isArray(post.media) ? post.media : [post.media]).filter(Boolean);
}
function firstImage(post) { return mediaList(post).find(u => getMediaType(u) === 'image') || ''; }
// Sketch to finished: a post can carry the sketch of its first picture (post.sketch), shown with a slider in the post
function hasSketch(post) { const m = mediaList(post)[0]; return !!(post && post.sketch && m && getMediaType(m) === 'image'); }
function postTags(post) {
    if (!post || !post.tags) return [];
    return (Array.isArray(post.tags) ? post.tags : String(post.tags).split(',')).map(t => String(t).trim()).filter(Boolean);
}
function isNsfw(post) { return postTags(post).some(t => t.toLowerCase() === 'nsfw'); }
// A scheduled post carries the time it goes up (at, which is also its id). Until then visitors don't see it anywhere
function isScheduled(post) { return !!(post && post.at && post.at > Date.now()); }
function shownPosts() { return postsCache.filter(p => !isScheduled(p)); }
function isVeiled(post) { return !!currentConfig.blurNsfw && isNsfw(post) && !ui.revealed.has(post.id); }

function formatDate(post) {
    const id = Number(post && post.id);
    if (id > 1e12) {
        try { return new Date(id).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); } catch (e) {}
    }
    return (post && post.date) || '';
}

function md(text) {
    if (!text) return '';
    if (window.marked) { try { return window.marked.parse(String(text)); } catch (e) {} }
    return '<p>' + esc(text).replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>') + '</p>';
}
function plainText(text) {
    return String(text || '')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/<[^>]+>/g, '')
        .replace(/[*_`~#>]+/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}
function excerpt(text, len) {
    const t = plainText(text);
    return t.length > len ? t.slice(0, len - 1).replace(/\s+\S*$/, '') + '…' : t;
}

/* Uploads get a random name like "k7q2m9x4b1zt8w3a.png" so the original file name never shows up on your site */
const MIME_EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp', 'image/avif': 'avif', 'image/svg+xml': 'svg', 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/ogg': 'ogg' };
function safeFileName(name, type) {
    const n = String(name || '');
    const dot = n.lastIndexOf('.');
    let ext = dot > 0 ? n.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, '') : '';
    if (!ext || ext.length > 5) ext = MIME_EXT[type] || 'png';
    if (ext === 'jpeg') ext = 'jpg';
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    let id = '';
    for (let i = 0; i < bytes.length; i++) id += chars[bytes[i] % chars.length];
    return id + '.' + ext;
}

function hexToRgb(hex) {
    let h = String(hex || '').replace('#', '').trim();
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    if (!/^[0-9a-f]{6}$/i.test(h)) return { r: 0, g: 0, b: 0 };
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}
function rgba(hex, a) { const { r, g, b } = hexToRgb(hex); return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'; }
function luminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrastRatio(a, b) { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function inkFor(hex) { return contrastRatio(hex, '#000000') >= contrastRatio(hex, '#FFFFFF') ? '#000000' : '#FFFFFF'; }
function normalizeHex(hex, fallback) {
    let h = String(hex || '').trim();
    if (/^#[0-9a-f]{3}$/i.test(h)) h = '#' + h.slice(1).split('').map(c => c + c).join('');
    return /^#[0-9a-f]{6}$/i.test(h) ? h.toUpperCase() : (fallback || '#000000');
}
function hexToHsl(hex) {
    let { r, g, b } = hexToRgb(hex); r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0; const l = (max + min) / 2;
    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h *= 60;
    }
    return [h, s * 100, l * 100];
}
function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
    const k = n => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/* ═════════════════════════════════════════════
   TOASTS
   ═════════════════════════════════════════════ */

let currentLoadingToast = null;
function showToast(msg, type = 'success') {
    const box = byId('toasts'); if (!box) return null;
    const t = document.createElement('div');
    t.className = 'toast' + (type === 'error' ? ' is-error' : '');
    const icon = type === 'error' ? 'fa-circle-exclamation' : type === 'loading' ? 'fa-circle-notch spin' : type === 'info' ? 'fa-circle-info' : 'fa-circle-check';
    t.innerHTML = '<i class="fa-solid ' + icon + '" aria-hidden="true"></i><span></span>';
    t.querySelector('span').textContent = msg;
    box.appendChild(t);
    while (box.children.length > 3) box.firstElementChild.remove();
    if (type === 'loading') { currentLoadingToast = t; }
    else setTimeout(() => dismissToast(t), type === 'error' ? 5200 : 3000);
    return t;
}
function dismissToast(t) {
    if (!t || !t.parentNode) return;
    t.classList.add('is-leaving');
    setTimeout(() => t.remove(), 300);
    if (t === currentLoadingToast) currentLoadingToast = null;
}

/* ═════════════════════════════════════════════
   MODALS (focus handling, Esc, scroll lock)
   ═════════════════════════════════════════════ */

const Modals = {
    stack: [],
    isOpen(el) { return this.stack.some(m => m.el === el); },
    top() { return this.stack[this.stack.length - 1] || null; },
    open(el, opts = {}) {
        if (!el) return;
        if (this.isOpen(el)) return;
        const entry = { el, onRequestClose: opts.onRequestClose || (() => this.close(el)), restore: document.activeElement };
        this.stack.push(entry);
        el.hidden = false;
        document.documentElement.classList.add('is-locked');
        requestAnimationFrame(() => el.classList.add('is-open'));
        if (opts.focus !== false) {
            setTimeout(() => {
                const target = (opts.focus && el.querySelector(opts.focus)) || el.querySelector('[autofocus]') || el.querySelector('button, [href], input, select, textarea');
                if (target) target.focus({ preventScroll: true });
            }, 30);
        }
    },
    close(el) {
        const idx = this.stack.findIndex(m => m.el === el);
        if (idx === -1) return;
        const [entry] = this.stack.splice(idx, 1);
        el.classList.remove('is-open');
        const done = () => { if (!this.isOpen(el)) el.hidden = true; };
        if (reduceMotion()) done(); else setTimeout(done, 220);
        if (!this.stack.length && !byId('mobile-menu').classList.contains('is-open')) document.documentElement.classList.remove('is-locked');
        if (entry.restore && entry.restore.focus && document.contains(entry.restore)) entry.restore.focus({ preventScroll: true });
    },
    requestCloseTop() {
        const top = this.top();
        if (top) { top.onRequestClose(); return true; }
        return false;
    },
    trapTab(e) {
        const top = this.top(); if (!top) return;
        const items = $$('button:not([disabled]), [href], input:not([type="hidden"]):not([hidden]), select, textarea, [tabindex]:not([tabindex="-1"])', top.el)
            .filter(n => n.offsetParent !== null || n === document.activeElement);
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        else if (!top.el.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
};

/* ═════════════════════════════════════════════
   ARE YOU SURE? (in place of the browser's confirm box)
   Anything that deletes asks you to press and hold, so a slip of the finger can't remove it.
   Hold idea from React Bits (reactbits.dev)
   ═════════════════════════════════════════════ */

const HOLD_MS = 1000;
const Confirm = { resolve: null, holding: null, pointer: null, rect: null, down: 0, p: 0, raf: 0 };

// Resolves true or false. opts: { hold, title, yes } (hold: a press-and-hold button labeled with `yes`)
function askConfirm(text, opts = {}) {
    if (Confirm.resolve) finishConfirm(false);
    const el = byId('confirm-modal'), hold = byId('confirm-hold');
    byId('confirm-heading').textContent = opts.title || (opts.hold ? 'Are you sure?' : 'Continue?');
    byId('confirm-text').textContent = text;
    byId('confirm-yes').hidden = !!opts.hold;
    byId('confirm-yes').textContent = opts.yes || 'OK';
    hold.hidden = !opts.hold;
    $$('.hold-label', hold).forEach(s => { s.textContent = opts.yes || 'Hold to delete'; });
    holdSet(0); hold.classList.remove('is-holding', 'is-done');
    byId('confirm-hint').hidden = !opts.hold;
    byId('confirm-hint').textContent = 'Press and hold until the button fills up.';
    return new Promise(resolve => {
        Confirm.resolve = resolve;
        Modals.open(el, { onRequestClose: () => finishConfirm(false), focus: opts.hold ? '#confirm-hold' : '#confirm-yes' });
    });
}
function finishConfirm(ok) {
    const resolve = Confirm.resolve; if (!resolve) return;
    Confirm.resolve = null; Confirm.holding = null; Confirm.pointer = null;
    cancelAnimationFrame(Confirm.raf);
    Modals.close(byId('confirm-modal'));
    resolve(ok);
}

function holdSet(p) { Confirm.p = p; byId('confirm-hold').style.setProperty('--hold', p.toFixed(4)); }
// Fills toward 1 at a steady speed while held; drains back quickly when let go early
function holdDrive(to, ms, ease) {
    cancelAnimationFrame(Confirm.raf);
    const from = Confirm.p, start = performance.now();
    const step = now => {
        const t = ms > 0 ? Math.min(1, (now - start) / ms) : 1;
        holdSet(from + (to - from) * ease(t));
        if (t < 1) Confirm.raf = requestAnimationFrame(step);
        else if (to === 1 && Confirm.holding) holdDone();
    };
    Confirm.raf = requestAnimationFrame(step);
}
function holdStart(kind) {
    if (Confirm.holding || !Confirm.resolve) return;
    const btn = byId('confirm-hold');
    Confirm.holding = kind; Confirm.down = performance.now(); Confirm.rect = btn.getBoundingClientRect();
    btn.classList.add('is-holding');
    holdDrive(1, HOLD_MS * (1 - Confirm.p), t => t);
}
function holdRelease(drifted) {
    if (!Confirm.holding) return;
    Confirm.holding = null; Confirm.pointer = null;
    byId('confirm-hold').classList.remove('is-holding');
    if (!drifted && performance.now() - Confirm.down < 250) byId('confirm-hint').textContent = 'Keep holding: let go once the button is full.';
    holdDrive(0, 200, t => 1 - Math.pow(1 - t, 3));
}
function holdDone() {
    Confirm.holding = null; Confirm.pointer = null;
    byId('confirm-hold').classList.add('is-done');
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {}
    setTimeout(() => finishConfirm(true), reduceMotion() ? 0 : 160);
}
function bindHoldButton() {
    const btn = byId('confirm-hold');
    btn.addEventListener('pointerdown', e => {
        if (e.button !== 0 || !e.isPrimary || Confirm.holding) return;
        Confirm.pointer = e.pointerId;
        try { btn.setPointerCapture(e.pointerId); } catch (err) {}
        holdStart('pointer');
    });
    btn.addEventListener('pointermove', e => {
        const r = Confirm.rect;
        if (e.pointerId !== Confirm.pointer || !r) return;
        // Sliding off the button cancels, like letting go
        if (e.clientX < r.left - 10 || e.clientX > r.right + 10 || e.clientY < r.top - 10 || e.clientY > r.bottom + 10) holdRelease(true);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => btn.addEventListener(type, e => {
        if (e.pointerId === Confirm.pointer) holdRelease(type !== 'pointerup');
    }));
    btn.addEventListener('keydown', e => {
        if (e.key !== ' ' && e.key !== 'Enter') return;
        e.preventDefault();
        if (!e.repeat) holdStart('key');
    });
    btn.addEventListener('keyup', e => {
        if ((e.key === ' ' || e.key === 'Enter') && Confirm.holding === 'key') { e.preventDefault(); holdRelease(false); }
    });
    btn.addEventListener('blur', () => holdRelease(true));
    btn.addEventListener('contextmenu', e => e.preventDefault());
}

/* ═════════════════════════════════════════════
   TOOLTIPS (buttons that only show an icon)
   The first one waits a moment; while one is up, the next shows right away.
   Warm-up idea from React Bits (reactbits.dev)
   ═════════════════════════════════════════════ */

const TIP_DELAY = 450, TIP_WARM = 300;
const Tip = { target: null, timer: 0, hideTimer: 0, warmUntil: 0 };

function tipTarget(node) {
    const t = node && node.closest ? node.closest('button[aria-label], a[aria-label]') : null;
    if (!t || t.disabled || t.getAttribute('aria-hidden') === 'true' || t.hidden) return null;
    // Only icon buttons: anything with words or a picture on it already explains itself
    if (/[\p{L}\p{N}]/u.test(t.textContent) || t.querySelector('img, video, canvas')) return null;
    return t;
}
function tipArm(t) {
    clearTimeout(Tip.timer);
    const warm = !byId('tip').hidden || performance.now() < Tip.warmUntil;
    Tip.target = t;
    if (warm) tipShow(t); else Tip.timer = setTimeout(() => tipShow(t), TIP_DELAY);
}
function tipShow(t) {
    const tip = byId('tip');
    if (!document.contains(t) || !t.getAttribute('aria-label')) return;
    clearTimeout(Tip.hideTimer);
    tip.textContent = t.getAttribute('aria-label');
    tip.hidden = false;
    const r = t.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, gap = 9;
    const below = r.top - h - gap < 8;
    const left = clamp(r.left + r.width / 2 - w / 2, 8, Math.max(8, innerWidth - w - 8));
    tip.dataset.side = below ? 'bottom' : 'top';
    tip.style.left = left + 'px';
    tip.style.top = (below ? r.bottom + gap : r.top - h - gap) + 'px';
    tip.style.setProperty('--tip-arrow', clamp(r.left + r.width / 2 - left, 10, w - 10) + 'px');
    requestAnimationFrame(() => tip.classList.add('is-on'));
}
function tipHide(instant) {
    clearTimeout(Tip.timer);
    const tip = byId('tip');
    if (!tip.hidden) Tip.warmUntil = performance.now() + TIP_WARM;
    Tip.target = null;
    tip.classList.remove('is-on');
    clearTimeout(Tip.hideTimer);
    if (instant || reduceMotion()) tip.hidden = true;
    else Tip.hideTimer = setTimeout(() => { if (!tip.classList.contains('is-on')) tip.hidden = true; }, 160);
}
function bindTooltips() {
    document.addEventListener('pointerover', e => {
        if (e.pointerType === 'touch') return;
        const t = tipTarget(e.target);
        if (t === Tip.target) return;
        if (t) tipArm(t); else if (Tip.target) tipHide();
    });
    document.addEventListener('pointerout', e => { if (!e.relatedTarget && Tip.target) tipHide(); });
    // Keyboard users get the label as soon as they tab onto the button
    document.addEventListener('focusin', e => {
        const t = tipTarget(e.target);
        if (t && t.matches(':focus-visible')) { Tip.target = t; tipShow(t); }
    });
    document.addEventListener('focusout', e => { if (Tip.target && e.target === Tip.target) tipHide(); });
    document.addEventListener('pointerdown', () => { if (Tip.target) tipHide(true); }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && Tip.target) tipHide(true); }, true);
    window.addEventListener('scroll', () => { if (Tip.target) tipHide(true); }, { capture: true, passive: true });
    window.addEventListener('resize', () => { if (Tip.target) tipHide(true); });
}

/* ═════════════════════════════════════════════
   GLASS GLARE (commission tiers)
   A shine sweeps across a card when the pointer comes on and again as it goes off,
   in the direction it moved. Idea from React Bits' Glare Hover (reactbits.dev)
   ═════════════════════════════════════════════ */

const GLARE_ANGLE = -45, GLARE_SIZE = .3, GLARE_MS = 650;
const glares = new WeakMap();

// Cards opt in with data-glare; a commission tier shines on its picture frame
function glareSurface(host) { return $('.cm-frame', host) || host; }
function glareFor(host) {
    let g = glares.get(host);
    if (g) return g;
    const surface = glareSurface(host);
    const layer = document.createElement('span');
    layer.className = 'glare'; layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<span class="glare-band"></span><span class="glare-rim"><span class="glare-band"></span></span>';
    surface.appendChild(layer);
    g = { surface, bands: $$('.glare-band', layer), pos: -1e4, reach: 0, ux: 0, uy: 0, run: null, raf: 0 };
    glares.set(host, g);
    return g;
}
function glareMeasure(g) {
    const w = g.surface.clientWidth, h = g.surface.clientHeight, rad = GLARE_ANGLE * Math.PI / 180;
    const diag = Math.hypot(w, h), band = Math.max(8, diag * GLARE_SIZE);
    g.ux = Math.sin(rad); g.uy = -Math.cos(rad);
    g.reach = (Math.abs(w * g.ux) + Math.abs(h * g.uy)) / 2 + band / 2 + 2;
    g.bands.forEach(b => { b.style.width = band + 'px'; b.style.height = (diag + band) + 'px'; });
    if (!g.run) g.pos = g.pos > 0 ? g.reach : -g.reach;
    glareDraw(g);
}
function glareDraw(g) {
    const t = 'translate(-50%, -50%) rotate(' + (GLARE_ANGLE - 90) + 'deg) translateX(' + g.pos.toFixed(1) + 'px)';
    g.bands.forEach(b => { b.style.transform = t; });
}
// Positive when the point is on the side the shine travels toward
function glareSide(g, e) {
    const r = g.surface.getBoundingClientRect();
    return (e.clientX - r.left - r.width / 2) * g.ux + (e.clientY - r.top - r.height / 2) * g.uy;
}
function glareSweep(g, sign) {
    if (reduceMotion() || !g.reach) return;
    const to = sign * g.reach;
    const from = g.run || Math.abs(g.pos) < g.reach ? g.pos : -to;
    if (from === to) return;
    g.run = { from, to, start: performance.now(), ms: Math.max(120, GLARE_MS * Math.abs(to - from) / (2 * g.reach)) };
    cancelAnimationFrame(g.raf);
    const step = now => {
        const run = g.run; if (!run) return;
        const t = Math.min(1, (now - run.start) / run.ms);
        g.pos = run.from + (run.to - run.from) * (1 - Math.cos(Math.PI * t)) / 2;
        glareDraw(g);
        if (t < 1) g.raf = requestAnimationFrame(step); else g.run = null;
    };
    g.raf = requestAnimationFrame(step);
}
function bindGlare() {
    const hostOf = n => n && n.closest ? n.closest('[data-glare]') : null;
    document.addEventListener('pointerover', e => {
        const host = hostOf(e.target);
        if (!host || e.pointerType === 'touch' || hostOf(e.relatedTarget) === host) return;
        const g = glareFor(host); glareMeasure(g);
        glareSweep(g, glareSide(g, e) > 0 ? -1 : 1);
    });
    document.addEventListener('pointerout', e => {
        const host = hostOf(e.target);
        if (!host || e.pointerType === 'touch' || hostOf(e.relatedTarget) === host || !glares.has(host)) return;
        const g = glares.get(host);
        glareSweep(g, glareSide(g, e) > 0 ? 1 : -1);
    });
    document.addEventListener('focusin', e => {
        const host = hostOf(e.target);
        if (!host || !e.target.matches(':focus-visible')) return;
        const g = glareFor(host); glareMeasure(g); glareSweep(g, 1);
    });
}

/* ═════════════════════════════════════════════
   THEME
   ═════════════════════════════════════════════ */

function getMode() { return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }

function paletteFor(mode, cfg = currentConfig) {
    const shared = { ...DEFAULT_DARK, ...(cfg.colors || {}) };
    const base = mode === 'light' ? { ...DEFAULT_LIGHT, ...(cfg.lightColors || {}) } : { ...shared };
    ['like', 'dislike', 'likeBtn', 'dislikeBtn'].forEach(k => { if (!base[k]) base[k] = shared[k]; });
    PALETTE_KEYS.concat(['like', 'dislike', 'likeBtn', 'dislikeBtn']).forEach(k => {
        base[k] = normalizeHex(base[k], (mode === 'light' ? DEFAULT_LIGHT[k] : DEFAULT_DARK[k]) || DEFAULT_DARK[k]);
    });
    return base;
}

function paletteVars(p) {
    return {
        '--bg': p.bg, '--text': p.text, '--surface': p.sidebar, '--post-bg': p.leaflet, '--line': p.border,
        '--accent': p.accent, '--hl': p.navActive, '--like': p.like, '--dislike': p.dislike,
        '--like-ink': p.likeBtn || inkFor(p.like), '--dislike-ink': p.dislikeBtn || inkFor(p.dislike),
        '--accent-ink': inkFor(p.accent), '--hl-ink': inkFor(p.navActive),
        '--status': normalizeHex(currentConfig.statusColor, p.accent),
        ...zineVars(p)
    };
}

/* Gallery and Comics: the six paper colors their cards take in turn, drawn from the palette so the zine follows
   the theme. Colors too close to the desk or to a card already picked are skipped; shifted hues of the accent and
   the classic zine colors fill any gaps. Each card gets dark or cream ink, whichever reads better. */
function zinePalette(p) {
    const mix = (a, b, t) => { const x = hexToRgb(a), y = hexToRgb(b); return '#' + ['r', 'g', 'b'].map(k => Math.round(x[k] + (y[k] - x[k]) * t).toString(16).padStart(2, '0')).join('').toUpperCase(); };
    const turn = (hex, deg) => { const [h, sat, l] = hexToHsl(hex); return hslToHex(h + deg, sat, l); };
    const far = (a, b) => { const x = hexToRgb(a), y = hexToRgb(b); return Math.hypot(x.r - y.r, x.g - y.g, x.b - y.b) >= 55; };
    const picks = [];
    [p.accent, p.navActive, p.text, p.border, mix(p.accent, p.navActive, .5), mix(p.accent, p.text, .5), mix(p.navActive, p.text, .5),
        mix(p.accent, p.bg, .35), mix(p.navActive, p.bg, .35), turn(p.accent, 35), turn(p.accent, -35), turn(p.navActive, 35), turn(p.navActive, -35),
        turn(p.accent, 180)].concat(ZINE_COLORS).forEach(c => {
        if (picks.length < 6 && contrastRatio(c, p.bg) >= 1.4 && picks.every(o => far(o, c))) picks.push(c);
    });
    return picks;
}
// The zine's soft ink or cream when it reads well (4.5:1), otherwise plain black or white
function zineInk(c) {
    const soft = contrastRatio(c, ZINE_INK) >= contrastRatio(c, ZINE_CREAM) ? ZINE_INK : ZINE_CREAM;
    return contrastRatio(c, soft) >= 4.5 ? soft : inkFor(c);
}
function zineVars(p) {
    const v = {};
    zinePalette(p).forEach((c, i) => { v['--zc-' + i] = c; v['--zi-' + i] = zineInk(c); });
    return v;
}
// Inline style giving a card the n-th zine color and its ink
function zineSlot(n) { n %= 6; return '--zc:var(--zc-' + n + ');--zg-ink:var(--zi-' + n + ')'; }
function setZineSlot(el, n) { n %= 6; el.style.setProperty('--zc', 'var(--zc-' + n + ')'); el.style.setProperty('--zg-ink', 'var(--zi-' + n + ')'); }

function applyPalette(p) {
    const root = document.documentElement;
    const vars = paletteVars(p);
    Object.keys(vars).forEach(k => root.style.setProperty(k, vars[k]));
    const meta = $('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', p.bg);
    return vars;
}

// The palette studio's draft. Its editor loads with admin.js; the state lives here so the theme can preview it.
const Studio = { editing: 'dark', draft: null, dirty: false, ring: null };

function applyTheme() {
    const mode = getMode();
    const draft = Studio.dirty && Studio.draft ? Studio.draft[mode] : null;
    applyPalette(draft || paletteFor(mode));
    if (!draft) writeJSON(KEYS.paletteCache, { dark: paletteVars(paletteFor('dark')), light: paletteVars(paletteFor('light')) });
    document.body.classList.toggle('light-mode', mode === 'light');
    const next = mode === 'light' ? 'dark' : 'light';
    const btn = byId('theme-btn');
    if (btn) {
        btn.innerHTML = '<i class="fa-solid ' + (mode === 'light' ? 'fa-moon' : 'fa-sun') + '" aria-hidden="true"></i>';
        btn.setAttribute('aria-label', 'Switch to ' + next + ' mode');
    }
    $$('.theme-label').forEach(n => { n.textContent = next === 'light' ? 'Light mode' : 'Dark mode'; });
}

// Visitors who haven't picked a theme with the sun/moon button get the one set in Admin: dark, light, or their device's
const deviceLight = window.matchMedia('(prefers-color-scheme: light)');
function startTheme() {
    const s = currentConfig.startTheme || 'dark';
    try { localStorage.setItem(KEYS.startTheme, s); } catch (e) {}
    if (readText(KEYS.theme)) return;
    document.documentElement.setAttribute('data-theme', s === 'light' || (s === 'device' && deviceLight.matches) ? 'light' : 'dark');
}
deviceLight.addEventListener('change', () => { if (currentConfig.startTheme === 'device' && !readText(KEYS.theme)) { startTheme(); applyTheme(); } });

function setMode(mode) {
    document.documentElement.setAttribute('data-theme', mode);
    try { localStorage.setItem(KEYS.theme, mode); } catch (e) {}
    applyTheme();
}
function toggleDarkLight() { setMode(getMode() === 'light' ? 'dark' : 'light'); }

function applyRingStyle(style) {
    const root = document.documentElement;
    if (!style || !style.gradient) {
        ['--ring-gradient', '--ring-width', '--ring-glow', '--ring-glow-color'].forEach(k => root.style.removeProperty(k));
        return;
    }
    root.style.setProperty('--ring-gradient', style.gradient);
    root.style.setProperty('--ring-width', (Number(style.thickness) || 4) + 'px');
    root.style.setProperty('--ring-glow', (style.glowSize != null ? Number(style.glowSize) : 8) + 'px');
    root.style.setProperty('--ring-glow-color', rgba(style.c2 || '#b8ff38', 0.4));
}

/* ═════════════════════════════════════════════
   APPLY SITE SETTINGS TO THE PAGE
   ═════════════════════════════════════════════ */

function bannerSettings() {
    let s = currentConfig.bannerSettings;
    if (!s) s = readJSON(KEYS.banner, null);
    return Object.assign({ bannerMode: 'auto', bannerImages: ['', '', '', ''], panelCount: 4, text: '', items: [], speed: 20, bgColor: '', textColor: '', separator: '✦', visible: false }, s || {});
}

function commPage() { return Object.assign({}, COMM_DEFAULTS, currentConfig.commPage || {}); }

function siteName() { return currentConfig.siteName || 'NEERG'; }
// Once Admin has written feed.xml (and the feed is on), the footer links to it
function feedShown() { return !!currentConfig.feedLive && !currentConfig.feedOff; }
// feed.xml, or rss.xml (the original LBM's name) on sites whose upload helper refused feed.xml
function feedFile() { return currentConfig.feedFile === 'rss.xml' ? 'rss.xml' : 'feed.xml'; }
// The browser tab says where you are: a piece's or comic's name, the page ("Gallery · NEERG"), or the site's title at home
const PAGE_NAMES = { gallery: 'Gallery', characters: 'Characters', comics: 'Comics', commissions: 'Commissions', about: 'About', admin: 'Admin' };
function updateTitle() {
    const name = siteName(), at = s => { document.title = s + ' · ' + name; };
    const post = ui.post.id != null && postsCache.find(p => p.id === ui.post.id);
    if (post) return at(postTitle(post));
    const cid = ui.reader.id != null ? ui.reader.id : ui.comic.id, comic = cid != null && comicsCache.find(c => String(c.id) === String(cid));
    if (comic) return at(comic.title || 'Comic');
    if (ui.view === 'gallery' && ui.gallery.board && byId('board-title').textContent) return at(byId('board-title').textContent);
    if (ui.view === 'characters' && ui.character != null) { const ch = siteCharacters().find(x => String(x.id) === String(ui.character)); if (ch) return at(ch.name); }
    document.title = PAGE_NAMES[ui.view] ? PAGE_NAMES[ui.view] + ' · ' + name : currentConfig.metaTitle || name;
}

function applyVisualConfig() {
    const cfg = currentConfig;
    const name = siteName();
    updateTitle();
    syncCharactersNav();
    const md_ = $('meta[name="description"]'); if (md_ && cfg.metaDescription) md_.setAttribute('content', cfg.metaDescription);

    ['brand-name', 'hero-name', 'footer-name'].forEach(id => { const n = byId(id); if (n) n.textContent = name; });
    const fb = byId('hero-fallback'); if (fb) fb.textContent = name.trim().charAt(0).toUpperCase() || '✦';
    const tg = byId('hero-tagline'); if (tg) { tg.textContent = cfg.tagline || ''; tg.hidden = !cfg.tagline; }
    const fc = byId('footer-copy'); if (fc) fc.textContent = cfg.copyright ? '© ' + cfg.copyright : '';
    const fv = byId('footer-version'); if (fv) fv.textContent = 'NEERG ' + NEERG_VERSION;
    const ff = byId('footer-feed'); if (ff) { ff.hidden = !feedShown(); $('a', ff).href = feedFile(); }
    const fl = $('link[type="application/rss+xml"]'); if (fl) fl.href = feedFile();
    const ft = byId('feed-title'); if (ft) ft.textContent = 'Recent ' + (cfg.leafletsName || 'works').toLowerCase();

    // Profile picture everywhere
    const pfp = safeUrl(cfg.pfpImage && cfg.pfpImage.length > 4 ? cfg.pfpImage : '');
    [['brand-pfp', null], ['hero-pfp', 'hero-fallback']].forEach(([imgId, fbId]) => {
        const img = byId(imgId); if (!img) return;
        const fb = fbId ? byId(fbId) : null;
        if (pfp) {
            img.onerror = () => { img.hidden = true; if (fb) fb.hidden = false; };
            img.src = thumbOf(pfp); img.hidden = false; if (fb) fb.hidden = true;
        } else { img.hidden = true; img.removeAttribute('src'); if (fb) fb.hidden = false; }
    });

    renderCommissions();

    // Colors, ring, background, custom CSS
    startTheme();
    applyTheme();
    let ring = cfg.pfpRingStyle || readJSON(KEYS.ring, null);
    applyRingStyle(ring);
    const bgi = safeUrl(cfg.bgImage && cfg.bgImage.length > 5 ? cfg.bgImage : '');
    document.documentElement.style.setProperty('--bg-image', bgi ? 'url("' + bgi.replace(/"/g, '%22') + '")' : 'none');
    let cs = byId('custom-css-block');
    if (!cs) { cs = document.createElement('style'); cs.id = 'custom-css-block'; document.head.appendChild(cs); }
    cs.textContent = cfg.customCss || '';

    renderSocialLinks();
    renderStatus();
    renderMarquee();
    if (dataReady) renderHero();
}

function renderStatus() {
    const text = (currentConfig.commissionStatus || '').trim();
    const pill = byId('hero-status');
    if (pill) { pill.hidden = !text; byId('hero-status-text').textContent = text; }
    $$('.feat-comm-text').forEach(n => { n.textContent = text || 'See what I offer'; });
    const status = normalizeHex(currentConfig.statusColor, paletteFor(getMode()).accent);
    document.documentElement.style.setProperty('--status', status);
    document.documentElement.style.setProperty('--status-ink', inkFor(status));
}

function renderCommissions() {
    const root = byId('cm'); if (!root) return;
    const cp = commPage();
    const alt = commDesign() !== 'original';
    root.hidden = alt;
    byId('cm-alt').hidden = !alt;
    if (alt) { if (ui.view === 'commissions') startComm(); } else stopComm();
    const closed = cp.open === false;
    root.classList.toggle('is-closed', closed);
    root.style.setProperty('--cm-paper', normalizeHex(cp.paper, COMM_DEFAULTS.paper));
    root.style.setProperty('--cm-ink', normalizeHex(cp.ink, COMM_DEFAULTS.ink));
    root.style.setProperty('--cm-tape', normalizeHex(cp.tape, COMM_DEFAULTS.tape));

    const title = String(cp.title || '').trim() || 'Commissions';
    const h = byId('cm-title');
    h.textContent = title;
    h.style.setProperty('--chars', Math.max(title.length, 7));

    const text = (currentConfig.commissionStatus || '').trim();
    byId('comm-status').hidden = !text;
    byId('comm-status-text').textContent = text;
    const link = safeUrl(currentConfig.commissionsLink);
    const req = byId('comm-request');
    req.hidden = closed || !link;
    if (link) req.href = link;
    req.textContent = String(cp.button || '').trim() || 'Request a commission';
    byId('comm-closed').hidden = !closed;
    const note = byId('cm-closed-note');
    note.hidden = !(closed && cp.closedNote);
    note.textContent = cp.closedNote || '';

    const handle = String(cp.handle || '').trim() || siteName();
    byId('cm-band-tl').innerHTML = bandHTML(handle, cp.contact);
    byId('cm-band-br').innerHTML = bandHTML(handle, cp.contact);

    // Tier cards. With no tiers yet, older free-form commission info (or a placeholder) takes their place.
    const info = (currentConfig.commissionsInfo || '').trim();
    const tiers = (cp.tiers || []).filter(t => t && (t.name || t.price || t.image || t.notes));
    galleryLists.tiers = [];
    byId('cm-tiers').innerHTML = tiers.length
        ? tiers.map((t, i) => tierCardHTML(t, i)).join('')
        : info ? '<div class="cm-note prose">' + md(info) + '</div>'
        : '<div class="cm-empty"><h2>Details coming soon</h2><p>Prices and examples will be posted here.</p></div>';
    checkPops(byId('cm-tiers'));
    const extra = byId('comm-info');
    extra.hidden = !(tiers.length && info);
    extra.innerHTML = tiers.length && info ? md(info) : '';

    const hz = byId('cm-hazard');
    hz.hidden = !closed;
    hz.innerHTML = closed ? hazardHTML(cp.tapeWords) : '';
    hz.classList.toggle('is-in', closed);

    const terms = commTermsText(cp);
    byId('cm-terms').hidden = !terms;
    const tt = byId('cm-terms-text');
    tt.innerHTML = terms ? md(terms) : '';
    // Two columns only when there are enough terms to fill them; a line or two reads as one sentence
    tt.classList.toggle('is-short', $$('li, p', tt).length < 4);
    const pic = safeUrl(cp.termsImage || currentConfig.pfpImage || '');
    const pi = byId('cm-terms-pic');
    if (pic) { pi.onerror = () => { pi.hidden = true; }; pi.src = thumbOf(pic); pi.hidden = false; }
    else { pi.hidden = true; pi.removeAttribute('src'); }
}

// The terms as Markdown: the sections from Admin (with what you will and won't draw), or the simple terms box
function commTermsText(cp) {
    const lines = list => (list || []).join('\n').split('\n').map(x => x.trim()).filter(Boolean);
    const parts = (cp.termSections || []).filter(s => s && (String(s.title || '').trim() || lines(s.rules).length))
        .map(s => '**' + (String(s.title || '').trim() || 'Terms') + '**\n' + lines(s.rules).map(r => '- ' + r).join('\n'));
    const will = lines(cp.willDraw), wont = lines(cp.wontDraw);
    if (parts.length && (will.length || wont.length)) parts.push('**What I will and won\'t draw**\n' + (will.length ? '- **Will draw:** ' + will.join(', ') + '\n' : '') + (wont.length ? '- **Won\'t draw:** ' + wont.join(', ') : ''));
    return parts.length ? parts.join('\n\n') : String(cp.terms || '').trim();
}

/* ═════════════════════════════════════════════
   COMMISSIONS: OTHER DESIGNS
   The design picked in Admin › Commissions › Page design (comm.js, comm.css and their fonts) loads the
   first time Commissions opens with it. The original taped poster above needs neither file.
   ═════════════════════════════════════════════ */

const COMM_DESIGNS = ['original', 'event', 'signal', 'strips'];
function commDesign() { const d = commPage().design; return COMM_DESIGNS.includes(d) ? d : 'original'; }
// The number in a price like "$35" or "From 20€"; null for "CUSTOM"
function commAmount(text) { const m = String(text || '').replace(/,/g, '').match(/\d+(?:\.\d+)?/); return m ? Number(m[0]) : null; }
let commShown = '';
const loadComm = () => lazy(['comm.css', 'comm.js'], () => window.NeergComm);
// Everything the page shows, as plain values
function commData() {
    const cfg = currentConfig, cp = commPage();
    const lines = list => (Array.isArray(list) ? list.join('\n') : String(list || '')).split('\n').map(x => x.trim()).filter(Boolean);
    const tiers = (cp.tiers || []).filter(t => t && (t.name || t.price || t.image || t.notes)).map((t, i) => {
        const notes = String(t.notes || '').trim(), img = safeUrl(t.image), price = String(t.price || '').trim();
        const limit = Math.max(0, parseInt(t.limit, 10) || 0), left = Math.max(0, limit - Math.max(0, parseInt(t.taken, 10) || 0));
        const color = normalizeHex(t.color, TIER_COLORS[i % TIER_COLORS.length]);
        return {
            name: String(t.name || '').trim() || 'Tier ' + (i + 1), price: price || 'Ask', amount: commAmount(price),
            color, ink: textOn(color),
            notes: notes ? md(notes) : '', short: notes.split('\n')[0].replace(/[*_`#>]|\[|\]\([^)]*\)/g, '').trim().slice(0, 70),
            img: img ? thumbOf(img) : '', full: img,
            spots: limit ? { full: left === 0, text: left ? left + ' of ' + limit + (limit === 1 ? ' spot' : ' spots') + ' left' : 'Full right now' } : null
        };
    });
    const priced = tiers.find(t => /\d/.test(t.price));
    const sections = (cp.termSections || []).filter(s => s && (String(s.title || '').trim() || lines(s.rules).length))
        .map(s => ({ title: String(s.title || '').trim() || 'Terms', rules: lines(s.rules).map(r => ({ html: md(r) })) }));
    if (!sections.length && String(cp.terms || '').trim()) sections.push({ title: 'Terms', rules: lines(cp.terms).map(r => ({ html: md(r.replace(/^[-*]\s+/, '')) })) });
    const will = lines(cp.willDraw), wont = lines(cp.wontDraw);
    if (will.length || wont.length) sections.push({ title: 'What I will and won\'t draw', rules: (will.length ? [{ lead: 'Will draw:', html: esc(will.join(', ')) }] : []).concat(wont.length ? [{ lead: 'Won\'t draw:', html: esc(wont.join(', ')), wont: true }] : []) });
    // The other designs are printed in reverse: the poster's Ink is their background and its Paper the terms box
    const ink = normalizeHex(cp.ink, COMM_DEFAULTS.ink), paper = normalizeHex(cp.paper, COMM_DEFAULTS.paper);
    return {
        colors: { bg: ink, fg: textOn(ink), paper, paperInk: textOn(paper) },
        design: commDesign(), name: siteName(), title: String(cp.title || '').trim() || 'Commissions',
        open: cp.open !== false, status: (cfg.commissionStatus || '').trim() || (cp.open !== false ? 'Open now' : 'Closed for now'),
        closedNote: String(cp.closedNote || '').trim(), contact: String(cp.contact || '').trim(),
        request: { url: safeUrl(cfg.commissionsLink), text: String(cp.button || '').trim() || 'Make a request' },
        currency: (priced ? priced.price.replace(/[\d.,\s].*$/, '') : '') || '$',
        tiers,
        addons: (cp.addons || []).filter(a => a && String(a.name || '').trim()).map(a => ({ name: String(a.name).trim(), price: String(a.price || '').trim(), amount: commAmount(a.price) })),
        sections, agree: cp.agreeCheck !== false
    };
}
// Near-black or white, whichever reads better on a color
function textOn(hex) { return inkFor(hex) === '#000000' ? '#111111' : '#FFFFFF'; }
function startComm() {
    if (commDesign() === 'original') return;
    loadComm().then(c => {
        if (!c || ui.view !== 'commissions' || commDesign() === 'original') return;
        const data = commData(), key = JSON.stringify(data);
        if (c.shown && key === commShown) return;
        commShown = key;
        c.show(byId('cm-alt'), data);
    });
}
function stopComm() { commShown = ''; if (window.NeergComm) window.NeergComm.hide(); }

// The blue tape across each corner: your name repeated, with the contact line in the middle
function bandHTML(handle, contact) {
    const run = Array.from({ length: 12 }, () => '<span>' + esc(handle) + '<b></b><b></b></span>').join('');
    const chevs = '<i class="cm-chev"></i><i class="cm-chev"></i><i class="cm-chev"></i>';
    const c = String(contact || '').trim();
    return '<span class="cm-band-run l">' + run + '</span>'
        + '<span class="cm-band-mid">' + chevs + (c ? '<span>' + esc(c) + '</span>' + chevs : '') + '</span>'
        + '<span class="cm-band-run">' + run + '</span>';
}

function tierCardHTML(t, i) {
    const color = normalizeHex(t.color, TIER_COLORS[i % TIER_COLORS.length]);
    const name = String(t.name || '').trim() || 'Tier ' + (i + 1);
    const price = String(t.price || '').trim();
    const img = safeUrl(t.image);
    const notes = String(t.notes || '').trim();
    let art;
    if (img) {
        galleryLists.tiers.push({ url: img, type: 'image', postId: null });
        art = '<button type="button" class="cm-art" data-action="open-viewer" data-list="tiers" data-index="' + (galleryLists.tiers.length - 1) + '" aria-label="See the ' + esc(name) + ' example full size">'
            + '<img src="' + esc(thumbOf(img)) + '" alt="" loading="lazy" decoding="async"></button>';
    } else {
        art = '<div class="cm-art is-empty" aria-hidden="true"><span>' + esc(name.charAt(0).toUpperCase()) + '</span></div>';
    }
    return '<article class="cm-tier' + (img && t.pop ? ' wants-pop' : '') + '" style="--tc:' + color + ';--chars:' + Math.max(name.length, 4) + '" data-glare>'
        + ARROWS_SVG
        + '<div class="cm-frame"><h2 class="cm-name"><span>' + esc(name) + '</span></h2>' + art + '</div>'
        + '<span class="cm-ticks" aria-hidden="true"></span>'
        + (notes ? '<div class="cm-info"><span class="cm-bang" aria-hidden="true">!</span><div class="cm-notes">' + md(notes) + '</div></div>' : '')
        + (price ? '<p class="cm-price" style="--pc:' + Math.max(price.length, 3) + '">' + burstSVG('cm-burst-' + i) + '<span class="sr-only">Price: </span><span class="cm-price-text">' + esc(price) + '</span></p>' : '')
        + '</article>';
}

// "Let the art pop out of its frame" is meant for cut-out art. A picture with a solid background would spill
// over the tier's name and notes, so the art only pops out once its edges turn out to be see-through
function seeThrough(img) {
    try {
        const n = 32, c = document.createElement('canvas');
        c.width = c.height = n;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(img, 0, 0, n, n);
        const px = x.getImageData(0, 0, n, n).data, alpha = (i, j) => px[(j * n + i) * 4 + 3];
        let clear = 0;
        for (let k = 0; k < n; k++) clear += [alpha(k, 0), alpha(k, n - 1), alpha(0, k), alpha(n - 1, k)].filter(a => a < 200).length;
        return clear / (n * 4) > 0.1;
    } catch (e) { return true; } // a picture from another website can't be checked, so the setting decides
}
function checkPops(root) {
    $$('.cm-tier.wants-pop', root).forEach(card => {
        const img = $('.cm-art img', card); if (!img) return;
        const go = () => card.classList.toggle('is-pop', img.naturalWidth > 0 && seeThrough(img));
        if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
    });
}

// Colors come from the tier's own color in CSS (.cm-burst rules); the attributes are only a fallback
function burstSVG(id) {
    return '<svg class="cm-burst" viewBox="0 0 220 150" aria-hidden="true"><defs><radialGradient id="' + id + '" cx="50%" cy="50%" r="55%"><stop class="b-s0" offset="0" stop-color="#FFE34A"/><stop class="b-s1" offset=".5" stop-color="#FF9B30"/><stop class="b-s2" offset="1" stop-color="#EE3F2A"/></radialGradient></defs>'
        + '<path class="b-out" d="' + BURST_PATH + '" fill="#C3141B" stroke="#C3141B" stroke-width="22" stroke-linejoin="miter" stroke-miterlimit="12"/>'
        + '<path class="b-band" d="' + BURST_PATH + '" fill="#FFE21C" stroke="#FFE21C" stroke-width="16" stroke-linejoin="miter" stroke-miterlimit="12"/>'
        + '<path class="b-fill" d="' + BURST_PATH + '" fill="url(#' + id + ')" stroke="#D9351E" stroke-width="2"/></svg>';
}

function hazardHTML(words) {
    const list = words && words.length ? words : HAZARD_WORDS;
    let w = 0;
    return HAZARD_LAYOUT.map(([kind, top, tilt], i) => {
        const style = ' style="--t:' + top + '%;--r:' + tilt + 'deg;--d:' + i + '"';
        if (kind === 's') return '<div class="hz s"' + style + '></div>';
        const word = '<span>' + esc(list[w++ % list.length]) + '</span>';
        return '<div class="hz ' + kind + '"' + style + '><div class="hz-run">' + word.repeat(18) + '</div></div>';
    }).join('');
}

// Slap the tape on again each time someone opens the page
function replayTapes() {
    const hz = byId('cm-hazard'); if (!hz || hz.hidden) return;
    hz.classList.remove('is-in'); void hz.offsetWidth; hz.classList.add('is-in');
}

function normalizePlatform(p) {
    const k = String(p || '').toLowerCase().replace('twitter/x', 'twitter').replace(/[^a-z-]/g, '');
    return PLATFORMS[k] ? k : 'other';
}
function socialLinks() {
    let links = currentConfig.socialLinks || [];
    if (!links.length) links = readJSON(KEYS.social, []) || [];
    return links.filter(l => l && safeUrl(l.url));
}
function renderSocialLinks() {
    const links = socialLinks();
    const icons = links.map(l => {
        const key = normalizePlatform(l.platform);
        const label = l.label || l.platform || 'Link';
        return '<a href="' + esc(safeUrl(l.url)) + '" target="_blank" rel="noopener me" aria-label="' + esc(label) + '"><i class="' + PLATFORMS[key].icon + '" aria-hidden="true"></i></a>';
    });
    const hero = byId('hero-social'); if (hero) hero.innerHTML = icons.slice(0, 5).join('');
    ['menu-social', 'footer-social'].forEach(id => { const n = byId(id); if (n) n.innerHTML = icons.join(''); });
    const pills = links.map(l => {
        const key = normalizePlatform(l.platform);
        const brand = PLATFORMS[key].color;
        return '<a class="link-pill" href="' + esc(safeUrl(l.url)) + '" target="_blank" rel="noopener me"' + (brand ? ' style="--brand:' + brand + '"' : '') + '><i class="' + PLATFORMS[key].icon + '" aria-hidden="true"></i>' + esc(l.label || l.platform) + '</a>';
    }).join('');
    const contact = byId('comm-contact');
    if (contact) contact.innerHTML = links.length ? '<p>Questions? Reach out on</p><div class="link-list" style="margin-top:0">' + pills + '</div>' : '';
}

function renderMarquee() {
    const s = bannerSettings();
    const box = byId('marquee'), track = byId('marquee-track');
    if (!box || !track) return;
    const items = (s.items && s.items.length ? s.items : String(s.text || '').split('\n')).map(t => String(t).trim()).filter(Boolean);
    if (!s.visible || !items.length) { box.hidden = true; return; }
    box.hidden = false;
    if (s.bgColor) box.style.setProperty('--band', s.bgColor); else box.style.removeProperty('--band');
    if (s.textColor) box.style.setProperty('--band-ink', s.textColor); else box.style.removeProperty('--band-ink');
    box.style.setProperty('--speed', (Number(s.speed) || 20) + 's');
    const sep = s.separator || '✦';
    let run = '';
    for (let i = 0; i < 4; i++) run += items.map(t => '<span data-sep="' + esc(sep) + '">' + esc(t.toUpperCase()) + '</span>').join('');
    track.innerHTML = run + run;
}

/* ═════════════════════════════════════════════
   LOADING YOUR DATA
   ═════════════════════════════════════════════ */

function loadScript(src) {
    return new Promise(resolve => {
        const s = document.createElement('script');
        s.src = src + '?v=' + Date.now();
        s.onload = () => resolve(true);
        s.onerror = () => resolve(false);
        document.head.appendChild(s);
    });
}

/* A data file that exists but didn't load (offline, server hiccup) must never be saved over from this page:
   the save would replace the live file with this page's empty copy. A file that isn't there yet is fine. */
const loadFailed = new Set();
const LOAD_FAILED_MSG = 'Some of your site\'s files didn\'t load, so saving is paused to keep them safe. Refresh the page and try again.';
async function noteLoadFailure(src) {
    if (IS_LOCAL_FILE) return;
    try { const r = await fetch(src + '?v=' + Date.now(), { method: 'HEAD', cache: 'no-store' }); if (r.status === 404) return; } catch (e) {}
    loadFailed.add(src);
}

function decodeGlobal(name) {
    if (typeof window[name] === 'undefined') return undefined;
    try { return JSON.parse(base64ToUnicode(window[name])); }
    catch (e) { console.error('[NEERG] Could not read ' + name, e); return null; }
}

function mergeConfig(siteConfig) {
    if (!siteConfig) return;
    currentConfig = { ...currentConfig, ...siteConfig, colors: { ...DEFAULT_DARK, ...(siteConfig.colors || {}) } };
    // Older saves kept a few things only in this browser; pull them in if the site file lacks them
    if (!currentConfig.socialLinks || !currentConfig.socialLinks.length) { const l = readJSON(KEYS.social, null); if (Array.isArray(l) && l.length) currentConfig.socialLinks = l; }
    if (!currentConfig.bannerSettings) { const b = readJSON(KEYS.banner, null); if (b) currentConfig.bannerSettings = b; }
    if (!currentConfig.pfpRingStyle) { const r = readJSON(KEYS.ring, null); if (r) currentConfig.pfpRingStyle = r; }
    const ri = String(currentConfig.reactionIcon || 'thumb');
    currentConfig.reactionIcon = /^thumb/.test(ri) ? 'thumb' : /^arrow/.test(ri) ? 'arrow' : 'faces';
}

function parseSystemData() {
    const system = decodeGlobal('AZUMINT_SYSTEM');
    let sys = system;
    if (!sys && IS_LOCAL_FILE) {
        const local = readJSON(KEYS.system, null);
        if (local && local.adminHash) sys = local;
    }
    if (sys) {
        savedAt = Number(sys.savedAt) || 0;
        globalAdminHash = sys.adminHash || null;
        globalSalt = sys.salt || null;
        globalAuthToken = sys.authToken || null;
        globalApiKey = sys.apiKey || null;
        mergeConfig(sys.siteConfig);
    }

    // Posts and comics are in system.js. A site that hasn't saved since they moved there still has them in posts.js and comics.js
    const list = (key, name, file, local) => {
        if (sys && Array.isArray(sys[key])) return sys[key];
        const own = decodeGlobal(name);
        if (Array.isArray(own)) return own;
        if (own !== undefined) loadFailed.add(file); // it's there but can't be read, so nothing may be saved over it
        return IS_LOCAL_FILE ? readJSON(local, []) || [] : [];
    };
    postsCache = list('posts', 'AZUMINT_POSTS', 'posts.js', KEYS.posts);
    comicsCache = list('comics', 'AZUMINT_COMICS', 'comics.js', KEYS.comics);

    const inter = decodeGlobal('AZUMINT_INTERACTIONS');
    interactionsRemote = cleanInteractions((inter && typeof inter === 'object') ? inter : (IS_LOCAL_FILE ? readJSON(KEYS.interactions, {}) : {}));
    pendingOps = readJSON(KEYS.ops, []) || [];
    rebuildInteractions();

    postsCache = postsCache.filter(p => p && p.id != null);
    comicsCache = comicsCache.filter(c => c && c.id != null);
    return !!sys;
}

/* ═════════════════════════════════════════════
   ROUTING (#/gallery, #/post/123, #/comics/5/2)
   ═════════════════════════════════════════════ */

function viewHash(view) { return view === 'home' || !view ? '#/' : '#/' + view; }

function parseHash() {
    let raw = location.hash.replace(/^#\/?/, '');
    try { raw = decodeURIComponent(raw); } catch (e) {}
    const r = { view: 'home', post: null, comic: null, page: null, character: null };
    if (/^\d+$/.test(raw)) { r.view = null; r.post = Number(raw); return r; }
    const parts = raw.split('/').filter(Boolean);
    if (!parts.length) return r;
    if (parts[0] === 'post' && parts[1]) { r.view = null; r.post = Number(parts[1]); return r; }
    if (parts[0] === 'characters') { r.view = 'characters'; if (parts[1]) r.character = Number(parts[1]); return r; }
    if (parts[0] === 'comics') {
        r.view = 'comics';
        if (parts[1]) r.comic = Number(parts[1]);
        if (parts[2]) r.page = Math.max(0, Number(parts[2]) - 1);
        return r;
    }
    if (VIEWS.includes(parts[0])) r.view = parts[0];
    return r;
}

function setHash(hash, replace) {
    if (location.hash === hash || (hash === '#/' && !location.hash)) return;
    if (replace) history.replaceState(null, '', hash);
    else history.pushState(null, '', hash);
}

function route() {
    if (!dataReady) return;
    const r = parseHash();
    if (r.post != null) {
        if (!ui.view) showView('home');
        if (Modals.isOpen(byId('comic-overlay'))) closeComicGallery(true);
        openPost(r.post, 0, { fromRoute: true });
        updateTitle();
        return;
    }
    if (ui.post.id != null) closePost(true);
    if (Modals.isOpen(byId('viewer'))) closeViewer();
    // A different character on the Characters page is a new page, without switching views
    const charChange = r.view === 'characters' && ui.view === 'characters' && ui.character !== r.character;
    if (r.view === 'characters') ui.character = r.character;
    showView(r.view);
    if (charChange) { renderCharacters(); window.scrollTo(0, 0); }
    if (r.view === 'comics' && r.comic) {
        openComicGallery(r.comic, { fromRoute: true });
        if (r.page != null) openReader(r.comic, r.page, { fromRoute: true });
        else if (ui.reader.id != null) closeReader(true);
    } else {
        if (ui.reader.id != null) closeReader(true);
        if (ui.comic.id != null) closeComicGallery(true);
    }
    updateTitle();
}

/* ═════════════════════════════════════════════
   ABOUT
   The cover picked in Admin (about.js, about.css and its fonts) loads the first time About opens
   and only runs while About is on screen.
   ═════════════════════════════════════════════ */

const ABOUT_STYLES = ['broadcast', 'mixtape', 'spectrum'];
let aboutShown = '';
const loadAbout = () => lazy(['about.css', 'about.js'], () => window.NeergAbout);
// Everything a cover shows, as plain values
function aboutData() {
    const cfg = currentConfig, name = siteName();
    const two = n => String(n).padStart(2, '0');
    const nos = postNumbers();
    const dated = p => Number(p.id) > 1e12 ? new Date(Number(p.id)) : null;
    const posts = shownPosts().filter(p => firstImage(p) && !(cfg.blurNsfw && isNsfw(p))).sort((a, b) => b.id - a.id).slice(0, 6).map(p => {
        const d = dated(p), no = nos.get(p.id);
        return { id: p.id, img: safeUrl(thumbOf(firstImage(p))), no, label: excerpt(p.content, 48) || 'No.' + no, tag: stampTag(p), date: formatDate(p), md: d ? two(d.getMonth() + 1) + '.' + two(d.getDate()) : '', year: d ? String(d.getFullYear()) : '' };
    });
    const years = shownPosts().map(dated).filter(Boolean).map(d => d.getFullYear());
    const newest = shownPosts().map(dated).filter(Boolean).sort((a, b) => b - a)[0];
    const comic = comicsCache.slice().sort((a, b) => b.id - a.id)[0];
    const letters = name.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    const bio = cfg.aboutBio || readJSON(KEYS.bio, null) || readText(KEYS.bio);
    return {
        style: ABOUT_STYLES.includes(cfg.aboutStyle) ? cfg.aboutStyle : ABOUT_STYLES[0],
        name, tagline: cfg.tagline || '',
        bio: bio ? md(bio) : '<p>' + esc(name) + ' hasn\'t written a bio yet.</p>',
        initials: letters ? letters.charAt(0) + letters.slice(-1) : 'ART',
        posts,
        counts: { posts: shownPosts().length, boards: new Set(shownPosts().flatMap(p => postTags(p).map(t => t.toLowerCase()))).size, comics: comicsCache.length },
        comicCover: comic ? comicCover(comic) : '',
        status: (cfg.commissionStatus || '').trim(),
        open: commPage().open !== false,
        links: socialLinks().map(l => ({ label: l.label || l.platform || 'Link', url: safeUrl(l.url), icon: PLATFORMS[normalizePlatform(l.platform)].icon })),
        years: years.length ? (Math.min(...years) === Math.max(...years) ? String(years[0]) : Math.min(...years) + '–' + Math.max(...years)) : String(new Date().getFullYear()),
        updated: newest ? two(newest.getMonth() + 1) + '—' + two(newest.getDate()) : '',
        updatedYear: String((newest || new Date()).getFullYear())
    };
}
function startAbout() {
    loadAbout().then(about => {
        if (!about || ui.view !== 'about') return;
        const data = aboutData(), key = JSON.stringify(data);
        if (about.shown && key === aboutShown) return;
        aboutShown = key;
        about.show(byId('about-root'), data);
    });
}
function stopAbout() { aboutShown = ''; if (window.NeergAbout) window.NeergAbout.hide(); }
// Data or settings changed: redraw the cover if it's on screen
function renderAbout() { if (ui.view === 'about') startAbout(); }

function showView(view) {
    if (!VIEWS.includes(view)) view = 'home';
    closeMobileMenu();
    if (ui.view === view) return;
    const leaving = ui.view;
    ui.view = view;
    $$('.view').forEach(sec => { sec.hidden = sec.dataset.view !== view; });
    $$('[data-view-link]').forEach(a => {
        if (a.dataset.viewLink === view) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
    });
    updateNavPill();
    window.scrollTo(0, 0);
    updateScrollState();

    if (leaving === 'admin' && Studio.dirty) applyTheme();
    if (view === 'home') { renderComicBar(); fitHome(); scheduleFeatured(); } else stopFeatured();
    if (view === 'gallery') renderGallery();
    if (view === 'characters') renderCharacters();
    if (view === 'comics') renderComics();
    if (view === 'commissions') { replayTapes(); startComm(); } else if (leaving === 'commissions') stopComm();
    if (view === 'about') startAbout(); else if (leaving === 'about') stopAbout();
    if (view === 'admin') renderAdminView();
}

function updateNavPill() {
    const nav = byId('mainnav'), pill = byId('mainnav-pill');
    if (!nav || !pill) return;
    const active = $('a[aria-current="page"]', nav);
    if (!active || nav.offsetParent === null) { pill.style.opacity = '0'; return; }
    pill.style.opacity = '1';
    pill.style.width = active.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + active.offsetLeft + 'px)';
}

// Staggered menu (idea from React Bits): the top bar sits above it, so the Menu button turns into Close in place
let menuCloseTimer = 0;
function openMobileMenu() {
    const m = byId('mobile-menu'), btn = byId('menu-btn');
    clearTimeout(menuCloseTimer);
    m.classList.add('is-open'); m.setAttribute('aria-hidden', 'false');
    btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-label', 'Close menu');
    document.documentElement.classList.add('is-locked', 'is-menu-open');
}
function closeMobileMenu() {
    const m = byId('mobile-menu'), btn = byId('menu-btn');
    if (!m || !m.classList.contains('is-open')) return;
    m.classList.remove('is-open'); m.setAttribute('aria-hidden', 'true');
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open menu');
    if (!Modals.stack.length) document.documentElement.classList.remove('is-locked');
    // Keep the top bar on top until the panel has slid away
    clearTimeout(menuCloseTimer);
    menuCloseTimer = setTimeout(() => document.documentElement.classList.remove('is-menu-open'), reduceMotion() ? 0 : 340);
}
function toggleMobileMenu() { if (byId('mobile-menu').classList.contains('is-open')) closeMobileMenu(); else openMobileMenu(); }

let scrollTicking = false;
function updateScrollState() {
    const y = window.scrollY;
    const hero = byId('hero-strip');
    const overHero = ui.view === 'home' && hero && y < hero.offsetHeight - 70;
    document.documentElement.classList.toggle('is-over-hero', !!overHero);
    const top = byId('to-top'); if (top) top.classList.toggle('is-visible', y > 700);
    scrollTicking = false;
}

/* ═════════════════════════════════════════════
   POST HELPERS
   ═════════════════════════════════════════════ */

function getInteractions(id) { return interactionsCache[id] || { likes: 0, dislikes: 0, comments: [] }; }
function commentCount(id) { return (getInteractions(id).comments || []).length; }
// Read once and kept in memory: every tile asks for it, and reading storage for each one adds up
let myReactionsCache = null;
function myReactions() { return myReactionsCache || (myReactionsCache = readJSON(KEYS.reactions, {}) || {}); }
function postScore(p) { const i = getInteractions(p.id); return (i.likes || 0) - (i.dislikes || 0) * 0.5 + commentCount(p.id) * 0.5; }

function sortPosts(list, sort) {
    const arr = list.slice();
    const likes = p => getInteractions(p.id).likes || 0;
    switch (sort) {
        case 'oldest': arr.sort((a, b) => a.id - b.id); break;
        case 'popular': arr.sort((a, b) => likes(b) - likes(a) || b.id - a.id); break;
        case 'unpopular': arr.sort((a, b) => likes(a) - likes(b) || b.id - a.id); break;
        case 'discussed': arr.sort((a, b) => commentCount(b.id) - commentCount(a.id) || b.id - a.id); break;
        default: arr.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.id - a.id);
    }
    return arr;
}

function filteredPosts() {
    const f = ui.feed;
    const q = f.q.trim().toLowerCase();
    let list = shownPosts().filter(p => {
        if (f.tag !== 'all' && !postTags(p).some(t => t.toLowerCase() === f.tag)) return false;
        if (q) {
            const hay = (plainText(p.content) + ' ' + postTags(p).join(' ')).toLowerCase();
            if (!q.split(/\s+/).every(w => hay.includes(w))) return false;
        }
        return true;
    });
    return sortPosts(list, f.sort);
}

function reactionIcons() {
    const style = currentConfig.reactionIcon;
    if (style === 'arrow') return ['<i class="fa-solid fa-arrow-up" aria-hidden="true"></i>', '<i class="fa-solid fa-arrow-down" aria-hidden="true"></i>'];
    if (style === 'faces') return [esc(currentConfig.likeLabel || '(^∇^)'), esc(currentConfig.dislikeLabel || '(;へ:)')];
    return ['<i class="fa-solid fa-thumbs-up" aria-hidden="true"></i>', '<i class="fa-solid fa-thumbs-down" aria-hidden="true"></i>'];
}

function reactsHTML(post, opts = {}) {
    const ints = getInteractions(post.id);
    const mine = myReactions()[post.id];
    const [lIcon, dIcon] = reactionIcons();
    let html = '';
    if (currentConfig.reactionsEnabled) {
        html += '<button class="react like' + (mine === 'like' ? ' is-on' : '') + '" data-action="react" data-id="' + post.id + '" data-type="like" aria-pressed="' + (mine === 'like') + '" aria-label="Like, ' + (ints.likes || 0) + ' so far">' + lIcon + '<span>' + (ints.likes || 0) + '</span></button>';
        html += '<button class="react dislike' + (mine === 'dislike' ? ' is-on' : '') + '" data-action="react" data-id="' + post.id + '" data-type="dislike" aria-pressed="' + (mine === 'dislike') + '" aria-label="Dislike, ' + (ints.dislikes || 0) + ' so far">' + dIcon + '<span>' + (ints.dislikes || 0) + '</span></button>';
    }
    if (currentConfig.allowComments && !opts.noComments) {
        const n = commentCount(post.id);
        html += '<a class="meta-link" href="#/post/' + post.id + '" data-action="open-post" data-id="' + post.id + '" data-focus="comments" aria-label="' + plural(n, 'comment') + '"><i class="fa-regular fa-comment" aria-hidden="true"></i>' + n + '</a>';
    }
    return html;
}

/* ═════════════════════════════════════════════
   HOME: HERO, FEATURED, FEED
   ═════════════════════════════════════════════ */

function renderHero() {
    const strip = byId('hero-strip'); if (!strip) return;
    const s = bannerSettings();
    const count = clamp(parseInt(s.panelCount, 10) || 4, 2, 4);
    let panels = [];
    // Newest image posts, used for auto mode and to fill any empty manual slots
    const pool = sortPosts(shownPosts(), 'oldest').reverse().filter(p => firstImage(p) && !(currentConfig.blurNsfw && isNsfw(p)));
    const manual = s.bannerMode === 'manual' ? (s.bannerImages || []).map(safeUrl) : [];
    const used = new Set(manual.filter(Boolean));
    let next = 0;
    for (let i = 0; i < count; i++) {
        const url = manual[i];
        if (url) {
            const owner = postsCache.find(p => mediaList(p).includes(url));
            panels.push({ url, id: owner ? owner.id : null });
            continue;
        }
        while (pool[next] && used.has(firstImage(pool[next]))) next++;
        const p = pool[next++];
        panels.push(p ? { url: firstImage(p), id: p.id } : { url: '', id: null });
    }
    strip.innerHTML = panels.map((p, i) => {
        if (!p.url) return '<div class="hero-panel is-empty" style="--i:' + i + '"></div>';
        const img = '<img src="' + esc(thumbOf(p.url)) + '" alt="" decoding="async"' + (i > 1 ? ' loading="lazy"' : '') + '>';
        if (p.id == null) return '<div class="hero-panel" style="--i:' + i + '">' + img + '</div>';
        return '<a class="hero-panel" style="--i:' + i + '" href="#/post/' + p.id + '" data-action="open-post" data-id="' + p.id + '" aria-label="Open recent work ' + (i + 1) + '">' + img + '</a>';
    }).join('');
}

function featuredPosts() {
    const mode = currentConfig.featuredMode || 'recent';
    if (mode === 'off') return [];
    let list = shownPosts().filter(p => firstImage(p) && !(currentConfig.blurNsfw && isNsfw(p)));
    if (mode === 'popular') list.sort((a, b) => postScore(b) - postScore(a) || b.id - a.id);
    else if (mode === 'pinned') list = list.filter(p => p.pinned).sort((a, b) => b.id - a.id);
    else list.sort((a, b) => b.id - a.id);
    return list.slice(0, 5);
}

/* The featured page: up to five pieces laid out as one comic page. The featured one fills the big panel. Pressing a
   small panel swaps it in, and the page moves on by itself every few seconds.
   For each number of pieces, these are the panels' corners as x,y (the big panel first), on a page of 1156 x 676,
   or 334 x 606 on phones */
const FEATURE_MS = 7000, FACE_MS = 2600, FEATURE_NEW_DAYS = 14;
const FC_WIDE = { w: 1156, h: 676, pages: [
    ['0,0 1156,0 1156,676 0,676'],
    ['0,0 760,0 682,676 0,676', '775,0 1156,0 1156,676 697,676'],
    ['0,0 660,0 582,676 0,676', '675,0 1156,0 1156,310 635,345', '633,361 1156,326 1156,676 597,676'],
    ['0,0 660,0 582,676 0,676', '675,0 1156,0 1156,268 640,308', '638,323 890,304 847,676 597,676', '905,303 1156,283 1156,676 862,676'],
    ['0,0 660,0 582,676 0,676', '675,0 1156,0 1156,268 640,308', '638,323 806,310 764,676 597,676', '821,309 980,297 940,676 779,676', '995,296 1156,283 1156,676 955,676']
] };
const FC_TALL = { w: 334, h: 606, pages: [
    ['0,0 334,0 334,606 0,606'],
    ['0,0 334,0 334,378 0,404', '0,413 334,387 334,606 0,606'],
    ['0,0 334,0 334,378 0,404', '0,413 170,400 157,606 0,606', '178,399 334,387 334,606 165,606'],
    ['0,0 334,0 334,378 0,404', '0,413 114,404 101,606 0,606', '122,404 224,396 211,606 109,606', '232,395 334,387 334,606 219,606'],
    ['0,0 334,0 334,378 0,404', '0,413 83,407 70,606 0,606', '91,406 167,400 153,606 78,606', '175,399 251,393 237,606 161,606', '259,392 334,387 334,606 245,606']
] };
const fcPhone = window.matchMedia('(max-width: 700px)');
fcPhone.addEventListener('change', () => placeFeatured());
function postTitle(p) { return excerpt(p.content, 34) || stampTag(p) || 'Untitled piece'; }

function renderFeatured() {
    const sec = byId('featured'), page = byId('feat-page');
    const list = ui.featured.list = featuredPosts();
    sec.hidden = !list.length;
    if (!list.length) { stopFeatured(); return; }
    ui.featured.i = Math.min(ui.featured.i, list.length - 1);
    page.dataset.n = list.length;
    page.innerHTML = list.map((p, k) => '<button type="button" class="fc-pan" data-id="' + p.id + '" data-index="' + k + '"><img src="' + esc(thumbOf(firstImage(p))) + '" alt="" decoding="async"><span class="fc-name" aria-hidden="true">' + esc(postTitle(p)) + '</span></button>').join('')
        + '<div class="fc-words" id="feat-words"></div>';
    showFeatured();
}

function showFeatured() {
    const p = ui.featured.list[ui.featured.i];
    if (!p) return;
    placeFeatured();
    const title = postTitle(p), likes = currentConfig.reactionsEnabled ? getInteractions(p.id).likes || 0 : 0;
    const facts = [stampTag(p), formatDate(p)].filter(Boolean).map(esc).join(' · ');
    const isNew = Number(p.id) > Date.now() - FEATURE_NEW_DAYS * 864e5;
    byId('feat-words').innerHTML = '<div class="fc-cap' + (title.length > 18 ? ' is-long' : '') + '"><h2>' + esc(title) + '</h2>'
        + '<p>' + facts + (likes ? '<span>' + (facts ? '<i> · </i>' : '') + plural(likes, 'like') + '</span>' : '') + '</p></div>'
        + (isNew ? '<div class="fc-new"><svg viewBox="33 28 160 94" preserveAspectRatio="none" aria-hidden="true"><path d="M37 67 61 62 60 51 75 49 74 33 97 44 108 36 120 41 138 32 141 50 183 42 156 64 178 71 164 79 182 89 154 92 156 102 141 104 135 118 115 107 101 114 90 107 68 114 73 97 56 94 55 81Z"/></svg><b>New</b></div>' : '')
        + '<a class="fc-go" href="#/post/' + p.id + '" data-action="open-post" data-id="' + p.id + '">View piece</a>';
    scheduleFeatured();
    startSketch(p);
}

/* A featured piece that has a sketch (see hasSketch) shows both: the big panel fades from the finished piece to the
   sketch and back, again and again */
function startSketch(p) {
    clearTimeout(ui.featured.fade);
    $$('.fc-pan.is-sketch').forEach(el => el.classList.remove('is-sketch'));
    if (!hasSketch(p) || reduceMotion()) return;
    const pan = $('.fc-pan.is-big'), url = safeUrl(p.sketch), im = new Image();
    const flip = () => {
        const away = featuredAway();
        if (!away) pan.classList.toggle('is-sketch');
        ui.featured.fade = setTimeout(flip, away ? 1000 : FACE_MS);
    };
    im.onload = () => {
        if (!pan.isConnected || !pan.classList.contains('is-big')) return; // moved on while it loaded
        if (!$('.fc-sketch', pan)) $('img', pan).insertAdjacentHTML('afterend', '<img class="fc-sketch" src="' + esc(url) + '" alt="">');
        clearTimeout(ui.featured.fade);
        ui.featured.fade = setTimeout(flip, FACE_MS);
        scheduleFeatured(FACE_MS * 3 - 100); // finished, sketch, finished, then the next piece
    };
    im.src = url;
}

// Puts each piece in its panel, counting on from the featured one. A panel's box and its cut-out are both in percent, so the page can be any size
function placeFeatured() {
    const list = ui.featured.list, n = list.length, layout = fcPhone.matches ? FC_TALL : FC_WIDE;
    // Phones show three panels at most. The other pieces wait unseen in the last one until it's their turn
    const shown = fcPhone.matches ? Math.min(n, 3) : n;
    const pc = v => +(v * 100).toFixed(2) + '%';
    $$('.fc-pan', byId('feat-page')).forEach((el, k) => {
        const slot = (k - ui.featured.i + n) % n, big = slot === 0, title = postTitle(list[k]);
        const corners = layout.pages[shown - 1][Math.min(slot, shown - 1)].split(' ').map(c => c.split(',').map(Number));
        const xs = corners.map(c => c[0]), ys = corners.map(c => c[1]);
        const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
        el.style.cssText = 'left:' + pc(x / layout.w) + ';top:' + pc(y / layout.h) + ';width:' + pc(w / layout.w) + ';height:' + pc(h / layout.h)
            + ';--cut:polygon(' + corners.map(c => pc((c[0] - x) / w) + ' ' + pc((c[1] - y) / h)).join(',') + ')';
        el.classList.toggle('is-big', big);
        el.classList.toggle('is-off', slot >= shown);
        el.dataset.action = big ? 'open-post' : 'featured-pick';
        el.setAttribute('aria-label', (big ? 'View ' : 'Feature ') + title);
        if (!big) return;
        byId('feat-page').style.setProperty('--edge', pc(corners[1][0] / layout.w));
        // The small copy is enough for a small panel. The big one gets the full picture, once it's here
        const img = $('img', el), full = firstImage(list[k]);
        if (img.getAttribute('src') !== full) { const im = new Image(); im.onload = () => { img.src = full; }; im.src = full; }
    });
}

function featuredGo(i) {
    const n = ui.featured.list.length; if (!n) return;
    ui.featured.i = (i + n) % n;
    showFeatured();
}
// Nobody is looking at the page right now
function featuredAway() {
    const r = byId('featured').getBoundingClientRect();
    return document.hidden || ui.view !== 'home' || Modals.stack.length || r.bottom < 0 || r.top > innerHeight;
}
// Waits while the tab is hidden, a pop-up is open, the page is off screen, or someone has the mouse or keyboard on it.
// After a wait it gives the piece its full time again
function scheduleFeatured(wait = FEATURE_MS) {
    stopFeatured();
    if (reduceMotion() || ui.view !== 'home' || ui.featured.list.length < 2) return;
    ui.featured.timer = setTimeout(() => {
        const sec = byId('featured');
        const busy = featuredAway() || sec.querySelector(':focus-visible') || (sec.matches(':hover') && window.matchMedia('(hover: hover)').matches);
        if (busy) { scheduleFeatured(1000); ui.featured.waited = true; }
        else if (ui.featured.waited) { ui.featured.waited = false; scheduleFeatured(); }
        else featuredGo(ui.featured.i + 1);
    }, wait);
}
function stopFeatured() { clearTimeout(ui.featured.timer); ui.featured.timer = null; }

function renderTagChips() {
    const box = byId('feed-tags'); if (!box) return;
    const counts = new Map();
    shownPosts().forEach(p => postTags(p).forEach(t => {
        const k = t.toLowerCase();
        if (!counts.has(k)) counts.set(k, { name: t, n: 0 });
        counts.get(k).n++;
    }));
    const tags = Array.from(counts.entries()).sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0]));
    if (ui.feed.tag !== 'all' && !counts.has(ui.feed.tag)) ui.feed.tag = 'all';
    box.hidden = !tags.length;
    box.innerHTML = '<button class="chip" data-action="filter-tag" data-tag="all" aria-pressed="' + (ui.feed.tag === 'all') + '">All <span class="n">' + shownPosts().length + '</span></button>'
        + tags.map(([k, v]) => '<button class="chip" data-action="filter-tag" data-tag="' + esc(k) + '" aria-pressed="' + (ui.feed.tag === k) + '">' + esc(v.name) + ' <span class="n">' + v.n + '</span></button>').join('');
}

// Post numbers: the oldest post is No.1
function postNumbers() { return new Map(postsCache.slice().sort((a, b) => a.id - b.id).map((p, i) => [p.id, i + 1])); }
function stampTag(post) { const t = postTags(post); return t.find(x => x.toLowerCase() !== 'nsfw') || t[0] || ''; }

// low: the tile sits a little lower, so every other column steps down
function tileHTML(post, no, low) {
    const media = mediaList(post);
    const first = media[0] || '';
    const type = first ? getMediaType(first) : 'none';
    const date = formatDate(post);
    const veiled = isVeiled(post);
    const cap = excerpt(post.content, 140);
    const tag = stampTag(post);
    let visual = '';
    if (type === 'image') visual = '<img src="' + esc(thumbOf(first)) + '" alt="' + esc(post.alt || cap || 'Artwork from ' + date) + '" loading="lazy" decoding="async" class="is-loading">';
    else if (type === 'video') visual = '<video src="' + esc(first) + '" muted loop playsinline preload="metadata" data-hoverplay></video>';
    else if (type === 'audio') visual = '<div class="tile-audio"><i class="fa-solid fa-music" aria-hidden="true"></i></div>';
    else visual = '<div class="tile-text"><p>' + esc(excerpt(post.content, 320)) + '</p></div>';

    let badges = '';
    if (post.pinned) badges += '<span class="badge pin"><i class="fa-solid fa-thumbtack" aria-hidden="true"></i>Pinned</span>';
    if (hasSketch(post)) badges += '<span class="badge"><i class="fa-solid fa-feather" aria-hidden="true"></i>Sketch</span>';
    if (type === 'video') badges += '<span class="badge right"><i class="fa-solid fa-play" aria-hidden="true"></i>Video</span>';
    else if (media.length > 1) badges += '<span class="badge right"><i class="fa-regular fa-images" aria-hidden="true"></i>' + media.length + '</span>';

    const veil = veiled ? '<button class="veil" data-action="reveal" data-id="' + post.id + '"><i class="fa-regular fa-eye-slash" aria-hidden="true"></i>Sensitive<small>Tap to show</small></button>' : '';
    const del = isAdminLoggedIn ? '<button class="tile-del" data-action="delete-post" data-id="' + post.id + '" aria-label="Delete post"><i class="fa-regular fa-trash-can" aria-hidden="true"></i></button>' : '';
    return '<article class="tile' + (veiled ? ' is-veiled' : '') + (low ? ' is-low' : '') + '" data-id="' + post.id + '">'
        + '<div class="tile-frame"><a class="tile-media' + (type === 'none' ? ' is-text' : '') + '" href="#/post/' + post.id + '" data-action="open-post" data-id="' + post.id + '"' + (type === 'none' ? '' : ' aria-label="Open post from ' + esc(date) + '"') + '>' + visual + '<span class="tile-badges">' + badges + '</span></a>' + veil + '</div>'
        + '<div class="tile-line"><span>No.' + no + (tag ? ' · ' + esc(tag) : '') + '</span><time>' + esc(date) + '</time></div>'
        + (type !== 'none' && cap ? '<p class="tile-cap">' + esc(cap) + '</p>' : '')
        + '<div class="tile-meta"><span class="reacts">' + reactsHTML(post) + '</span>' + del + '</div>'
        + '</article>';
}

// keep: how many tiles are already on screen (Show more), so only the new ones get added
function renderFeed(keep = 0) {
    const grid = byId('feed-grid'); if (!grid) return;
    const all = filteredPosts();
    // Round each batch up to whole rows so the grid never ends on a half-empty row
    const cols = ui.feed.cols = feedColumns();
    const shown = all.slice(0, Math.ceil(ui.feed.limit / cols) * cols);
    const count = byId('feed-count');
    const filtering = ui.feed.tag !== 'all' || ui.feed.q.trim();
    if (count) {
        const n = filtering ? all.length : shownPosts().length;
        count.textContent = n + ' ' + (filtering ? (n === 1 ? 'match' : 'matches') : (n === 1 ? 'post' : 'posts'));
    }
    if (!shownPosts().length) {
        grid.innerHTML = '<div class="empty"><h3>Nothing posted yet</h3><p>New work will show up here.</p>' + (isAdminLoggedIn ? '<a class="btn btn-primary" href="#/admin">Make your first post</a>' : '') + '</div>';
    } else if (!all.length) {
        grid.innerHTML = '<div class="empty"><h3>No posts match that</h3><p>Try a different word or tag.</p><button class="btn" data-action="clear-filters">Show all posts</button></div>';
    } else {
        const nos = postNumbers(), have = keep ? $$('.tile', grid) : [];
        const tile = (p, i) => tileHTML(p, nos.get(p.id), cols > 2 && i % cols % 2 === 1);
        if (keep && have.length === keep && have.every((t, i) => shown[i] && Number(t.dataset.id) === shown[i].id)) grid.insertAdjacentHTML('beforeend', shown.slice(keep).map((p, i) => tile(p, keep + i)).join(''));
        else grid.innerHTML = shown.map(tile).join('');
    }
    const more = byId('feed-more');
    if (more) {
        const left = all.length - shown.length;
        more.hidden = left <= 0;
        more.textContent = 'Show more (' + left + ' left)';
    }
}

function feedColumns() {
    const grid = byId('feed-grid');
    if (!grid || !grid.offsetParent) return 1;
    return getComputedStyle(grid).gridTemplateColumns.split(' ').length;
}

function renderHome() { renderHero(); renderWip(); renderFeatured(); renderTagChips(); renderFeed(); renderComicBar(); renderSliders(); renderAbout(); armScheduleTimer(); }
// Puts a scheduled post up on time for visitors who already have the site open
let scheduleTimer = 0;
function armScheduleTimer() {
    clearTimeout(scheduleTimer);
    const next = postsCache.filter(isScheduled).reduce((m, p) => Math.min(m, p.at), Infinity) - Date.now();
    if (next < 864e5) scheduleTimer = setTimeout(() => { renderHome(); if (ui.view === 'gallery') renderGallery(); }, next + 500);
}

// The comic picked in Admin (Site info), or the newest one; 'off' hides it
function recommendedComic() {
    const pick = currentConfig.recommendedComic;
    if (pick === 'off') return null;
    const list = comicsCache.filter(c => (c.pages || []).length).sort((a, b) => b.id - a.id);
    return list.find(c => String(c.id) === String(pick)) || list[0] || null;
}
// The comic half of the bar under Recent works: where you left off, or where to start
function renderComicBar() {
    const box = byId('rec-comic'); if (!box) return;
    const c = recommendedComic();
    box.hidden = !c;
    if (!c) { box.innerHTML = ''; return; }
    const n = c.pages.length, title = c.title || 'Untitled', cover = comicCover(c);
    const p = comicProgress()[c.id];
    const midway = p != null && p > 0 && p < n - 1;
    const pct = midway ? Math.round((p + 1) / n * 100) : 0;
    box.href = '#/comics/' + c.id + '/' + (midway ? p + 1 : 1);
    box.innerHTML = (cover ? '<img src="' + esc(thumbOf(cover)) + '" alt="" loading="lazy" decoding="async">' : '<span class="ha-next-empty" aria-hidden="true">' + esc(title.charAt(0).toUpperCase()) + '</span>')
        + '<span class="ha-next-text"><span class="ha-kicker">' + (midway ? 'Keep reading' : 'Next stop') + ' · Comics</span><strong>' + esc(title) + '</strong><span>' + (midway ? 'Page ' + (p + 1) + ' of ' + n : plural(n, 'page')) + '</span>'
        + (comicNext(c) ? '<span class="cd-line">' + cdClock() + '<span>New page ' + cdSpan(comicNext(c).at, 'day') + '</span></span>' : '') + '</span>'
        + '<span class="ha-lines" aria-hidden="true" style="--pct:' + pct + '%"><i></i><i></i><i></i></span>'
        + '<span class="ha-btn">' + (midway ? 'Keep reading' : 'Start reading') + ' <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>';
}

/* ═════════════════════════════════════════════
   HOME: WORKING ON
   A peek at what's on the desk, set in Admin › Site info: a teaser picture made in Admin (only the teaser is
   on the site, never the work in progress itself), a title and a line, the stage and how far along it is.
   It's a wide card under the banner, or a small card in the bar at the bottom of Home. Once the finished post
   is picked, the card says so and links to it. Saved in the settings as
   wip: { on, place, show, img, spot, title, note, stage, pct, post, updated }.
   ═════════════════════════════════════════════ */
const WIP_STAGES = ['Sketch', 'Lines', 'Colors', 'Shading', 'Done'];
function wipNow() {
    const w = currentConfig.wip;
    if (!w || !w.on) return null;
    const post = w.post != null && w.post !== '' ? shownPosts().find(p => String(p.id) === String(w.post)) || null : null;
    return post || w.img ? { w, post } : null;
}
function wipAgo(t) { const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'; }
function renderWip() {
    const big = byId('wip'), mini = byId('wip-mini'); if (!big || !mini) return;
    const s = wipNow(), bar = !!s && s.w.place === 'bar';
    big.hidden = !s || bar; mini.hidden = !s || !bar;
    big.innerHTML = ''; mini.innerHTML = '';
    if (!s) return;
    const { w, post } = s, done = !!post;
    const pct = done ? 100 : clamp(Math.round(Number(w.pct) || 0), 0, 100);
    const stage = clamp(Number(w.stage) || 0, 0, WIP_STAGES.length - 1);
    // Finished: the post's own picture. Before that: the teaser, framed on its peek spot
    const pic = done ? thumbOf(firstImage(post)) : w.img;
    const spot = !done && w.show === 'peek' && Array.isArray(w.spot) ? ' style="object-position:' + (w.spot[0] * 100).toFixed(1) + '% ' + (w.spot[1] * 100).toFixed(1) + '%"' : '';
    const img = pic ? '<img src="' + esc(safeUrl(pic)) + '" alt=""' + spot + ' decoding="async">' : '';
    const title = esc(w.title || (done ? postTitle(post) : 'Something new'));
    const meter = '<span class="wip-bar" role="img" aria-label="' + pct + '% done" style="--f:' + (pct / 100) + '"><i></i></span>';
    const see = done ? '<a class="wip-see" href="#/post/' + post.id + '">See it <span aria-hidden="true">→</span></a>' : '';
    const kick = done ? '<span class="wip-kick">✦ Just finished</span>' : '<span class="wip-kick"><i class="wip-rec" aria-hidden="true"></i>On my desk right now</span>';
    const when = done ? 'Posted ' + formatDate(post) : w.updated ? 'Updated ' + wipAgo(w.updated) : '';
    const el = bar ? mini : big;
    el.classList.toggle('is-done', done);
    if (bar) {
        mini.innerHTML = '<span class="wip-mini-pic">' + img + '</span><span class="wip-mini-text">'
            + '<span class="ha-kicker">' + (done ? '✦ Just finished' : '<i class="wip-rec" aria-hidden="true"></i>Now drawing') + '</span><strong>' + title + '</strong>' + meter
            + '<span class="wip-sub">' + (done ? 'Out now' : esc(WIP_STAGES[stage]) + ' · ' + pct + '%') + '</span>' + see + '</span>';
        return;
    }
    big.innerHTML = '<div class="wip-peek"><span class="wip-tape" aria-hidden="true"></span><span class="wip-pic">' + img + '</span>'
        + (done ? '<span class="wip-stamp" aria-hidden="true">Finished!</span>' : '') + '<span class="wip-cap" aria-hidden="true">' + (done ? 'Out now' : 'WIP · no peeking') + '</span></div>'
        + '<div class="wip-text">' + kick + '<h2 class="wip-title">' + title + '</h2>'
        + (done ? '<p class="wip-note">It\'s finished and posted.</p>' + see
            : (w.note ? '<p class="wip-note">' + esc(w.note) + '</p>' : '')
              + '<ol class="wip-stages" aria-label="Stage">' + WIP_STAGES.map((n, i) => '<li class="' + (i < stage ? 'is-done' : i === stage ? 'is-now' : '') + '"' + (i === stage ? ' aria-current="step"' : '') + '>' + n + '</li>').join('') + '</ol>')
        + '</div><div class="wip-meter"><span class="wip-n">' + pct + '<small>%</small></span>' + meter + (when ? '<span class="wip-sub">' + when + '</span>' : '') + '</div>';
}

/* Home: the side sliders. Tall columns beside Recent works (a sideways band on phones) that show one piece at a
   time and keep moving on their own. Admin picks the style:
     event     a tall event banner in the picture's own colors
     cinema    a cinema front: marquee, poster case, what's next and a ticket
     takeover  both sides and a strip over Recent works show one piece together
     original  the plain picture over its own blurred copy
   (Class names here steer clear of "ad", "banner" and "sponsor": ad blockers hide those) */
const SLIDER_DEFAULTS = { style: 'event', where: 'both', show: 'random', picks: [], own: [], secs: 5, dir: 'up' };
function sliderSettings(s) {
    const saved = s || currentConfig.homeSliders || {}, out = Object.assign({}, SLIDER_DEFAULTS, saved);
    if (!SLIDE_LOOKS[out.style]) out.style = SLIDER_DEFAULTS.style;
    // Saved before there were styles: the 3 seconds it started with are too short to read these
    if (!saved.style && Number(saved.secs) === 3) out.secs = SLIDER_DEFAULTS.secs;
    return out;
}
// One shuffle per visit, so a re-render keeps the same order. The right side starts half way through, so both sides never show the same piece at once
let sliderOrder = [];
function sliderSlides(s, side) {
    const art = shownPosts().filter(p => firstImage(p) && !(currentConfig.blurNsfw && isNsfw(p))).sort((a, b) => b.id - a.id);
    const nos = postNumbers(), likes = p => currentConfig.reactionsEnabled ? getInteractions(p.id).likes || 0 : 0;
    const top = art.reduce((m, p) => likes(p) > (m ? likes(m) : 0) ? p : m, null);
    const isNew = id => Number(id) > Date.now() - FEATURE_NEW_DAYS * 864e5;
    // say, kind and facts are the extra words the promo styles use; the original style shows kicker, title and cta
    const postSlide = p => ({ img: firstImage(p), href: '#/post/' + p.id, post: p.id, kicker: 'No.' + nos.get(p.id) + (stampTag(p) ? ' · ' + stampTag(p) : ''), title: postTitle(p), alt: p.alt, cta: 'View',
        say: isNew(p.id) ? 'New art' : p === top ? 'Most liked' : 'Now showing', kind: stampTag(p) || 'Artwork', facts: [likes(p) ? plural(likes(p), 'like') : '', formatDate(p)], go: 'See it' });
    const comics = comicsCache.filter(c => comicCover(c)).sort((a, b) => b.id - a.id)
        .map(c => { const pages = plural((c.pages || []).length, 'page'); return { img: comicCover(c), href: '#/comics/' + c.id, kicker: 'Comic · ' + pages, title: c.title || 'Untitled', cta: 'Read',
            say: isNew(c.id) ? 'New comic' : 'Free to read', kind: 'Comic', facts: [pages, formatDate(c)], go: 'Read it' }; });
    const rotate = list => side === 'R' ? list.slice(Math.floor(list.length / 2)).concat(list.slice(0, Math.floor(list.length / 2))) : list;
    if (sliderOrder.length !== art.length) {
        const order = art.map((p, i) => i);
        for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        sliderOrder = order;
    }
    const mixed = rotate(sliderOrder).map(i => art[i]).slice(0, 10);
    switch (s.show) {
        case 'newest': return rotate(art.slice(0, 10).map(postSlide));
        case 'pick': return rotate(s.picks.map(id => art.find(p => String(p.id) === String(id))).filter(Boolean).map(postSlide));
        case 'comics': return rotate(comics);
        case 'own': return rotate(s.own.filter(o => safeUrl(o.img)).map(o => ({ img: safeUrl(o.img), href: safeUrl(o.link), external: true, kicker: '', title: '', cta: o.link ? 'Open' : '', say: 'Now showing', kind: '', facts: [], go: 'Open', bare: true })));
        case 'mix': {
            const a = mixed.map(postSlide), list = [], cp = commPage(), status = (currentConfig.commissionStatus || '').trim(), tiers = (cp.tiers || []).length;
            const ad = a[2] ? Object.assign({}, a[2], { href: '#/commissions', post: null, promo: true, kicker: 'Commissions', title: status || 'Commissions', cta: 'See tiers',
                name: String(cp.title || '').trim() || 'Commissions', say: status || (cp.open === false ? 'Closed for now' : 'Open now'), kind: 'Drawn for you', facts: [tiers ? plural(tiers, 'tier') : ''], go: 'See tiers' }) : null;
            [a[0], comics[0], a[1], ad, a[3], comics[1], a[4]].forEach(x => { if (x) list.push(x); });
            return rotate(list);
        }
        default: return mixed.map(postSlide);
    }
}

function slideLink(sl) { return sl.href ? ' href="' + esc(sl.href) + '"' + (sl.post ? ' data-action="open-post" data-id="' + sl.post + '"' : '') + (sl.external ? ' target="_blank" rel="noopener"' : '') : ''; }
// Each style's markup for one slide: sl is the slide, w its words (made safe), n its place in list
const SLIDE_LOOKS = {
    original(sl, w, n) {
        const text = sl.title || sl.kicker ? '<span class="ha-slide-text">' + (sl.kicker ? '<span class="ha-kicker">' + esc(sl.kicker) + '</span>' : '') + (sl.title ? '<b>' + esc(sl.title) + '</b>' : '') + (sl.cta ? '<span class="ha-cta">' + sl.cta + ' <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>' : '') + '</span>' : '';
        return '<' + w.tag + ' class="ha-slide' + (n ? '' : ' is-on') + (sl.promo ? ' is-promo' : '') + '"' + slideLink(sl) + '><img class="ha-slide-bg" src="' + w.img + '" alt="" loading="lazy" decoding="async">'
            + '<span class="ha-slide-body"><img class="ha-slide-art" src="' + w.img + '" alt="' + esc(sl.alt || sl.title || '') + '" loading="lazy" decoding="async">' + text + '</span></' + w.tag + '>';
    },
    event(sl, w, n) {
        // Enough repeats that half the tape is always wider than the column, so it loops without a gap
        const tape = (cls, words) => { const one = words.join(' / ') + ' / ', half = one.repeat(Math.ceil(110 / one.length)); return '<span class="ev-tape' + cls + '" style="--t:' + Math.round(half.length / 7) + 's" aria-hidden="true"><span>' + esc(half + half) + '</span></span>'; };
        const name = sl.name || sl.title;
        return '<' + w.tag + ' class="rl ev' + (n ? '' : ' is-on') + (sl.bare ? ' is-bare' : '') + '"' + w.tint + w.label + slideLink(sl) + '>'
            + (sl.bare ? '' : '<span class="ev-back" aria-hidden="true">' + (w.name + ' ').repeat(Math.max(2, Math.ceil(40 / name.length))) + '</span><span class="ev-top"><b>' + esc(siteName()) + '</b><span>' + w.kind + '</span></span>')
            + '<span class="ev-pic"><span class="ev-slab"></span>' + w.art + '</span>'
            + (sl.bare ? '' : tape(' is-low', [name, sl.facts[0] || sl.kind]) + tape('', [sl.say]))
            + '<span class="ev-text">' + (sl.bare ? '' : '<b class="ev-title rl-fit">' + w.name + '</b>' + (w.facts ? '<span class="ev-fact">' + w.facts + '</span>' : '')) + (sl.href ? '<span class="ev-go">' + w.go + '</span>' : '') + '</span></' + w.tag + '>';
    },
    cinema(sl, w, n, list) {
        const next = [1, 2].slice(0, list.length - 1).map(k => (n + k) % list.length);
        return '<div class="rl ci' + (n ? '' : ' is-on') + '"><div class="ci-sign"><i class="ci-bulbs" aria-hidden="true"></i><i class="ci-bulbs is-side" aria-hidden="true"></i><div class="ci-board"><span class="ci-say rl-fit">' + w.say + '</span><b class="ci-title rl-fit">' + w.name + '</b></div></div>'
            + '<' + w.tag + ' class="ci-case"' + (sl.href ? ' tabindex="-1" aria-hidden="true"' : '') + slideLink(sl) + '>' + w.art + '</' + w.tag + '>'
            + (sl.bare ? '' : '<p class="ci-cred">' + [w.kind].concat(w.first || []).join(', ') + (w.date ? '<br>' + w.date : '') + '</p>')
            + (next.length ? '<div class="ci-next"><p>Next up</p>' + next.map(k => '<button type="button" data-action="slide-pick" data-n="' + k + '" aria-label="Show ' + esc(list[k].name || list[k].title || 'the next one') + '"><img src="' + esc(thumbOf(list[k].img)) + '" alt="" loading="lazy" decoding="async"></button>').join('') + '</div>' : '')
            + (sl.href ? '<a class="ci-ticket"' + w.label + slideLink(sl) + '><b>' + w.go + '</b><span aria-hidden="true">' + esc(siteName()) + '</span></a>' : '') + '</div>';
    },
    takeover(sl, w, n, list, strip) {
        const open = '<' + w.tag + ' class="rl tk' + (strip ? ' is-strip' : '') + (n ? '' : ' is-on') + '"' + w.tint + w.label + (strip ? ' tabindex="-1"' : '') + slideLink(sl) + '>', close = '</' + w.tag + '>';
        const more = [w.kind].concat(w.first || []).filter(Boolean).join(', ');
        if (strip) return open + '<b class="tk-line rl-fit">' + w.name + '</b><span class="tk-side">' + w.say + (more ? '<br>' + more : '') + '</span>' + close;
        return open + w.art + '<span class="tk-tall" aria-hidden="true"><b class="rl-fit">' + w.name + '</b></span>'
            + '<span class="tk-end"><b class="tk-name rl-fit">' + w.name + '</b><b class="tk-say rl-fit">' + w.say + '</b>' + (more || w.date ? '<span class="tk-more">' + [more, w.date].filter(Boolean).join('<br>') + '</span>' : '') + (sl.href ? '<span class="tk-go">' + w.go + '</span>' : '') + '</span>' + close;
    }
};
// Fonts beyond the site's own, fetched only when a style that uses them is on the page
const SLIDER_FONTS = { event: 'Barlow+Condensed:wght@600;700', cinema: 'Barlow+Condensed:wght@600;700&family=League+Gothic', takeover: 'Archivo:wdth,wght@62..125,500..900' };
function loadSliderFont(style) {
    if (!SLIDER_FONTS[style] || byId('slider-font-' + style)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet'; link.id = 'slider-font-' + style;
    link.href = 'https://fonts.googleapis.com/css2?family=' + SLIDER_FONTS[style] + '&display=swap';
    document.head.appendChild(link);
}
function slideHTML(sl, n, list, style, strip) {
    const img = thumbOf(sl.img), name = sl.name || sl.title || siteName(), facts = (sl.facts || []).filter(Boolean).map(esc), t = slideTints.get(img);
    return SLIDE_LOOKS[style](sl, {
        tag: sl.href ? 'a' : 'span', img: esc(img), art: '<img class="rl-art" src="' + esc(img) + '" alt="" loading="lazy" decoding="async">',
        name: esc(name), say: esc(sl.say), kind: esc(sl.kind), go: esc(sl.go), first: facts.length > 1 || sl.promo ? facts[0] : '', date: sl.promo ? '' : facts[facts.length - 1] || '', facts: facts.join(', '),
        label: ' aria-label="' + [esc(name), esc(sl.kind)].concat(facts, sl.href ? esc(sl.go) : []).filter(Boolean).join(', ') + '"',
        tint: ' data-pic="' + esc(img) + '"' + (t ? ' style="' + tintCSS(t) + '"' : '')
    }, n, list, strip);
}
// Sliders with the same `set` change together, as one
function fillRail(rail, slides, s, set) {
    if (!rail) return;
    rail.hidden = !slides.length;
    if (!slides.length) { rail.innerHTML = ''; return; }
    loadSliderFont(s.style);
    rail.innerHTML = '<div class="ha-win' + (s.style === 'original' ? '' : ' rl-win') + '"><div class="ha-track" data-style="' + s.style + '" data-secs="' + s.secs + '" data-dir="' + s.dir + '"' + (set ? ' data-set="' + set + '"' : '') + '>'
        + slides.map((sl, i) => slideHTML(sl, i, slides, s.style, rail.id === 'rail-top')).join('') + '</div></div>';
    rail.firstChild.firstChild.at = Date.now();
    fitSlide($('.is-on', rail));
}
function renderSliders() {
    const s = sliderSettings(), mid = byId('ha-mid'); if (!mid) return;
    const off = s.where === 'off', all = s.style === 'takeover', set = all ? 'home' : '';
    mid.dataset.rails = s.where;
    mid.dataset.style = s.style;
    const left = off ? [] : sliderSlides(s, 'L'), right = off || all || s.where !== 'both' ? left : sliderSlides(s, 'R');
    fillRail(byId('rail-l'), left, s, set);
    fillRail(byId('rail-r'), right, s, set);
    fillRail(byId('rail-top'), all ? left : [], s, set);
    fillRail(byId('rail-band'), left, s, set);
}

/* The promo styles take their colors from the picture itself: the strongest color fills the background, and the
   strongest one that's clearly different goes on the tape, slab and button. Skin tones count for less, or every
   character would make a beige ad. A black and white picture, or one from another website, gets the site's accent */
const slideTints = new Map();
const tintCSS = t => '--a:' + t.a + ';--ink:' + textOn(t.a) + ';--b:' + t.b + ';--on:' + textOn(t.b);
function pictureTint(img) {
    const W = 24, H = 36, bins = Array.from({ length: 24 }, () => [0, 0, 0, 0]);
    const hex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
    let px;
    try {
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(img, 0, 0, W, H);
        px = x.getImageData(0, 0, W, H).data;
    } catch (e) { return null; }
    for (let i = 0; i < px.length; i += 4) {
        const r = px[i], g = px[i + 1], b = px[i + 2], hi = Math.max(r, g, b), d = hi - Math.min(r, g, b), l = (hi * 2 - d) / 510;
        if (px[i + 3] < 200 || d < 40) continue;
        const hue = (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
        const skin = hue > 8 && hue < 45 && l > .4 && d / 255 / (1 - Math.abs(2 * l - 1) || 1) < .75;
        const w = d / 255 * (skin ? .3 : 1), bin = bins[Math.floor(hue / 15) % 24];
        bin[0] += w; bin[1] += r * w; bin[2] += g * w; bin[3] += b * w;
    }
    // Neighboring hues count as one color
    const found = bins.map((b, i) => { const m = [bins[(i + 23) % 24], b, bins[(i + 1) % 24]], w = m.reduce((n, q) => n + q[0], 0); return { i, own: b[0], w, hex: w ? hex(...[1, 2, 3].map(k => m.reduce((n, q) => n + q[k], 0) / w)) : '' }; }).filter(f => f.own).sort((a, b) => b.w - a.w);
    if (!found.length || found[0].w < W * H * .012) return null;
    const a = found[0], { r, g, b } = hexToRgb(a.hex), light = luminance(a.hex) > .18;
    const other = found.find(f => Math.min(Math.abs(f.i - a.i), 24 - Math.abs(f.i - a.i)) >= 3 && f.w > a.w * .018 && contrastRatio(f.hex, a.hex) >= 1.7);
    return { a: a.hex, b: other ? other.hex : light ? hex(r * .16, g * .16, b * .16) : hex(r + (255 - r) * .62, g + (255 - g) * .62, b + (255 - b) * .62) };
}
function tintSlides(img) {
    const own = img.closest('[data-pic]'); if (!own) return;
    const pic = own.dataset.pic;
    if (!slideTints.has(pic)) slideTints.set(pic, pictureTint(img));
    const t = slideTints.get(pic);
    if (t) $$('.rl[data-pic]').forEach(el => { if (el.dataset.pic === pic) el.style.cssText = tintCSS(t); });
}

// Big words start at their style's largest size and come down until the longest word fits and they take no more lines than --lines
function fitSlide(slide) {
    if (!slide || !slide.classList.contains('rl') || !slide.offsetWidth) return;
    const size = slide.offsetWidth + 'x' + slide.offsetHeight;
    if (slide.fitAt === size) return;
    slide.fitAt = size;
    $$('.rl-fit', slide).forEach(el => {
        el.style.fontSize = el.style.overflowWrap = '';
        if (!el.offsetWidth) return;
        const cs = getComputedStyle(el), lines = Number(cs.getPropertyValue('--lines')) || 2, tall = cs.writingMode !== 'horizontal-tb';
        let px = parseFloat(cs.fontSize);
        const line = parseFloat(cs.lineHeight) / px;
        const over = () => (tall ? el.scrollHeight > el.clientHeight + 1 : el.scrollWidth > el.clientWidth + 1) || Math.round((tall ? el.offsetWidth : el.offsetHeight) / (px * line)) > lines;
        while (px > 13 && over()) { px *= .94; el.style.fontSize = px.toFixed(1) + 'px'; }
        if (over()) el.style.overflowWrap = 'anywhere';
    });
}
function showSlide(t, n) {
    const cur = $('.is-on', t), next = t.children[n];
    t.at = Date.now();
    if (!next || next === cur) return;
    if (t.dataset.style === 'original') {
        // The next picture jumps to the side it comes in from, then both slide at once
        next.classList.add('is-next');
        void next.offsetWidth;
        next.classList.remove('is-next');
        next.classList.add('is-on');
        cur.classList.remove('is-on');
        return;
    }
    // The next one covers the last, which stays under it until the one after
    Array.from(t.children).forEach(el => el.classList.remove('is-was', 'is-on', 'is-go'));
    cur.classList.add('is-was');
    next.classList.add('is-on');
    fitSlide(next);
    next.classList.add('is-go');
}
// One clock moves every slider on screen; one in a hidden view or box has no layout and is skipped
const canHover = window.matchMedia('(hover: hover)');
function stepSliders() {
    const sets = new Map(), still = document.hidden || reduceMotion();
    $$('.ha-track').forEach(t => { const key = t.dataset.set || t; sets.set(key, (sets.get(key) || []).concat(t)); });
    sets.forEach(set => {
        const seen = set.filter(t => t.offsetParent), t = seen[0]; if (!t) return;
        seen.forEach(x => fitSlide($('.is-on', x)));
        if (still || t.children.length < 2) return;
        // The promo styles have things to read and press, so they wait while the mouse or keyboard is on them
        if (t.dataset.style !== 'original' && seen.some(x => (canHover.matches && x.matches(':hover')) || x.querySelector(':focus-visible'))) { set.forEach(x => { x.at = Date.now(); }); return; }
        if (Date.now() - (t.at || 0) < Number(t.dataset.secs) * 1000) return;
        const n = (Array.from(t.children).indexOf($('.is-on', t)) + 1) % t.children.length;
        set.forEach(x => showSlide(x, n));
    });
}

// After a resize, or on coming back to Home, refit the feed to the new width
function fitHome() {
    if (ui.view !== 'home') return;
    if (postsCache.length && feedColumns() !== ui.feed.cols) renderFeed();
}

function refreshReactionsUI(postId) {
    if (isPageKey(postId)) { refreshReaderTalk(); return; }
    const post = postsCache.find(p => p.id === postId); if (!post) return;
    $$('.tile[data-id="' + postId + '"] .reacts').forEach(n => { n.innerHTML = reactsHTML(post); });
    if (ui.post.id === postId) renderEngage(post);
}

/* ═════════════════════════════════════════════
   GALLERY
   ═════════════════════════════════════════════ */

function boardsData() {
    const map = new Map();
    shownPosts().filter(p => mediaList(p).length).sort((a, b) => b.id - a.id).forEach(p => {
        const tags = postTags(p); const list = tags.length ? tags : ['Untagged'];
        list.forEach(t => {
            const k = t.toLowerCase();
            if (!map.has(k)) map.set(k, { key: k, name: t, items: [] });
            mediaList(p).forEach(url => map.get(k).items.push({ url, type: getMediaType(url), postId: p.id, nsfw: isNsfw(p) }));
        });
    });
    return Array.from(map.values()).sort((a, b) => b.items.length - a.items.length);
}

function allMediaItems() {
    const items = [];
    shownPosts().filter(p => mediaList(p).length).sort((a, b) => b.id - a.id)
        .forEach(p => mediaList(p).forEach(url => items.push({ url, type: getMediaType(url), postId: p.id, nsfw: isNsfw(p) })));
    return items;
}

// Zine gallery: the classic paper colors (used when the theme can't supply enough), card inks, and each polaroid's tilt and tape
const ZINE_COLORS = ['#F2C230', '#E8752A', '#7DB46C', '#E88AAE', '#6FB1E0', '#C9A7F5'];
const ZINE_INK = '#2B2B2B', ZINE_CREAM = '#FFFDF6';
const ZINE_TILTS = [-1.5, 1.2, -0.8, 1.8, 1, -1.6, 0.8, -1.2];
const ZINE_TAPES = ['rgba(242,194,48,.75)', 'rgba(125,180,108,.75)', 'rgba(232,117,42,.7)', 'rgba(58,166,242,.6)', 'rgba(201,167,245,.75)'];
const ALL_BOARD = '__all';

// Polaroids for items[from..to); each keeps its place in the whole list for numbering, tilt and the viewer
function polaHTML(items, listName, from = 0, to = items.length) {
    if (!items.length) return '<div class="empty"><h3>No images here yet</h3></div>';
    const alts = new Map(postsCache.filter(p => p.alt).map(p => [p.id, p.alt]));
    const sketched = new Set(postsCache.filter(hasSketch).map(p => p.id + ' ' + mediaList(p)[0]));
    return items.slice(from, to).map((m, j) => {
        const i = from + j;
        const veil = currentConfig.blurNsfw && m.nsfw && !ui.revealed.has(m.postId);
        let inner;
        if (m.type === 'video') inner = '<video src="' + esc(m.url) + '" muted loop playsinline preload="metadata" data-hoverplay></video><span class="badge"><i class="fa-solid fa-play" aria-hidden="true"></i></span>';
        else if (m.type === 'audio') inner = '<span class="tile-audio" style="position:relative;aspect-ratio:1"><i class="fa-solid fa-music" aria-hidden="true"></i></span>';
        else { const sz = sizeOf(m.url); inner = '<img src="' + esc(thumbOf(m.url)) + '" alt="" loading="lazy" decoding="async" class="is-loading"' + (sz ? ' style="aspect-ratio:' + sz[0] + ' / ' + sz[1] + '"' : '') + '>'; }
        const n = items.length - i, cap = m.part ? 'Part ' + String(m.part).padStart(2, '0') : 'No. ' + n;
        return '<button class="zg-pola' + (veil ? ' is-veiled' : '') + '" style="--r:' + ZINE_TILTS[i % ZINE_TILTS.length] + 'deg;--tape:' + ZINE_TAPES[i % ZINE_TAPES.length] + '" data-action="open-viewer" data-list="' + listName + '" data-index="' + i + '" aria-label="View ' + (m.part ? 'part ' + m.part + ' of ' + m.of : 'piece ' + n) + ' full size' + (alts.has(m.postId) ? ': ' + esc(alts.get(m.postId)) : '') + '">'
            + '<span class="zg-tape" aria-hidden="true"></span>'
            + '<span class="zg-pola-img">' + inner + (sketched.has(m.postId + ' ' + m.url) ? '<span class="badge zg-sketch"><i class="fa-solid fa-feather" aria-hidden="true"></i>Sketch</span>' : '') + (veil ? '<span class="veil"><i class="fa-regular fa-eye-slash" aria-hidden="true"></i>Sensitive</span>' : '') + '</span>'
            + '<span class="zg-pola-cap">' + cap + '</span></button>';
    }).join('');
}

/* A board shows its pictures in batches of BOARD_STEP, with Show more for the rest. Each batch is its own block
   of columns, so the pictures already on screen stay put when the next batch comes in below them */
function renderBoardGrid(items, from) {
    const grid = byId('board-grid'), shown = Math.min(items.length, ui.gallery.limit);
    let html = '';
    for (let k = from; k < Math.max(shown, 1); k += BOARD_STEP) html += '<div class="zg-polas">' + polaHTML(items, 'board', k, Math.min(k + BOARD_STEP, shown)) + '</div>';
    if (from) grid.insertAdjacentHTML('beforeend', html); else grid.innerHTML = html;
    const more = byId('board-more'), left = items.length - shown;
    more.hidden = left <= 0;
    more.textContent = 'Show more (' + left + ' left)';
}

// "All media" is a board of its own, ahead of the tag boards
function galleryBoards(tagBoards) {
    const all = allMediaItems();
    return all.length ? [{ key: ALL_BOARD, name: 'All media', items: all }].concat(tagBoards) : tagBoards;
}

/* Each board's preview shows three pictures picked at random from it, a new mix on every visit (they stay
   put while you browse). Boards skip pictures an earlier board already shows, so boards that share most
   of their posts still look different. */
const PREVIEW_SEED = Math.floor(Math.random() * 2147483646) + 1;
function boardPreviews(boards) {
    const used = new Set(), picks = new Map();
    boards.forEach((b, i) => {
        let s = (PREVIEW_SEED + i * 7919) % 2147483647 || 1;
        const rand = () => (s = s * 16807 % 2147483647) / 2147483647;
        const mixed = b.items.filter(m => m.type === 'image').map(m => [rand(), m]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
        const pick = mixed.filter(m => !used.has(m.url)).concat(mixed.filter(m => used.has(m.url))).slice(0, 3);
        pick.forEach(m => used.add(m.url));
        picks.set(b.key, pick);
    });
    return picks;
}

// Long board and comic titles shrink until their longest word fits on one line. CSS divides the title's
// width by that word's width in em (--fit), measured here at the size the title shows at, since the font
// draws a little wider as it gets smaller
const fitCtx = document.createElement('canvas').getContext('2d');
function fitTitles(root) {
    $$('.zg-card-title', root).forEach(t => {
        const words = t.textContent.split(/\s+/).filter(Boolean);
        if (!words.length) return;
        for (let pass = 0; pass < 2; pass++) {
            const cs = getComputedStyle(t), px = parseFloat(cs.fontSize), ls = parseFloat(cs.letterSpacing) || 0;
            fitCtx.font = cs.fontWeight + ' ' + px + 'px ' + cs.fontFamily;
            const em = Math.max(...words.map(w => (fitCtx.measureText(w).width + ls * w.length) / px));
            t.style.setProperty('--fit', em.toFixed(3));
        }
    });
}

function zineCardHTML(b, i, pics) {
    const blur = currentConfig.blurNsfw;
    const newest = postsCache.find(p => p.id === (b.items[0] || {}).postId);
    const stickers = pics.map(m => '<span class="zg-sticker' + (blur && m.nsfw ? ' is-veiled' : '') + '"><img src="' + esc(thumbOf(m.url)) + '" alt="" loading="lazy" decoding="async"></span>').join('');
    return '<button class="zg-card zg-paper' + (i === 0 ? ' is-wide' : '') + '" style="' + zineSlot(i) + '" data-action="open-board" data-key="' + esc(b.key) + '">'
        + '<span class="zg-card-text">'
        + '<span class="zg-card-title">' + esc(b.name) + '</span>'
        + '<span class="zg-card-meta"><span><strong>' + plural(b.items.length, 'piece') + '</strong>' + (b.key === ALL_BOARD ? 'Everything, every board' : 'Board ' + String(i).padStart(2, '0')) + '</span>'
        + (newest ? '<span><strong>Latest</strong>' + esc(formatDate(newest)) + '</span>' : '') + '</span>'
        + '<span class="zg-open">Open board <span aria-hidden="true">→</span></span>'
        + '</span>'
        + '<span class="zg-stickers n' + pics.length + '" aria-hidden="true">' + stickers + (blur && pics.some(m => m.nsfw) ? '<span class="zg-reveal">Sensitive</span>' : '') + '</span>'
        + '</button>';
}

function renderGalleryId(tagBoards) {
    byId('zg-name').textContent = siteName();
    const tag = (currentConfig.tagline || '').trim();
    const t = byId('zg-tag'); t.textContent = tag; t.hidden = !tag;
    byId('zg-boards').textContent = tagBoards.length;
    byId('zg-pieces').textContent = shownPosts().filter(p => mediaList(p).length).length;
    byId('zg-media').textContent = allMediaItems().some(m => m.type === 'video') ? 'Images & video' : 'Images';
    const pfp = safeUrl(currentConfig.pfpImage), img = byId('zg-pfp'), fb = byId('zg-pfp-fallback');
    fb.textContent = siteName().trim().charAt(0).toUpperCase() || '✦';
    if (pfp) { img.onerror = () => { img.hidden = true; fb.hidden = false; }; img.src = thumbOf(pfp); img.hidden = false; fb.hidden = true; }
    else { img.hidden = true; img.removeAttribute('src'); fb.hidden = false; }
}

let galleryLists = { all: [], board: [], tiers: [] };
function renderGallery() {
    const g = ui.gallery;
    const tagBoards = boardsData();
    const boards = galleryBoards(tagBoards);
    renderGalleryId(tagBoards);
    const boardsEl = byId('gallery-boards'), boardEl = byId('gallery-board');
    const open = g.board ? (seriesBoard(g.board) || boards.find(x => x.key === g.board)) : null;
    if (!open) g.board = null;
    const seriesEl = byId('gallery-series'), series = siteSeries().filter(s => seriesPosts(s).length);
    boardsEl.hidden = !!open;
    boardEl.hidden = !open;
    seriesEl.hidden = !!open || !series.length;
    if (open) {
        setZineSlot(byId('board-head'), open.series ? siteSeries().indexOf(open.series) + 2 : boards.indexOf(open));
        byId('board-title').textContent = open.name;
        byId('board-count').textContent = open.series ? plural(open.items.length, 'part') + ', in order' : plural(open.items.length, 'piece');
        const desc = byId('board-desc'); desc.textContent = open.series ? open.series.desc || '' : ''; desc.hidden = !desc.textContent;
        galleryLists.board = open.items;
        renderBoardGrid(open.items, 0);
        fitTitles(byId('board-head'));
        return;
    }
    seriesEl.innerHTML = series.map((s, i) => seriesCardHTML(s, i, i === 0 && series.length % 2 === 1)).join('');
    fitTitles(seriesEl);
    const previews = boardPreviews(boards);
    boardsEl.innerHTML = boards.length ? boards.map((b, i) => zineCardHTML(b, i, previews.get(b.key))).join('')
        : '<div class="empty"><h3>No boards yet</h3><p>Boards are made from post tags. Tag your posts and they\'ll group here.</p></div>';
    fitTitles(boardsEl);
}

/* ═════════════════════════════════════════════
   CHARACTERS
   One card per character (Admin › Characters). A character's art is every post carrying their tag, so their
   page keeps itself up to date. Their page shows the reference picture, bio, colors, who they're often drawn
   with, and their pieces as polaroids.
   ═════════════════════════════════════════════ */

function siteCharacters() { return (currentConfig.characters || []).filter(c => c && c.name && c.id != null); }
function tagKey(t) { return String(t || '').trim().replace(/^#+/, '').toLowerCase(); }
function characterPosts(c) {
    const k = tagKey(c.tag); if (!k) return [];
    return shownPosts().filter(p => mediaList(p).length && postTags(p).some(t => tagKey(t) === k)).sort((a, b) => b.id - a.id);
}
function characterItems(c) {
    const items = [];
    characterPosts(c).forEach(p => mediaList(p).forEach(url => items.push({ url, type: getMediaType(url), postId: p.id, nsfw: isNsfw(p) })));
    return items;
}
function characterColors(c) { return (c.colors || []).filter(h => /^#[0-9a-f]{6}$/i.test(h)); }
// Who shares the most pieces with this character
function oftenWith(c, list) {
    const mine = new Set(characterPosts(c).map(p => p.id));
    return list.filter(o => o !== c).map(o => ({ o, n: characterPosts(o).filter(p => mine.has(p.id)).length }))
        .filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 4).map(x => x.o);
}
// The Characters links only show once there's a character to show
function syncCharactersNav() {
    const on = siteCharacters().length > 0;
    $$('[data-view-link="characters"], [data-nav="characters"]').forEach(a => { const li = a.closest('li'); (li || a).hidden = !on; });
}

function characterCardHTML(c, i, wide) {
    const posts = characterPosts(c), count = characterItems(c).length, img = safeUrl(c.img), blur = currentConfig.blurNsfw;
    const strip = posts.filter(p => firstImage(p)).slice(0, 3);
    const stickers = strip.map(p => '<span class="zg-sticker' + (blur && isNsfw(p) ? ' is-veiled' : '') + '"><img src="' + esc(thumbOf(firstImage(p))) + '" alt="" loading="lazy" decoding="async"></span>').join('');
    const colors = characterColors(c);
    return '<a class="zg-card zg-paper zc-card zch-card' + (wide ? ' is-wide' : '') + '" style="' + zineSlot(i) + '" href="#/characters/' + esc(c.id) + '">'
        + '<span class="zc-cover">' + (img ? '<img src="' + esc(thumbOf(img)) + '" alt="" loading="lazy" decoding="async">' : '<span class="zc-cover-empty" aria-hidden="true">' + esc(c.name.charAt(0).toUpperCase()) + '</span>') + '</span>'
        + '<span class="zg-card-text">'
        + '<span class="zg-card-title">' + esc(c.name) + '</span>'
        + (c.role ? '<span class="zch-role">' + esc(c.role) + '</span>' : '')
        + '<span class="zg-card-meta"><span><strong>' + plural(count, 'piece') + '</strong>' + (c.tag ? '#' + esc(tagKey(c.tag)) : 'No tag yet') + '</span></span>'
        + (colors.length ? '<span class="zch-swatches" aria-hidden="true">' + colors.map(h => '<i style="background:' + h + '"></i>').join('') + '</span>' : '')
        + '<span class="zg-open">Meet them <span aria-hidden="true">→</span></span>'
        + '</span>'
        + (stickers ? '<span class="zg-stickers n' + strip.length + '" aria-hidden="true">' + stickers + '</span>' : '')
        + '</a>';
}

function renderCharacters() {
    const list = siteCharacters();
    const sel = ui.character != null ? list.find(c => String(c.id) === String(ui.character)) : null;
    if (ui.character != null && !sel) { ui.character = null; if (ui.view === 'characters') history.replaceState(null, '', '#/characters'); }
    byId('ch-top').hidden = !!sel; byId('ch-grid').hidden = !!sel; byId('ch-detail').hidden = !sel;
    if (sel) { renderCharacterPage(sel, list); return; }
    const intro = (currentConfig.charactersIntro || '').trim();
    byId('ch-desc').textContent = intro || 'Everyone who shows up in my art. Pick one to see their reference, their story and every piece they\'re in.';
    byId('ch-count').textContent = list.length;
    byId('ch-pieces').textContent = new Set([].concat(...list.map(c => characterPosts(c).map(p => p.id)))).size;
    const top = list.map(c => ({ c, n: characterPosts(c).length })).sort((a, b) => b.n - a.n)[0];
    byId('ch-most').textContent = top && top.n ? top.c.name : '-';
    const grid = byId('ch-grid');
    grid.innerHTML = list.length ? list.map((c, i) => characterCardHTML(c, i, i === 0 && list.length % 2 === 1)).join('')
        : '<div class="empty"><h3>No characters yet</h3><p>They\'ll show up here once they\'re added.</p></div>';
    fitTitles(grid);
    updateTitle();
}

function renderCharacterPage(c, list) {
    const i = list.indexOf(c), head = byId('ch-head'), prof = byId('ch-profile');
    setZineSlot(head, i); setZineSlot(prof, i);
    byId('ch-name').textContent = c.name;
    const role = byId('ch-role'); role.textContent = c.role || ''; role.hidden = !c.role;
    const img = safeUrl(c.img), items = characterItems(c), colors = characterColors(c), friends = oftenWith(c, list);
    galleryLists.char = items;
    galleryLists.charref = img ? [{ url: img, type: 'image' }] : [];
    const facts = [['First drawn', c.first], ['Appears in', c.appears]].filter(f => String(f[1] || '').trim());
    const tag = tagKey(c.tag);
    prof.innerHTML = (img ? '<button class="zch-ref" data-action="open-viewer" data-list="charref" data-index="0" aria-label="See ' + esc(c.name) + '\'s reference picture full size"><img src="' + esc(img) + '" alt="' + esc(c.name) + ', reference picture"><span class="zch-ref-tag">Reference</span></button>' : '')
        + '<div class="zch-about">'
        + (c.bio ? '<div class="prose zch-bio">' + md(c.bio) + '</div>' : '')
        + (facts.length || tag ? '<dl class="zch-facts">' + facts.map(f => '<div><dt>' + f[0] + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('')
            + (tag ? '<div><dt>Their tag</dt><dd><button class="zch-taglink" data-action="filter-tag" data-tag="' + esc(tag) + '">#' + esc(tag) + '</button></dd></div>' : '') + '</dl>' : '')
        + (colors.length ? '<div class="zch-colors"><span class="zch-label">Colors</span>' + colors.map(h => '<span class="zch-color"><i style="background:' + h + '"></i>' + h.toUpperCase() + '</span>').join('') + '</div>' : '')
        + (friends.length ? '<div class="zch-friends"><span class="zch-label">Often with</span>' + friends.map(f => '<a class="zch-friend" href="#/characters/' + esc(f.id) + '">' + (safeUrl(f.img) ? '<img src="' + esc(thumbOf(safeUrl(f.img))) + '" alt="">' : '') + esc(f.name) + '</a>').join('') + '</div>' : '')
        + '</div>';
    byId('ch-art-title').textContent = items.length ? 'Art with ' + c.name : '';
    byId('ch-art').innerHTML = items.length ? '<div class="zg-polas">' + polaHTML(items, 'char') + '</div>'
        : '<div class="empty"><h3>No art yet</h3>' + (tag ? '<p>Posts tagged #' + esc(tag) + ' will show up here.</p>' : '') + '</div>';
    fitTitles(head);
    updateTitle();
}

/* ═════════════════════════════════════════════
   SERIES
   Named sets of posts in your order (Admin › Series). Each one is a card in the Gallery, ahead of the tag
   boards; opening it lists the pieces as Part 01, 02..., the viewer says "Part 2 of 4", and a post in a
   series links to the parts before and after it.
   ═════════════════════════════════════════════ */

function siteSeries() { return (currentConfig.series || []).filter(s => s && s.name && s.id != null); }
function seriesPosts(s) {
    const shown = new Map(shownPosts().map(p => [p.id, p]));
    return (s.posts || []).map(id => shown.get(Number(id))).filter(p => p && mediaList(p).length);
}
function seriesItems(s) {
    const posts = seriesPosts(s), n = posts.length;
    return posts.map((p, i) => { const url = mediaList(p)[0]; return { url, type: getMediaType(url), postId: p.id, nsfw: isNsfw(p), part: i + 1, of: n, series: s.name }; });
}
function seriesOfPost(id) { return siteSeries().map(s => ({ s, posts: seriesPosts(s) })).filter(x => x.posts.some(p => p.id === id)); }
function seriesBoard(key) {
    const m = /^series:(.+)$/.exec(key || ''); if (!m) return null;
    const s = siteSeries().find(x => String(x.id) === m[1]); if (!s) return null;
    return { key, name: s.name, items: seriesItems(s), series: s };
}
// wide: the card that would sit alone in its row is drawn like the "All media" card, pictures beside the title
function seriesCardHTML(s, i, wide) {
    const items = seriesItems(s), blur = currentConfig.blurNsfw, pics = items.filter(m => m.type === 'image').slice(0, 3);
    const stickers = pics.map(m => '<span class="zg-sticker' + (blur && m.nsfw ? ' is-veiled' : '') + '"><img src="' + esc(thumbOf(m.url)) + '" alt="" loading="lazy" decoding="async"></span>').join('');
    return '<button class="zg-card zg-paper zs-card' + (wide ? ' is-wide' : '') + '" style="' + zineSlot(i + 2) + '" data-action="open-board" data-key="series:' + esc(s.id) + '">'
        + '<span class="zg-card-text">'
        + '<span class="zs-kicker">Series</span>'
        + '<span class="zg-card-title">' + esc(s.name) + '</span>'
        + '<span class="zg-card-meta"><span><strong>' + plural(items.length, 'part') + '</strong>Read in order</span></span>'
        + (s.desc ? '<span class="zs-desc">' + esc(excerpt(s.desc, 140)) + '</span>' : '')
        + '<span class="zg-open">Open series <span aria-hidden="true">→</span></span>'
        + '</span>'
        + (stickers ? '<span class="zg-stickers n' + pics.length + '" aria-hidden="true">' + stickers + '</span>' : '')
        + '</button>';
}
function postSeriesHTML(post) {
    return seriesOfPost(post.id).map(({ s, posts }) => {
        const i = posts.findIndex(p => p.id === post.id), prev = posts[i - 1], next = posts[i + 1];
        return '<div class="post-series"><span class="ps-label">Part ' + (i + 1) + ' of ' + posts.length + ' in <button class="ps-name" data-action="open-series" data-id="' + esc(s.id) + '">' + esc(s.name) + '</button></span>'
            + '<span class="ps-nav">' + (prev ? '<button class="btn small" data-action="open-post" data-id="' + prev.id + '"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> Part ' + i + '</button>' : '')
            + (next ? '<button class="btn small" data-action="open-post" data-id="' + next.id + '">Part ' + (i + 2) + ' <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>' : '') + '</span></div>';
    }).join('');
}

/* ═════════════════════════════════════════════
   COMICS SHELF
   ═════════════════════════════════════════════ */

function comicCover(c) { return safeUrl(c.cover || (c.pages && c.pages[0]) || ''); }
// Each comic keeps the same paper color on the shelf and on its page list
function comicSlot(id) {
    const i = comicsCache.slice().sort((a, b) => b.id - a.id).findIndex(c => c.id === id);
    return Math.max(i, 0);
}
/* ═════════════════════════════════════════════
   COMIC COUNTDOWN
   A comic can say when its next page comes out (Admin › Comics › Edit), saved on the comic as
   next: { at, page }: the time, and the number of the page that's coming. It counts down until that time, or
   until that page is added, whichever comes first: on the comic's card, in its page list, at the end of the
   reader and in the comics bar on Home. Anything marked data-cd ticks once a second.
   ═════════════════════════════════════════════ */

function comicNext(c) {
    const n = c && c.next;
    return n && n.at > Date.now() && (c.pages || []).length < (n.page || Infinity) ? n : null;
}
function pad2(n) { return String(n).padStart(2, '0'); }
function cdParts(at) {
    const s = Math.max(0, Math.floor((at - Date.now()) / 1000));
    return { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
}
// "2d 14h", "5h 20m", "12m"
function cdShort(at) { const p = cdParts(at); return p.d ? p.d + 'd ' + p.h + 'h' : p.h ? p.h + 'h ' + p.m + 'm' : Math.max(1, p.m) + 'm'; }
// "today", "tomorrow", "in 3 days", counted in calendar days
function cdDay(at) {
    const a = new Date(at), now = new Date(); a.setHours(0, 0, 0, 0); now.setHours(0, 0, 0, 0);
    const d = Math.round((a - now) / 864e5);
    return d <= 0 ? 'today' : d === 1 ? 'tomorrow' : 'in ' + d + ' days';
}
// "Fri" (this week) or "Dec 3"; long: "Friday, Nov 27 at 6:00 PM", in the visitor's own time zone
function cdWhen(at, long) {
    const d = new Date(at);
    if (long) return d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }) + ' at ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    return (at - Date.now()) / 864e5 < 6 ? d.toLocaleDateString(undefined, { weekday: 'short' }) : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
function cdText(at, f) {
    if (f === 'short') return cdShort(at);
    if (f === 'day') return cdDay(at);
    return pad2(cdParts(at)[f]);
}
function cdSpan(at, f, cls) { return '<span' + (cls ? ' class="' + cls + '"' : '') + ' data-cd="' + at + '" data-cd-f="' + f + '">' + esc(cdText(at, f)) + '</span>'; }
// A little clock whose hand goes round once a minute
function cdClock() { return '<svg class="cd-clock" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="9"/><path d="M9 2.5h6M12 2.5v2"/><path class="cd-hand" d="M12 13V7.5"/></svg>'; }
function countdownTick() {
    const els = $$('[data-cd]'); if (!els.length) return;
    const now = Date.now(); let gone = false;
    els.forEach(el => {
        const at = Number(el.dataset.cd);
        if (at <= now) { gone = true; return; }
        const t = cdText(at, el.dataset.cdF); if (el.textContent !== t) el.textContent = t;
    });
    if (gone) refreshCountdowns();
}
// A countdown ran out: redraw the places that showed it
function refreshCountdowns() {
    renderComicBar();
    if (ui.view === 'comics') renderComics();
    if (ui.comic.id != null && Modals.isOpen(byId('comic-overlay'))) { const c = getComic(ui.comic.id); if (c) comicGalleryNext(c); }
    if (ui.reader.id != null) {
        const c = getComic(ui.reader.id);
        if (c) { const end = $('#rd-scroll .rd-end'); if (end) end.outerHTML = readerEndHTML(c); refreshReaderTalk(); }
    }
}
// The comic's page list: a line in its header, and a "Coming soon" tile after the last page
function comicGalleryNext(comic) {
    const n = comicNext(comic);
    byId('co-meta').innerHTML = esc(plural(comic.pages.length, 'page') + ', posted ' + formatDate(comic))
        + (n ? ' · <span class="cd-line">' + cdClock() + '<span>New page ' + cdSpan(n.at, 'day') + '</span></span>' : '');
    const old = $('#co-grid .cd-soon'); if (old) old.remove();
    if (n) byId('co-grid').insertAdjacentHTML('beforeend', '<div class="page-thumb cd-soon"><span class="frame"><span class="cd-soon-tape" aria-hidden="true">Coming soon</span>'
        + '<span class="cd-soon-in">' + cdClock() + cdSpan(n.at, 'short', 'cd-soon-t') + '<span class="cd-soon-sub">until page ' + n.page + '</span></span></span>Page ' + n.page + ' · ' + esc(cdWhen(n.at)) + '</div>');
}
// The end of the comic in Scroll mode: "The end", or a countdown to the next page
function readerEndHTML(comic) {
    const n = comicNext(comic);
    if (!n) return '<div class="rd-end"><p>The end</p><button class="btn on-dark" data-action="close-reader">Back to the pages</button></div>';
    return '<div class="rd-end cd-end"><span class="cd-kick">You\'re all caught up</span><p>Next page in</p>'
        + '<div class="cd-boxes" role="timer" aria-label="Time until the next page">' + [['d', 'days'], ['h', 'hours'], ['m', 'min'], ['s', 'sec']].map(([f, w]) => '<span' + (f === 's' ? ' class="is-sec"' : '') + '>' + cdSpan(n.at, f, 'cd-num') + w + '</span>').join('') + '</div>'
        + '<span class="cd-when">' + cdClock() + 'Page ' + n.page + ' comes out ' + esc(cdWhen(n.at, true)) + '</span>'
        + '<button class="btn on-dark" data-action="close-reader">Back to the pages</button></div>';
}

function renderComics() {
    renderComicBar(); renderAbout();
    const grid = byId('comics-grid'); if (!grid) return;
    const list = comicsCache.slice().sort((a, b) => b.id - a.id);
    const progress = comicProgress();
    // Intro card: counts, and a shortcut back into the newest comic left half-read
    byId('comics-count').textContent = list.length;
    byId('zc-pages').textContent = list.reduce((n, c) => n + (c.pages || []).length, 0);
    const midway = list.find(c => { const p = progress[c.id]; return p != null && p > 0 && p < (c.pages || []).length - 1; });
    const cont = byId('zc-continue');
    cont.hidden = !midway;
    byId('zc-reading').textContent = midway ? (midway.title || 'Untitled') + ', p. ' + (progress[midway.id] + 1) : 'Not started';
    if (midway) { cont.href = '#/comics/' + midway.id + '/' + (progress[midway.id] + 1); cont.textContent = 'Continue ' + (midway.title || 'reading') + ' →'; }
    if (!list.length) { grid.innerHTML = '<div class="empty"><h3>No comics yet</h3><p>Comics will appear here once they\'re posted.</p></div>'; return; }
    grid.innerHTML = list.map((c, i) => {
        const pages = (c.pages || []).length;
        const cover = comicCover(c);
        const p = progress[c.id];
        const started = p != null && pages > 1;
        // Pages 2-4 fanned out; always shown on the top card, and on any card left with a wide row to itself
        const strip = (c.pages || []).slice(1, 4).map(u => '<span class="zg-sticker"><img src="' + esc(safeUrl(thumbOf(u))) + '" alt="" loading="lazy" decoding="async"></span>').join('');
        const nx = comicNext(c);
        return '<a class="zg-card zg-paper zc-card' + (i === 0 ? ' is-wide' : '') + '" style="' + zineSlot(i) + '" href="#/comics/' + c.id + '" data-action="open-comic" data-id="' + c.id + '">'
            + '<span class="zc-cover">' + (cover ? '<img src="' + esc(thumbOf(cover)) + '" alt="" loading="lazy" decoding="async">' : '<span class="zc-cover-empty" aria-hidden="true">' + esc((c.title || '?').charAt(0).toUpperCase()) + '</span>') + '</span>'
            + '<span class="zg-card-text">'
            + '<span class="zg-card-title">' + esc(c.title || 'Untitled') + '</span>'
            + '<span class="zg-card-meta"><span><strong>' + plural(pages, 'page') + '</strong>Comic ' + String(list.length - i).padStart(2, '0') + '</span><span><strong>Posted</strong>' + esc(formatDate(c)) + '</span>'
                + (nx ? '<span class="cd-stat"><strong>' + cdClock() + cdSpan(nx.at, 'day', 'cd-cap') + '</strong>Next page · ' + esc(cdWhen(nx.at)) + '</span>' : '') + '</span>'
            + (started ? '<span class="zc-progress"><span class="zc-bar"><i style="width:' + Math.round((p + 1) / pages * 100) + '%"></i></span>' + (p >= pages - 1 ? 'Finished' : 'On page ' + (p + 1) + ' of ' + pages) + '</span>' : '')
            + '<span class="zg-open">' + (started && p < pages - 1 ? 'Keep reading' : 'Read it') + ' <span aria-hidden="true">→</span></span>'
            + '</span>'
            + (strip ? '<span class="zg-stickers n' + Math.min(3, pages - 1) + '" aria-hidden="true">' + strip + '</span>' : '')
            + (nx ? '<span class="cd-badge">' + cdClock() + '<span>New page in ' + cdSpan(nx.at, 'short') + '</span></span>' : '')
            + '</a>';
    }).join('');
    fitTitles(grid);
}

/* ═════════════════════════════════════════════
   POST VIEWER
   ═════════════════════════════════════════════ */

function postNavList() {
    const feedIds = filteredPosts().map(p => p.id);
    return feedIds.includes(ui.post.id) ? feedIds : sortPosts(shownPosts(), 'newest').map(p => p.id);
}

function openPost(id, imgIndex = 0, opts = {}) {
    id = Number(id);
    const post = postsCache.find(p => p.id === id);
    // Only you can open a scheduled post early (to check it from Admin)
    if (!post || (isScheduled(post) && !isAdminLoggedIn)) {
        showToast('That post isn\'t here anymore.', 'error');
        if (opts.fromRoute) history.replaceState(null, '', viewHash(ui.view || 'home'));
        return;
    }
    const overlay = byId('post-overlay');
    const alreadyOpen = Modals.isOpen(overlay);
    if (!opts.fromRoute) {
        if (!alreadyOpen) { setHash('#/post/' + id, false); ui.post.pushed = true; }
        else setHash('#/post/' + id, true);
    } else if (!alreadyOpen) ui.post.pushed = false;
    if (alreadyOpen && ui.post.id === id && opts.fromRoute) return;

    ui.post.id = id;
    ui.post.img = clamp(imgIndex, 0, Math.max(0, mediaList(post).length - 1));
    if (!alreadyOpen) ui.post.list = postNavList();
    if (!ui.post.list.includes(id)) ui.post.list = sortPosts(postsCache, 'newest').map(p => p.id);
    if (isVeiled(post)) ui.revealed.add(post.id);

    renderPostOverlay();
    if (!alreadyOpen) Modals.open(overlay, { onRequestClose: () => closePost(), focus: '.overlay-close' });
    if (opts.focus === 'comments') {
        setTimeout(() => {
            const sec = byId('comments'); if (sec) sec.scrollIntoView({ block: 'start', behavior: 'smooth' });
            const box = byId('comment-text'); if (box) box.focus({ preventScroll: true });
        }, 120);
    }
    preloadNeighbors();
    updateTitle();
}

function closePost(fromRoute) {
    const overlay = byId('post-overlay');
    if (!Modals.isOpen(overlay)) { ui.post.id = null; return; }
    if (!fromRoute) {
        if (ui.post.pushed) { ui.post.pushed = false; history.back(); return; }
        history.replaceState(null, '', viewHash(ui.view || 'home'));
    }
    $$('video', overlay).forEach(v => v.pause());
    ui.post.id = null;
    Modals.close(overlay);
    updateTitle();
}

function stepPost(dir) {
    const list = ui.post.list; if (list.length < 2) return;
    const i = list.indexOf(ui.post.id);
    const next = list[(i + dir + list.length) % list.length];
    openPost(next, dir < 0 ? 999 : 0);
}
function stepImage(dir) {
    const post = postsCache.find(p => p.id === ui.post.id); if (!post) return;
    const n = mediaList(post).length;
    const next = ui.post.img + dir;
    if (next < 0 || next >= n) { stepPost(dir); return; }
    ui.post.img = next;
    renderStage(post);
}

function preloadNeighbors() {
    const list = ui.post.list, i = list.indexOf(ui.post.id);
    [list[i + 1], list[i - 1]].forEach(id => {
        const p = postsCache.find(x => x.id === id); const url = p && firstImage(p);
        if (url) { const im = new Image(); im.src = url; }
    });
}

/* The sketch and the finished piece stacked; a line splits them. Drag anywhere on the picture (or use the
   arrow keys on the slider) to move it, or switch to the two side by side. The box is sized from the picture's
   own shape so the line lines up with both. */
function sketchStart(post) { return post.sketchStart === 'sketch' ? 100 : post.sketchStart === 'finished' ? 0 : 50; }
function compareHTML(post, url, alt) {
    const pos = sketchStart(post);
    return '<div class="cmp" data-mode="slide" style="--pos:' + pos + '%">'
        + '<img class="cmp-sketch" src="' + esc(safeUrl(post.sketch)) + '" alt="The sketch for this piece" draggable="false">'
        + '<img class="cmp-final" src="' + esc(url) + '" alt="' + esc(alt) + '" draggable="false">'
        + '<span class="cmp-tag is-sketch" aria-hidden="true">Sketch</span><span class="cmp-tag is-final" aria-hidden="true">Finished</span>'
        + '<span class="cmp-line" aria-hidden="true"><span class="cmp-knob"><i class="fa-solid fa-chevron-left"></i><i class="fa-solid fa-chevron-right"></i></span></span>'
        + '<input class="cmp-range" type="range" min="0" max="100" step="1" value="' + pos + '" aria-label="Sketch or finished: move to compare">'
        + '</div>'
        + '<div class="cmp-bar" role="group" aria-label="Compare the sketch and the finished piece">'
        + '<button type="button" data-action="cmp-set" data-pos="100">Sketch</button><button type="button" data-action="cmp-set" data-pos="50">Half</button><button type="button" data-action="cmp-set" data-pos="0">Finished</button>'
        + '<button type="button" data-action="cmp-side" aria-pressed="false">Side by side</button>'
        + '<button type="button" data-action="zoom-post-image" aria-label="View full size"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i></button>'
        + '</div>';
}
function cmpSet(c, pos) {
    if (!c) return;
    pos = clamp(Math.round(pos), 0, 100);
    c.style.setProperty('--pos', pos + '%');
    const r = $('.cmp-range', c); if (r) r.value = pos;
}
function fitCompare(root) {
    const c = root && $('.cmp', root); if (!c) return;
    const fin = $('.cmp-final', c);
    const go = () => {
        const sz = sizeOf(fin.getAttribute('src'));
        const ar = fin.naturalWidth && fin.naturalHeight ? fin.naturalWidth / fin.naturalHeight : sz ? sz[0] / sz[1] : 2 / 3;
        const box = c.parentElement, cs = getComputedStyle(box);
        const bw = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        const bh = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        const side = c.dataset.mode === 'side', gap = side ? 10 : 0, k = side ? 2 : 1;
        const w = Math.max(80, Math.min(bw, bh * ar * k + gap));
        c.style.width = Math.round(w) + 'px';
        c.style.height = Math.round((w - gap) / (ar * k)) + 'px';
    };
    go();
    if (!(fin.complete && fin.naturalWidth)) fin.addEventListener('load', go, { once: true });
}
function wireCompare() {
    document.addEventListener('pointerdown', e => {
        const c = e.target.closest && e.target.closest('.cmp');
        if (!c || c.dataset.mode === 'side' || e.button > 0 || e.target.classList.contains('cmp-range')) return;
        const at = ev => { const q = c.getBoundingClientRect(); cmpSet(c, (ev.clientX - q.left) / q.width * 100); };
        // A finger only moves the line once it slides sideways, so the page still scrolls up and down
        const x0 = e.clientX, y0 = e.clientY, touch = e.pointerType !== 'mouse';
        let on = !touch;
        if (on) at(e);
        const move = ev => {
            if (!on) { if (Math.abs(ev.clientX - x0) > 6 && Math.abs(ev.clientX - x0) > Math.abs(ev.clientY - y0)) on = true; else return; }
            at(ev);
        };
        const stop = () => { c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', stop); c.removeEventListener('pointercancel', stop); };
        try { c.setPointerCapture(e.pointerId); } catch (x) {}
        c.addEventListener('pointermove', move); c.addEventListener('pointerup', stop); c.addEventListener('pointercancel', stop);
    });
    document.addEventListener('input', e => { if (e.target.classList && e.target.classList.contains('cmp-range')) cmpSet(e.target.closest('.cmp'), Number(e.target.value)); });
    // A post's picture is drawn just before its window opens, when the box has no size yet. If the pictures are
    // already saved in the browser, no "finished loading" comes later to measure again, so the slider refits
    // whenever its box changes size: when the window opens, and when the browser window is resized
    const box = byId('post-media');
    if (box && window.ResizeObserver) new ResizeObserver(() => fitCompare(box)).observe(box);
}

function renderStage(post) {
    const media = mediaList(post);
    const box = byId('post-media'), pager = byId('post-pager');
    const url = media[ui.post.img] || '';
    const type = getMediaType(url);
    const alt = post.alt || excerpt(post.content, 120) || 'Artwork';
    const compare = ui.post.img === 0 && hasSketch(post);
    box.classList.toggle('has-cmp', compare);
    if (type === 'video') box.innerHTML = '<video src="' + esc(url) + '" controls autoplay loop muted playsinline></video>';
    else if (type === 'audio') box.innerHTML = '<audio src="' + esc(url) + '" controls></audio>';
    else if (compare) { box.innerHTML = compareHTML(post, url, alt); fitCompare(box); }
    else box.innerHTML = '<img src="' + esc(url) + '" alt="' + esc(alt) + '" data-action="zoom-post-image">';
    if (media.length > 1) {
        pager.hidden = false;
        pager.innerHTML = '<button data-action="post-img-prev" aria-label="Previous image"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button><span>' + (ui.post.img + 1) + ' / ' + media.length + '</span><button data-action="post-img-next" aria-label="Next image"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>';
    } else { pager.hidden = true; pager.innerHTML = ''; }
    const multiPosts = ui.post.list.length > 1;
    $$('#post-stage .stage-nav').forEach(b => { b.hidden = !multiPosts; });
}

function renderPostOverlay() {
    const post = postsCache.find(p => p.id === ui.post.id); if (!post) return;
    const overlay = byId('post-overlay');
    const hasMedia = mediaList(post).length > 0;
    overlay.classList.toggle('is-text-only', !hasMedia);
    if (hasMedia) renderStage(post); else byId('post-media').innerHTML = '';

    const pfp = safeUrl(currentConfig.pfpImage);
    const idx = ui.post.list.indexOf(post.id);
    const textNav = !hasMedia && ui.post.list.length > 1
        ? '<div class="text-nav"><button class="btn small" data-action="post-prev"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> Previous</button><span>' + (idx + 1) + ' of ' + ui.post.list.length + '</span><button class="btn small" data-action="post-next">Next <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button></div>'
        : '';
    const tags = postTags(post);
    byId('post-info').innerHTML = textNav
        + '<div class="info-head">' + (pfp ? '<img src="' + esc(thumbOf(pfp)) + '" alt="">' : '')
        + '<div class="info-who"><strong>' + esc(siteName()) + '</strong><time>' + esc(formatDate(post)) + '</time></div>'
        + (post.pinned ? '<span class="badge pin"><i class="fa-solid fa-thumbtack" aria-hidden="true"></i>Pinned</span>' : '')
        + '</div>'
        + '<div class="info-scroll" id="post-scroll">'
        + (post.content ? '<div class="prose">' + md(post.content) + '</div>' : '')
        + postSeriesHTML(post)
        + (tags.length ? '<div class="post-tags">' + tags.map(t => '<button class="chip" data-action="filter-tag" data-tag="' + esc(t.toLowerCase()) + '" data-close-post="1">#' + esc(t) + '</button>').join('') + '</div>' : '')
        + '<div class="engage" id="post-engage"></div>'
        + (currentConfig.allowComments ? '<section id="comments" aria-labelledby="comments-title"><h3 class="comments-title" id="comments-title"></h3><div id="comment-list"></div></section>' : '')
        + '</div>'
        + (currentConfig.allowComments ? composerHTML() : '');
    renderEngage(post);
    renderComments(post.id);
    const sc = byId('post-scroll'); if (sc) sc.scrollTop = 0;
    overlay.scrollTop = 0;
}

function renderEngage(post) {
    const box = byId('post-engage'); if (!box) return;
    const ints = getInteractions(post.id);
    const likes = ints.likes || 0, dislikes = ints.dislikes || 0, total = likes + dislikes;
    const ratio = total ? Math.round(likes / total * 100) : 0;
    const shareLabel = navigator.share ? 'Share' : 'Copy link';
    box.innerHTML = (currentConfig.reactionsEnabled
        ? reactsHTML(post, { noComments: true }) + '<span class="ratio' + (total ? '' : ' is-empty') + '" title="' + (total ? ratio + '% liked' : 'No votes yet') + '"><span style="width:' + ratio + '%"></span></span>'
        : '')
        + '<button class="btn small" data-action="share-post" data-id="' + post.id + '"><i class="fa-solid ' + (navigator.share ? 'fa-share-nodes' : 'fa-link') + '" aria-hidden="true"></i> ' + shareLabel + '</button>';
}

function permalink(id) { return location.href.split('#')[0] + '#/post/' + id; }
async function sharePost(id) {
    const url = permalink(id);
    const post = postsCache.find(p => p.id === id);
    if (navigator.share) {
        try { await navigator.share({ title: siteName(), text: excerpt(post && post.content, 100) || siteName(), url }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); showToast('Link copied'); }
    catch (e) { prompt('Copy this link:', url); }
}

/* ═════════════════════════════════════════════
   COMMENTS
   ═════════════════════════════════════════════ */

/* Comments belong to a thread: a post (its id) or a comic page (its page key, see pageKey). The comment box
   carries its thread, so the same functions serve both. `prefix` names the box's fields. */
function composerHTML(prefix = 'comment', thread = null) {
    const t = thread != null ? ' data-thread="' + esc(thread) + '"' : '';
    if (isAdminLoggedIn) {
        return '<form class="composer" data-form="comment"' + t + '><p class="as-admin">Commenting as <b>' + esc(siteName()) + '</b> (admin)</p>'
            + '<label class="sr-only" for="' + prefix + '-text">Your comment</label><textarea id="' + prefix + '-text" maxlength="1000" placeholder="Write a comment" required></textarea>'
            + '<div class="composer-row" style="justify-content:flex-end"><button class="btn btn-primary small" type="submit">Post comment</button></div></form>';
    }
    const saved = readText(KEYS.commenter);
    return '<form class="composer" data-form="comment"' + t + '>'
        + '<label class="sr-only" for="' + prefix + '-text">Your comment</label><textarea id="' + prefix + '-text" maxlength="1000" placeholder="Leave a comment" required></textarea>'
        + '<div class="composer-row"><label class="sr-only" for="' + prefix + '-name">Your name</label><input type="text" id="' + prefix + '-name" maxlength="40" placeholder="Your name (optional)" value="' + esc(saved) + '">'
        + '<button class="btn btn-primary small" type="submit">Post</button></div></form>';
}
// A thread named in the page: a post's id is a number, a comic page's key is text
function threadKey(v) { return /^\d+$/.test(String(v)) ? Number(v) : String(v); }

function commentHTML(c, postId, isReply) {
    const admin = !!c.isAdmin;
    return '<div class="comment' + (isReply ? ' is-reply' : '') + (admin ? ' is-admin' : '') + '" data-cid="' + c.id + '">'
        + '<div class="c-head"><span class="c-author">' + esc(c.author) + '</span>' + (admin ? '<span class="c-badge">ADMIN</span>' : '') + '<span class="c-date">' + esc(c.date || '') + '</span></div>'
        + (isReply && c.replyToAuthor ? '<div class="c-replyto">↩ replying to <b>@' + esc(c.replyToAuthor) + '</b></div>' : '')
        + '<div class="c-text">' + esc(c.text) + '</div>'
        + '<div class="c-actions">'
        + (!isReply ? '<button data-action="reply" data-cid="' + c.id + '" data-thread="' + esc(postId) + '">Reply</button>' : '')
        + (isAdminLoggedIn ? '<button class="del" data-action="delete-comment" data-post="' + esc(postId) + '" data-cid="' + c.id + '">Delete</button>' : '')
        + '</div></div>';
}

function renderComments(postId) {
    // A comic page's thread shows in the reader's side panel, and only while it's the one open there
    const page = isPageKey(postId);
    if (page && !$('#rd-side [data-thread="' + postId + '"]')) return;
    const list = byId(page ? 'rd-c-list' : 'comment-list'); if (!list) return;
    const comments = getInteractions(postId).comments || [];
    const title = byId(page ? 'rd-c-title' : 'comments-title'); if (title) title.textContent = comments.length ? plural(comments.length, 'comment') : 'Comments';
    if (!comments.length) { list.innerHTML = '<p class="no-comments">No comments yet. Say something nice.</p>'; return; }
    const top = comments.filter(c => !c.parentId);
    const replies = comments.filter(c => c.parentId);
    list.innerHTML = top.map(c => commentHTML(c, postId, false) + replies.filter(r => r.parentId === c.id).map(r => commentHTML(r, postId, true)).join('')).join('');
}

function openReplyForm(cid, thread) {
    $$('.reply-form').forEach(f => f.remove());
    const host = $('.comment[data-cid="' + cid + '"]'); if (!host) return;
    const key = thread != null ? threadKey(thread) : ui.post.id;
    const parent = (getInteractions(key).comments || []).find(c => c.id === cid);
    const form = document.createElement('form');
    form.className = 'reply-form'; form.dataset.form = 'reply'; form.dataset.cid = cid; form.dataset.thread = key;
    const saved = readText(KEYS.commenter);
    form.innerHTML = '<textarea maxlength="1000" placeholder="Reply to @' + esc(parent ? parent.author : '') + '" required aria-label="Your reply"></textarea>'
        + '<div class="composer-row">' + (isAdminLoggedIn ? '' : '<input type="text" maxlength="40" placeholder="Your name (optional)" value="' + esc(saved) + '" aria-label="Your name">')
        + '<button class="btn btn-ghost small" type="button" data-action="cancel-reply">Cancel</button><button class="btn btn-primary small" type="submit">Reply</button></div>';
    host.appendChild(form);
    $('textarea', form).focus();
}

function addComment(postId, author, text, parentId = null) {
    text = String(text || '').trim();
    if (!text) { showToast('Write something first.', 'error'); return false; }
    if (Date.now() - ui.lastCommentAt < 4000) { showToast('One moment before posting again.', 'error'); return false; }
    if (isAdminLoggedIn) author = siteName();
    else {
        author = String(author || '').trim().slice(0, 40) || 'Anon';
        if (author !== 'Anon') try { localStorage.setItem(KEYS.commenter, author); } catch (e) {}
    }
    const now = new Date();
    const c = { id: Date.now(), author, text: text.slice(0, 1000), date: now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), parentId: parentId || null };
    if (isAdminLoggedIn) c.isAdmin = true;
    if (parentId) { const par = (getInteractions(postId).comments || []).find(x => x.id === parentId); if (par) c.replyToAuthor = par.author; }
    ui.lastCommentAt = Date.now();
    queueOp({ k: 'comment', p: postId, c });
    renderComments(postId);
    refreshReactionsUI(postId);
    const el = $('.comment[data-cid="' + c.id + '"]'); if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    showToast('Comment posted');
    return true;
}

async function deleteComment(postId, cid) {
    if (!await askConfirm('Delete this comment? Replies to it will go too.', { hold: true, title: 'Delete this comment?' })) return;
    queueOp({ k: 'del', p: postId, cid });
    renderComments(postId);
    refreshReactionsUI(postId);
}

/* ═════════════════════════════════════════════
   LIKES, DISLIKES, COMMENTS: SYNCING
   Every action is saved as a small change, applied
   on top of the newest interactions.js right before
   uploading, so two visitors never erase each other.
   ═════════════════════════════════════════════ */

/* Visitors' browsers write interactions.js, so whatever is in it is put into its expected shape before it's used:
   whole numbers for the counts and comment ids. Names, dates and comments are text, and get escaped when shown. */
function cleanInteractions(data) {
    const count = v => Math.max(0, Math.floor(Number(v)) || 0);
    const id = v => Number.isFinite(Number(v)) ? Number(v) : parseInt(hashText(String(v)), 36);
    const out = {};
    Object.entries(data || {}).forEach(([key, e]) => {
        if (!e || typeof e !== 'object') return;
        const comments = (Array.isArray(e.comments) ? e.comments : []).filter(c => c && typeof c === 'object')
            .map(c => Object.assign({}, c, { id: id(c.id), parentId: c.parentId ? id(c.parentId) : null }));
        out[key] = Object.assign({}, e, { likes: count(e.likes), dislikes: count(e.dislikes), comments });
    });
    return out;
}
function ensureEntry(data, id) {
    if (!data[id]) data[id] = { likes: 0, dislikes: 0, comments: [] };
    if (!Array.isArray(data[id].comments)) data[id].comments = [];
    return data[id];
}
function applyOp(data, op) {
    if (!op || op.p == null) return;
    if (op.k === 'vote') {
        const e = ensureEntry(data, op.p);
        if (op.from) e[op.from + 's'] = Math.max(0, (e[op.from + 's'] || 0) - 1);
        if (op.to) e[op.to + 's'] = (e[op.to + 's'] || 0) + 1;
    } else if (op.k === 'comment' && op.c) {
        const e = ensureEntry(data, op.p);
        if (!e.comments.some(c => c.id === op.c.id)) e.comments.push(op.c);
    } else if (op.k === 'del') {
        const e = data[op.p];
        if (e && e.comments) e.comments = e.comments.filter(c => c.id !== op.cid && c.parentId !== op.cid);
    }
}
function rebuildInteractions() {
    interactionsCache = clone(interactionsRemote || {});
    pendingOps.forEach(op => applyOp(interactionsCache, op));
}
function persistOps() { writeJSON(KEYS.ops, pendingOps.slice(-300)); }

function queueOp(op) {
    op.t = Date.now();
    pendingOps.push(op);
    persistOps();
    applyOp(interactionsCache, op);
    writeJSON(KEYS.interactions, interactionsCache);
    scheduleInteractionsSync();
}

const scheduleInteractionsSync = debounce(() => syncInteractions(), 1200);
let interactionsSyncing = false, interactionsAgain = false;

async function fetchRemoteInteractions() {
    if (IS_LOCAL_FILE) return null;
    try {
        const res = await fetch('interactions.js?v=' + Date.now(), { cache: 'no-store' });
        if (res.status === 404) return {};
        if (!res.ok) return null;
        const txt = await res.text();
        const m = txt.match(/AZUMINT_INTERACTIONS\s*=\s*["']([^"']*)["']/);
        if (!m) return null;
        const data = JSON.parse(base64ToUnicode(m[1]));
        return data && typeof data === 'object' ? cleanInteractions(data) : null;
    } catch (e) { return null; }
}

async function syncInteractions() {
    if (!pendingOps.length) return;
    if (!globalAuthToken || IS_LOCAL_FILE) return;
    if (interactionsSyncing) { interactionsAgain = true; return; }
    interactionsSyncing = true;
    const ops = pendingOps.slice();
    const fresh = await fetchRemoteInteractions();
    // Without a fresh copy, uploading would wipe likes and comments added since this page loaded. The actions
    // stay saved in this browser and sync next time.
    if (!fresh || typeof fresh !== 'object') { interactionsSyncing = false; interactionsAgain = false; return; }
    interactionsRemote = fresh;
    loadFailed.delete('interactions.js');
    const merged = clone(interactionsRemote || {});
    ops.forEach(op => applyOp(merged, op));
    const result = await uploadToBridge('interactions', { data: merged, quiet: !isAdminLoggedIn });
    if (result.success) {
        interactionsRemote = merged;
        pendingOps = pendingOps.filter(op => !ops.includes(op));
        persistOps();
        rebuildInteractions();
        writeJSON(KEYS.interactions, interactionsCache);
        if (ui.view === 'home') $$('.tile').forEach(t => { const id = Number(t.dataset.id); const p = postsCache.find(x => x.id === id); const r = $('.reacts', t); if (p && r) r.innerHTML = reactsHTML(p); });
        if (ui.post.id != null) { renderComments(ui.post.id); const p = postsCache.find(x => x.id === ui.post.id); if (p) renderEngage(p); }
        if (ui.reader.id != null) { refreshReaderTalk(); const open = $('#rd-side [data-thread]'); if (open) renderComments(open.dataset.thread); }
    }
    interactionsSyncing = false;
    if (interactionsAgain) { interactionsAgain = false; scheduleInteractionsSync(); }
}

function reactTo(postId, type, btn) {
    postId = Number(postId);
    const mine = myReactions();
    const cur = mine[postId] || null;
    const next = cur === type ? null : type;
    queueOp({ k: 'vote', p: postId, from: cur, to: next });
    if (next) mine[postId] = next; else delete mine[postId];
    writeJSON(KEYS.reactions, mine); myReactionsCache = mine;
    refreshReactionsUI(postId);
    const fresh = $$('.react.' + type + '[data-id="' + postId + '"]');
    fresh.forEach(b => { b.classList.remove('pop'); void b.offsetWidth; if (next) b.classList.add('pop'); });
}

/* ═════════════════════════════════════════════
   FULL SIZE MEDIA VIEWER
   ═════════════════════════════════════════════ */

function openViewer(list, index) {
    if (!list || !list.length) return;
    ui.viewer.list = list;
    ui.viewer.i = clamp(index, 0, list.length - 1);
    const v = byId('viewer');
    v.classList.remove('is-zoomed');
    renderViewer();
    Modals.open(v, { onRequestClose: closeViewer, focus: '[data-action="close-viewer"]' });
}
function renderViewer() {
    const m = ui.viewer.list[ui.viewer.i]; if (!m) return;
    const box = byId('viewer-media');
    $$('video', box).forEach(x => x.pause());
    if (m.type === 'video') box.innerHTML = '<video src="' + esc(m.url) + '" controls autoplay loop playsinline></video>';
    else if (m.type === 'audio') box.innerHTML = '<audio src="' + esc(m.url) + '" controls autoplay></audio>';
    else { const vp = m.postId != null && postsCache.find(p => p.id === m.postId); box.innerHTML = '<img src="' + esc(m.url) + '" alt="' + esc((vp && vp.alt) || 'Full size artwork') + '" data-action="viewer-zoom">'; }
    byId('viewer-count').textContent = m.part ? 'Part ' + m.part + ' of ' + m.of + ' · ' + m.series : ui.viewer.list.length > 1 ? (ui.viewer.i + 1) + ' / ' + ui.viewer.list.length : '';
    const op = byId('viewer-open-post'), vpost = m.postId != null && postsCache.find(p => p.id === m.postId);
    op.hidden = m.postId == null || Modals.isOpen(byId('post-overlay'));
    op.textContent = vpost && hasSketch(vpost) && mediaList(vpost)[0] === m.url ? 'Compare with the sketch' : 'View post';
    $$('#viewer .stage-nav').forEach(b => { b.hidden = ui.viewer.list.length < 2; });
    const nxt = ui.viewer.list[ui.viewer.i + 1];
    if (nxt && nxt.type === 'image') { const im = new Image(); im.src = nxt.url; }
}
function stepViewer(dir) {
    if (ui.viewer.list.length < 2) return;
    ui.viewer.i = (ui.viewer.i + dir + ui.viewer.list.length) % ui.viewer.list.length;
    byId('viewer').classList.remove('is-zoomed');
    renderViewer();
}
function closeViewer() {
    const v = byId('viewer');
    $$('video, audio', v).forEach(x => x.pause());
    Modals.close(v);
}

/* ═════════════════════════════════════════════
   COMIC PAGES + READER
   ═════════════════════════════════════════════ */

function getComic(id) { return comicsCache.find(c => c.id === Number(id)); }
function comicProgress() { return readJSON(KEYS.comicProgress, {}) || {}; }

function openComicGallery(id, opts = {}) {
    const comic = getComic(id);
    if (!comic || !(comic.pages || []).length) {
        showToast('That comic has no pages yet.', 'error');
        if (opts.fromRoute) history.replaceState(null, '', '#/comics');
        return;
    }
    const overlay = byId('comic-overlay');
    const already = Modals.isOpen(overlay) && ui.comic.id === comic.id;
    if (!opts.fromRoute) { setHash('#/comics/' + comic.id, false); ui.comic.pushed = true; }
    else if (!Modals.isOpen(overlay)) ui.comic.pushed = false;
    ui.comic.id = comic.id;
    if (already) return;

    const pages = comic.pages;
    const prog = comicProgress()[comic.id];
    setZineSlot(overlay, comicSlot(comic.id));
    byId('co-title').textContent = comic.title || 'Untitled';

    const tags = (comic.tags || []);
    byId('co-tags').innerHTML = tags.map(t => '<span class="chip">' + esc(t) + '</span>').join('');
    byId('co-tags').hidden = !tags.length;
    byId('co-actions').innerHTML = (prog != null && prog > 0 && prog < pages.length
        ? '<button class="btn" data-action="read-comic" data-id="' + comic.id + '" data-page="0">From the start</button><button class="btn btn-primary" data-action="read-comic" data-id="' + comic.id + '" data-page="' + prog + '">Continue on page ' + (prog + 1) + '</button>'
        : '<button class="btn btn-primary" data-action="read-comic" data-id="' + comic.id + '" data-page="0"><i class="fa-solid fa-book-open" aria-hidden="true"></i> Start reading</button>');
    byId('co-grid').innerHTML = pages.map((url, i) => '<button class="page-thumb' + (prog === i ? ' is-last' : '') + '" data-action="read-comic" data-id="' + comic.id + '" data-page="' + i + '"><span class="frame"><img src="' + esc(thumbOf(url)) + '" alt="" loading="lazy" decoding="async"></span>Page ' + (i + 1) + (prog === i ? ', last read' : '') + '</button>').join('');
    comicGalleryNext(comic);
    overlay.scrollTop = 0;
    if (!Modals.isOpen(overlay)) Modals.open(overlay, { onRequestClose: () => closeComicGallery(), focus: '.back-btn' });
    updateTitle();
}

function closeComicGallery(fromRoute) {
    const overlay = byId('comic-overlay');
    if (!Modals.isOpen(overlay)) { ui.comic.id = null; return; }
    if (!fromRoute) {
        if (ui.comic.pushed) { ui.comic.pushed = false; history.back(); return; }
        history.replaceState(null, '', '#/comics');
    }
    if (ui.reader.id != null) closeReader(true);
    ui.comic.id = null;
    Modals.close(overlay);
    renderComics();
    updateTitle();
}

function openReader(id, page, opts = {}) {
    const comic = getComic(id); if (!comic || !(comic.pages || []).length) return;
    if (!Modals.isOpen(byId('comic-overlay')) || ui.comic.id !== comic.id) openComicGallery(comic.id, { fromRoute: true });
    ui.reader.id = comic.id;
    ui.reader.page = clamp(Number(page) || 0, 0, comic.pages.length - 1);
    ui.reader.sidePage = null;
    byId('rd-title').textContent = comic.title || 'Untitled';
    const r = byId('reader');
    if (!Modals.isOpen(r)) Modals.open(r, { onRequestClose: () => closeReader(), focus: '.reader-top [data-action="close-reader"]' });
    renderReader(opts.fromRoute);
    updateTitle();
}

/* Each page can carry an author's note and its panels (Admin › Comics › Edit, a page's ✎ button). They're kept
   in comic.pageInfo under the page's picture, so reordering the pages keeps them together. A page's comments
   live in interactions.js under the page's key, which stays the same when its picture is swapped. */
function pageInfo(comic, i) { const u = comic.pages[i]; return (u && comic.pageInfo && comic.pageInfo[u]) || {}; }
function hashText(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); }
function pageKey(comic, i) { return pageInfo(comic, i).key || 'cp' + comic.id + '-' + hashText(String(comic.pages[i] || '')); }
function isPageKey(k) { return /^cp\d+-\w+$/.test(String(k)); }
// Panels are [left, top, width, height], each a fraction of the page's size, in reading order
// A panel is a box, [x, y, width, height], or a shape for a slanted or odd-shaped panel: its corners in order,
// [[x, y], [x, y], [x, y], ...]. Everything is a fraction of the page's size.
function isShape(r) { return Array.isArray(r) && r.length >= 3 && r.every(q => Array.isArray(q) && q.length === 2 && q.every(Number.isFinite)); }
function panelBox(r) {
    if (!isShape(r)) return r;
    const xs = r.map(q => q[0]), ys = r.map(q => q[1]), x = Math.min(...xs), y = Math.min(...ys);
    return [x, y, Math.max(...xs) - x, Math.max(...ys) - y];
}
function isPanel(r) { const b = isShape(r) ? panelBox(r) : r; return Array.isArray(b) && b.length === 4 && b.every(Number.isFinite) && b[2] > 0 && b[3] > 0; }
function pagePanels(comic, i) { const p = pageInfo(comic, i).panels; return Array.isArray(p) ? p.filter(isPanel) : []; }
function comicHasPanels(comic) { return (comic.pages || []).some((_, i) => pagePanels(comic, i).length); }

/* Reading modes: one page at a time, one long scroll (pages run together like a webtoon), two pages side by
   side like a printed comic (the cover alone, then 2-3, 4-5...), or panel by panel (see below). A reader's pick
   is remembered per comic on their device, and a comic can open in a mode of its own (Admin › Comics › Edit).
   Two pages needs a wide screen, so phones and tall windows show one page at a time instead. Panel by panel
   is offered once at least one page has its panels marked. */
const READER_MODES = ['page', 'scroll', 'spread', 'panels'];
function readerMode(comic) {
    const m = (readJSON(KEYS.readerModes, {}) || {})[comic.id] || comic.mode;
    if (m === 'panels' && !comicHasPanels(comic)) return 'page';
    return READER_MODES.includes(m) ? m : 'page';
}
function spreadFits() { return window.innerWidth >= 760 && window.innerWidth > window.innerHeight * 1.05; }
function spreadOf(p, total) { if (p <= 0) return [0]; const a = p % 2 ? p : p - 1; return a + 1 < total ? [a, a + 1] : [a]; }
// The pages on screen right now
function readerShown(comic) {
    const p = clamp(ui.reader.page, 0, comic.pages.length - 1);
    return readerMode(comic) === 'spread' && spreadFits() ? spreadOf(p, comic.pages.length) : [p];
}
function pageAlt(comic, i) { return (comic.title || 'Comic') + ', page ' + (i + 1); }

function renderReader(fromRoute) {
    finishFlip();
    const comic = getComic(ui.reader.id); if (!comic) return;
    const total = comic.pages.length, mode = readerMode(comic), r = byId('reader');
    const spread = mode === 'spread' && spreadFits();
    r.classList.toggle('is-scroll', mode === 'scroll');
    r.classList.toggle('is-spread', spread);
    r.classList.toggle('is-panels', mode === 'panels');
    $$('[data-action="reader-mode"]', r).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    $('[data-action="reader-mode"][data-mode="panels"]', r).hidden = !comicHasPanels(comic);
    byId('rd-fit').hidden = mode === 'scroll' || mode === 'panels';
    byId('rd-whole').hidden = mode !== 'panels';
    const unit = mode === 'panels' ? 'panel' : 'page';
    $('.reader-tap.left', r).setAttribute('aria-label', 'Previous ' + unit);
    $('.reader-tap.right', r).setAttribute('aria-label', 'Next ' + unit);
    if (mode !== 'panels') { byId('rd-pan').hidden = true; clearTimeout(ui.reader.peek); }
    if (mode === 'scroll') { renderReaderScroll(comic, fromRoute); renderReaderSide(); return; }
    if (mode === 'panels') { renderReaderPanels(comic, fromRoute); renderReaderSide(); return; }
    byId('rd-scroll').hidden = true;
    const shown = readerShown(comic), first = shown[0], last = shown[shown.length - 1];
    const img = byId('rd-img'), pair = byId('rd-spread');
    img.hidden = spread; pair.hidden = !spread;
    if (spread) {
        // Two slots with the spine in the middle, like a book: the cover sits on the right, a last lone page on the left
        const slots = shown.length === 2 ? shown : shown[0] === 0 ? [null, 0] : [shown[0], null];
        pair.innerHTML = slots.map((i, k) => i == null
            ? '<img class="is-blank" src="' + esc(comic.pages[slots[1 - k]]) + '" alt="" aria-hidden="true">'
            : '<img src="' + esc(comic.pages[i]) + '" alt="' + esc(pageAlt(comic, i)) + '">').join('');
    }
    else { img.src = comic.pages[first]; img.alt = pageAlt(comic, first); }
    byId('rd-page').textContent = shown.length > 1 ? 'Pages ' + (first + 1) + '–' + (last + 1) + ' of ' + total : 'Page ' + (first + 1) + ' of ' + total;
    byId('rd-stage').scrollTop = 0;
    renderReaderPager(comic, shown);
    saveReaderSpot(comic, first, last, fromRoute);
    renderReaderSide();
    [last + 1, last + 2].forEach(i => { if (comic.pages[i]) { const im = new Image(); im.src = comic.pages[i]; } });
}

function renderReaderPager(comic, shown) {
    const total = comic.pages.length, first = shown[0], last = shown[shown.length - 1];
    const btns = ['<button class="pg go" data-action="reader-prev"' + (first === 0 ? ' disabled' : '') + '><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> Prev</button>'];
    pageWindow(first, total).forEach(n => {
        if (n === '…') btns.push('<span class="pg dots">…</span>');
        else btns.push('<button class="pg" data-action="reader-go" data-page="' + n + '"' + (shown.includes(n) ? ' aria-current="true"' : '') + ' aria-label="Page ' + (n + 1) + '">' + (n + 1) + '</button>');
    });
    btns.push(last >= total - 1
        ? '<button class="pg go finish" data-action="close-reader" title="Back to the page gallery">Gallery ▶▶</button>'
        : '<button class="pg go" data-action="reader-next">Next <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>');
    byId('rd-pages').innerHTML = btns.join('');
}

// Remembers the furthest page on screen, and keeps the address on the first one
function saveReaderSpot(comic, first, last, fromRoute) {
    const prog = comicProgress(); prog[comic.id] = last; writeJSON(KEYS.comicProgress, prog);
    if (!fromRoute) setHash('#/comics/' + comic.id + '/' + (first + 1), true);
}

/* Long scroll: every page full width (up to a size that stays sharp and readable), one under the other.
   Pages up to the one you start on load right away so the jump lands in the right place; the rest load as
   you scroll. The page counter follows whichever page fills the middle of the screen. */
function renderReaderScroll(comic, fromRoute) {
    const box = byId('rd-scroll');
    byId('rd-img').hidden = true; byId('rd-spread').hidden = true; box.hidden = false;
    if (box.dataset.comic !== String(comic.id) || box.dataset.n !== String(comic.pages.length)) {
        box.dataset.comic = comic.id; box.dataset.n = comic.pages.length;
        box.innerHTML = comic.pages.map((u, i) => '<img src="' + esc(u) + '" alt="' + esc(pageAlt(comic, i)) + '" data-i="' + i + '" decoding="async"' + (i > ui.reader.page + 2 ? ' loading="lazy"' : '') + '>'
            + '<div class="rd-after" data-i="' + i + '">' + pageAfterHTML(comic, i) + '</div>').join('')
            + readerEndHTML(comic);
    }
    readerScrollTo(ui.reader.page);
    updateScrollSpot(comic, fromRoute);
}
function readerScrollTo(i) {
    const img = $('#rd-scroll img[data-i="' + i + '"]'); if (!img) return;
    byId('rd-stage').scrollTop = img.offsetTop;
    // Pages above may still be loading and push it down: follow it for a moment, until the reader scrolls
    ui.reader.settle = { i, t: Date.now() };
}
function onReaderScroll() {
    const comic = getComic(ui.reader.id); if (!comic || readerMode(comic) !== 'scroll') return;
    const stage = byId('rd-stage'), mid = stage.scrollTop + stage.clientHeight * 0.4;
    let cur = 0;
    for (const im of $$('#rd-scroll img')) { if (im.offsetTop <= mid) cur = Number(im.dataset.i); else break; }
    if (cur !== ui.reader.page) { ui.reader.page = cur; updateScrollSpot(comic); }
}
function updateScrollSpot(comic, fromRoute) {
    const p = clamp(ui.reader.page, 0, comic.pages.length - 1);
    byId('rd-page').textContent = 'Page ' + (p + 1) + ' of ' + comic.pages.length;
    renderReaderPager(comic, [p]);
    saveReaderSpot(comic, p, p, fromRoute);
    renderReaderSide();
}

function setReaderMode(mode) {
    const comic = getComic(ui.reader.id); if (!comic || !READER_MODES.includes(mode)) return;
    const all = readJSON(KEYS.readerModes, {}) || {}; all[comic.id] = mode; writeJSON(KEYS.readerModes, all);
    if (mode === 'spread' && !spreadFits()) showToast('Two pages side by side needs a wider screen, so this one shows a page at a time.', 'info');
    if (mode === 'panels') { arriveOnPage(comic, ui.reader.page); byId('rd-pan-img').dataset.armed = '1'; byId('rd-pan-img').dataset.page = ''; }
    byId('rd-stage').scrollTop = 0;
    renderReader();
}

// Next or previous: a page, a pair of pages, a panel, or a scroll to the next page down
function readerStep(dir) {
    const comic = getComic(ui.reader.id); if (!comic) return;
    if (readerMode(comic) === 'panels') { panelStep(comic, dir); return; }
    const total = comic.pages.length, shown = readerShown(comic);
    const n = dir > 0 ? shown[shown.length - 1] + 1 : shown[0] - 1;
    if (n < 0) return;
    if (n >= total) { closeReader(); return; }
    if (readerMode(comic) === 'spread' && spreadFits() && !reduceMotion() && !byId('reader').classList.contains('is-fit-width')) { flipTo(n, dir); return; }
    readerGo(n);
}

/* Page turn in two-page mode: the right page lifts and turns over the spine onto the left, showing the next
   pair (going back, the left page turns the other way). The new pair is drawn underneath straight away; the
   page that's turning is a two-sided copy on top, and the old page it lands on stays in view until it's covered. */
function finishFlip() { const f = ui.reader.flip; if (f) { ui.reader.flip = null; f(); } }
function flipTo(n, dir) {
    finishFlip();
    const stage = byId('rd-stage'), pair = byId('rd-spread');
    const old = $$('img', pair);
    if (old.length !== 2) { readerGo(n); return; }
    const box = stage.getBoundingClientRect();
    const rect = el => { const q = el.getBoundingClientRect(); return 'left:' + (q.left - box.left) + 'px;top:' + (q.top - box.top) + 'px;width:' + q.width + 'px;height:' + q.height + 'px'; };
    const src = el => el.classList.contains('is-blank') ? '' : el.getAttribute('src');
    const moving = dir > 0 ? old[1] : old[0], staying = dir > 0 ? old[0] : old[1];
    const movingAt = rect(moving), stayingAt = rect(staying), movingSrc = src(moving), stayingSrc = src(staying);
    ui.reader.page = n;
    renderReader();
    const now = $$('img', pair), landing = dir > 0 ? now[0] : now[1];
    if (!landing) return;
    const landSrc = src(landing);
    landing.style.visibility = 'hidden';
    const layer = document.createElement('div');
    layer.className = 'rd-flip-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = (stayingSrc ? '<img class="rd-flip-still" src="' + esc(stayingSrc) + '" alt="" style="' + stayingAt + '">' : '')
        + '<div class="rd-leaf ' + (dir > 0 ? 'is-next' : 'is-prev') + '" style="' + movingAt + '">'
        + '<div class="rd-face is-front">' + (movingSrc ? '<img src="' + esc(movingSrc) + '" alt="">' : '') + '</div>'
        + '<div class="rd-face is-back">' + (landSrc ? '<img src="' + esc(landSrc) + '" alt="">' : '') + '</div></div>';
    stage.appendChild(layer);
    const leaf = $('.rd-leaf', layer);
    let timer = 0;
    const done = () => { clearTimeout(timer); layer.parentNode && layer.parentNode.removeChild(layer); landing.style.visibility = ''; };
    ui.reader.flip = done;
    void leaf.offsetWidth;
    leaf.classList.add('is-turning');
    leaf.addEventListener('transitionend', () => { if (ui.reader.flip === done) finishFlip(); }, { once: true });
    timer = setTimeout(() => { if (ui.reader.flip === done) finishFlip(); }, 900);
}
function readerGo(n) {
    const comic = getComic(ui.reader.id); if (!comic) return;
    if (n < 0) return;
    if (n >= comic.pages.length) { closeReader(); return; }
    if (readerMode(comic) === 'panels' && n !== ui.reader.page) arriveOnPage(comic, n);
    ui.reader.page = n;
    if (readerMode(comic) === 'scroll') { readerScrollTo(n); updateScrollSpot(comic); return; }
    renderReader();
}
/* Panel by panel: the page is zoomed so one panel fills the screen and the rest of the page is dimmed. Next and
   previous move panel to panel, then on to the next page, where the whole page shows for a moment before the
   first panel (straight to it for visitors who ask for less motion). Tapping the middle, or the Whole page
   button, zooms out to the whole page and back. A page without panels shows whole. The same on phones and
   computers: tap or click the sides, swipe, or use the arrow keys. */
function readerSteps(comic, i) { const p = pagePanels(comic, i); return p.length ? p : [[0, 0, 1, 1]]; }
// Landing on a page: the whole page first if it has panels, else its only step
function arriveOnPage(comic, n) {
    clearTimeout(ui.reader.peek);
    ui.reader.back = null;
    ui.reader.panel = pagePanels(comic, n).length && !reduceMotion() ? -1 : 0;
}
function renderReaderPanels(comic, fromRoute) {
    const p = clamp(ui.reader.page, 0, comic.pages.length - 1), box = byId('rd-pan'), img = byId('rd-pan-img');
    byId('rd-img').hidden = true; byId('rd-spread').hidden = true; byId('rd-scroll').hidden = true; box.hidden = false;
    if (img.dataset.page !== comic.id + ':' + p) {
        img.dataset.page = comic.id + ':' + p;
        if (img.dataset.armed !== '1') arriveOnPage(comic, p);
        box.classList.add('is-new');
        img.src = comic.pages[p]; img.alt = pageAlt(comic, p);
        // A picture the browser already has may not fire its load again
        if (img.complete && img.naturalWidth) requestAnimationFrame(panelsLoaded);
    }
    img.dataset.armed = '';
    ui.reader.panel = clamp(ui.reader.panel, -1, readerSteps(comic, p).length - 1);
    renderReaderPager(comic, [p]);
    saveReaderSpot(comic, p, p, fromRoute);
    showPanel(false);
    [p + 1, p + 2].forEach(i => { if (comic.pages[i]) { const im = new Image(); im.src = comic.pages[i]; } });
}
// Zooms to the current panel (or the whole page), and updates the counter and the Whole page button
function showPanel(animate) {
    const comic = getComic(ui.reader.id); if (!comic || readerMode(comic) !== 'panels') return;
    const p = ui.reader.page, steps = readerSteps(comic, p), k = ui.reader.panel, many = pagePanels(comic, p).length;
    byId('rd-page').textContent = 'Page ' + (p + 1) + ' of ' + comic.pages.length + (many ? (k < 0 ? ' · Whole page' : ' · Panel ' + (k + 1) + ' of ' + many) : '');
    const whole = byId('rd-whole'); whole.setAttribute('aria-pressed', String(k < 0)); whole.disabled = !many;
    const box = byId('rd-pan'), img = byId('rd-pan-img'), hole = byId('rd-pan-hole'), cut = byId('rd-pan-cut');
    box.toggleAttribute('data-whole', k < 0 || !many);
    const nw = img.naturalWidth, nh = img.naturalHeight;
    if (!nw || !nh || !img.complete) return; // the picture's load event calls this again
    const r = k < 0 ? [0, 0, 1, 1] : steps[k], [x, y, w, h] = panelBox(r);
    const W = box.clientWidth, H = box.clientHeight, pad = Math.min(24, W * .04);
    if (W < 10 || H < 10) return;
    // How big a box of the page shows: as large as fits, but a small panel never blows up past one and a half
    // times the picture's own size, so it stays sharp
    const cap = Math.max(1.5, Math.min(W / nw, H / nh));
    const fit = b => Math.min((W - pad * 2) / (b[2] * nw), (H - pad * 2) / (b[3] * nh));
    const s = k < 0 ? fit([0, 0, 1, 1]) : Math.min(fit([x, y, w, h]), cap);
    // The picture is laid out only as big as this page's closest panel needs, not at its full size: a phone
    // moving a page thousands of pixels across can drop frames and flash. It's the same sharpness on screen.
    const base = Math.min(1, Math.max(fit([0, 0, 1, 1]), ...pagePanels(comic, p).map(q => Math.min(fit(panelBox(q)), cap))));
    const pw = w * nw, ph = h * nh;
    const tx = W / 2 - (x * nw + pw / 2) * s, ty = H / 2 - (y * nh + ph / 2) * s;
    box.classList.toggle('no-anim', !animate);
    img.style.width = (nw * base).toFixed(1) + 'px'; img.style.height = (nh * base).toFixed(1) + 'px';
    img.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + (s / base).toFixed(5) + ')';
    // The window onto the panel, and four dim bars around it. All of them glide by transform like the picture,
    // so they stay in step with it even when the phone is busy. The bars (and a shape's cut-out) are solid
    // black and overlap a little, inside one group that's see-through as a whole: pieces that only met edge
    // to edge left a faint light line where they joined.
    const L = W / 2 - pw * s / 2, T = H / 2 - ph * s / 2, ww = pw * s, hh = ph * s;
    const move = (el, dx, dy, sx, sy) => { el.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + sx.toFixed(5) + ',' + sy.toFixed(5) + ')'; };
    let group = box.querySelector('.rd-pan-dims');
    if (!group) {
        box.insertAdjacentHTML('beforeend', '<div class="rd-pan-dims" aria-hidden="true">' + '<i class="rd-pan-dim"></i>'.repeat(4) + '</div>');
        group = box.querySelector('.rd-pan-dims'); group.appendChild(hole);
    }
    const dims = group.querySelectorAll('.rd-pan-dim');
    move(hole, L, T, ww / W, hh / H);
    move(dims[0], 0, T - H, 1, 1);
    move(dims[1], 0, T + hh, 1, 1);
    move(dims[2], L - W, T - 2, 1, (hh + 4) / H);
    move(dims[3], L + ww, T - 2, 1, (hh + 4) / H);
    // A shaped panel: inside its box, everything outside the shape is dimmed too. While the view glides to
    // the next panel the shape fades out, and the new one fades in as it arrives.
    clearTimeout(showPanel.cutTimer);
    cut.classList.remove('is-on');
    if (k >= 0 && isShape(r)) {
        const clip = 'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, '
            // the cut-out reaches 2% past the panel's box on every side (see .rd-pan-cut), so its corners map in by that
            + r.concat([r[0]]).map(q => (((q[0] - x) / w + .02) / 1.04 * 100).toFixed(2) + '% ' + (((q[1] - y) / h + .02) / 1.04 * 100).toFixed(2) + '%').join(', ') + ')';
        const show = () => { cut.style.clipPath = clip; cut.classList.add('is-on'); };
        if (animate) showPanel.cutTimer = setTimeout(show, 420); else show();
    }
}
function panelsLoaded() {
    const comic = getComic(ui.reader.id); if (!comic || readerMode(comic) !== 'panels') return;
    // Shown once the browser has the page ready to draw, so a big page never appears half-drawn
    const img = byId('rd-pan-img'), page = img.dataset.page;
    if (img.decode && !img.dataset.ready) { img.decode().catch(() => {}).then(() => { if (img.dataset.page === page) { img.dataset.ready = page; panelsLoaded(); } }); return; }
    if (img.dataset.ready && img.dataset.ready !== page) { img.dataset.ready = ''; return panelsLoaded(); }
    byId('rd-pan').classList.remove('is-new');
    showPanel(false);
    // The moment on the whole page, then into the first panel
    clearTimeout(ui.reader.peek);
    if (ui.reader.panel < 0 && ui.reader.back == null) ui.reader.peek = setTimeout(() => { if (ui.reader.panel < 0 && ui.reader.back == null) { ui.reader.panel = 0; showPanel(true); } }, 650);
}
function panelStep(comic, dir) {
    clearTimeout(ui.reader.peek);
    const p = ui.reader.page, steps = readerSteps(comic, p), k = ui.reader.panel;
    if (k < 0 && ui.reader.back != null) { ui.reader.panel = clamp(ui.reader.back + dir, 0, steps.length - 1); ui.reader.back = null; showPanel(true); return; }
    ui.reader.back = null;
    if (dir > 0 && k + 1 < steps.length) { ui.reader.panel = k + 1; showPanel(true); return; }
    if (dir < 0 && k > 0) { ui.reader.panel = k - 1; showPanel(true); return; }
    if (dir > 0) { if (p + 1 >= comic.pages.length) { closeReader(); return; } readerGo(p + 1); return; }
    if (p === 0) return;
    // Back onto the previous page, at its last panel
    const img = byId('rd-pan-img');
    ui.reader.page = p - 1; ui.reader.panel = readerSteps(comic, p - 1).length - 1; img.dataset.armed = '1';
    renderReader();
}
// The middle of the page, or the Whole page button: zoom out to the whole page, and back to the same panel
function panelWhole() {
    const comic = getComic(ui.reader.id); if (!comic || readerMode(comic) !== 'panels' || !pagePanels(comic, ui.reader.page).length) return;
    clearTimeout(ui.reader.peek);
    if (ui.reader.panel >= 0) { ui.reader.back = ui.reader.panel; ui.reader.panel = -1; }
    else { ui.reader.panel = ui.reader.back != null ? ui.reader.back : 0; ui.reader.back = null; }
    showPanel(true);
}

/* Notes and comments: a page's author's note and its comments, in a panel beside the page on a computer and
   sliding up over it on a phone. A line under the page shows the note when the panel is closed. In the long
   scroll, each page's note and a comments button sit right under it. */
function pageAfterHTML(comic, i) {
    const note = pageInfo(comic, i).note, talk = currentConfig.allowComments !== false;
    if (!note && !talk) return '';
    const n = commentCount(pageKey(comic, i));
    return (note ? '<div class="rd-note"><p class="rd-note-by">Note from ' + esc(siteName()) + '</p><div class="prose">' + md(note) + '</div></div>' : '')
        + (talk ? '<button class="btn small on-dark rd-after-talk" data-action="reader-talk" data-page="' + i + '"><i class="fa-regular fa-comment" aria-hidden="true"></i> ' + (n ? plural(n, 'comment') : 'Comment on this page') + '</button>' : '');
}
function readerTalkPages(comic) {
    const mode = readerMode(comic);
    return mode === 'scroll' || mode === 'panels' ? [clamp(ui.reader.page, 0, comic.pages.length - 1)] : readerShown(comic);
}
// The counts and the note line, without touching an open comment box
function refreshReaderTalk() {
    const comic = getComic(ui.reader.id); if (!comic) return;
    const talk = currentConfig.allowComments !== false, shown = readerTalkPages(comic);
    const btn = byId('rd-talk');
    btn.hidden = !talk && !(comic.pages || []).some((_, i) => pageInfo(comic, i).note);
    const n = shown.reduce((s, i) => s + commentCount(pageKey(comic, i)), 0), noted = shown.find(i => pageInfo(comic, i).note);
    byId('rd-talk-n').textContent = n;
    byId('rd-talk-n').hidden = !talk;
    btn.classList.toggle('has-note', noted != null);
    btn.setAttribute('aria-label', (ui.reader.side ? 'Close' : 'Open') + ' notes and comments' + (talk ? ' (' + plural(n, 'comment') + ')' : ''));
    const strip = byId('rd-note-strip');
    strip.hidden = noted == null || ui.reader.side || readerMode(comic) === 'scroll';
    if (noted != null) strip.innerHTML = '<b>Note from ' + esc(siteName()) + ':</b> <span>' + esc(excerpt(pageInfo(comic, noted).note, 140)) + '</span>';
    if (readerMode(comic) === 'scroll') $$('#rd-scroll .rd-after').forEach(a => { a.innerHTML = pageAfterHTML(comic, Number(a.dataset.i)); });
    // On the last page: when the next one comes out
    const nx = comicNext(comic), next = byId('rd-next');
    const atEnd = !!nx && readerMode(comic) !== 'scroll' && shown.includes(comic.pages.length - 1);
    next.hidden = !atEnd;
    if (!atEnd) next.dataset.at = '';
    else if (next.dataset.at !== String(nx.at)) { next.dataset.at = nx.at; next.innerHTML = cdClock() + '<span>Next page in <b>' + cdSpan(nx.at, 'short') + '</b> · ' + esc(cdWhen(nx.at)) + '</span>'; }
    const tabs = $$('#rd-side [data-action="reader-side-page"]');
    tabs.forEach(t => { const c = commentCount(pageKey(comic, Number(t.dataset.page))); const s = $('small', t); if (s) s.textContent = c ? ' · ' + c : ''; });
}
function renderReaderSide() {
    const comic = getComic(ui.reader.id); if (!comic) return;
    const r = byId('reader'), side = byId('rd-side'), shown = readerTalkPages(comic);
    r.classList.toggle('has-side', ui.reader.side);
    byId('rd-talk').setAttribute('aria-pressed', String(ui.reader.side));
    side.hidden = !ui.reader.side;
    refreshReaderTalk();
    if (!ui.reader.side) { side.innerHTML = ''; return; }
    const p = shown.includes(ui.reader.sidePage) ? ui.reader.sidePage : shown[0];
    ui.reader.sidePage = p;
    const key = pageKey(comic, p), note = pageInfo(comic, p).note, talk = currentConfig.allowComments !== false;
    // Same page as before: refresh its comments, and keep anything being typed
    if (side.dataset.key === key) { if (talk) renderComments(key); return; }
    side.dataset.key = key;
    side.innerHTML = '<div class="rd-side-head"><h2 class="rd-side-title">' + (shown.length > 1 ? 'Pages ' + (shown[0] + 1) + '–' + (shown[shown.length - 1] + 1) : 'Page ' + (p + 1)) + '</h2>'
        + '<button class="icon-btn on-dark" data-action="reader-talk" aria-label="Close notes and comments"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div>'
        + (shown.length > 1 ? '<div class="rd-side-tabs" role="group" aria-label="Which page">' + shown.map(i => '<button class="pg" data-action="reader-side-page" data-page="' + i + '" aria-pressed="' + (i === p) + '">Page ' + (i + 1) + '<small></small></button>').join('') + '</div>' : '')
        + '<div class="rd-side-body" data-thread="' + esc(key) + '">'
        + (note ? '<div class="rd-note"><p class="rd-note-by">Note from ' + esc(siteName()) + '</p><div class="prose">' + md(note) + '</div></div>' : '')
        + (talk ? '<section class="rd-comments" aria-labelledby="rd-c-title"><h3 class="comments-title" id="rd-c-title"></h3><div id="rd-c-list"></div></section>'
            : (note ? '' : '<p class="no-comments">Nothing here yet.</p>'))
        + '</div>'
        + (talk ? composerHTML('rd-c', key) : '');
    if (talk) renderComments(key);
    refreshReaderTalk();
}
function toggleReaderSide(page) {
    const comic = getComic(ui.reader.id); if (!comic) return;
    if (page != null && page !== '') {
        const n = Number(page);
        // In the long scroll, a page's own comments button opens the panel on that page
        if (readerMode(comic) === 'scroll' && n !== ui.reader.page) { ui.reader.page = n; updateScrollSpot(comic); }
        ui.reader.sidePage = n; ui.reader.side = true;
    } else ui.reader.side = !ui.reader.side;
    byId('rd-side').dataset.key = '';
    renderReaderSide();
    // The page area changed size beside the panel
    requestAnimationFrame(() => showPanel(false));
    if (ui.reader.side) { const t = $('#rd-side textarea'); if (t && window.innerWidth >= 900) t.focus({ preventScroll: true }); else { const c = $('#rd-side .icon-btn'); if (c) c.focus({ preventScroll: true }); } }
    else { const b = byId('rd-talk'); if (b && !b.hidden) b.focus({ preventScroll: true }); }
}
function pageWindow(current, total) {
    const narrow = window.innerWidth < 520;
    if (total <= (narrow ? 5 : 7)) return Array.from({ length: total }, (_, i) => i);
    const out = [0];
    const r = narrow ? 0 : 2;
    const lo = Math.max(1, current - r), hi = Math.min(total - 2, current + r);
    if (lo > 1) out.push('…');
    for (let i = lo; i <= hi; i++) out.push(i);
    if (hi < total - 2) out.push('…');
    out.push(total - 1);
    return out;
}

function closeReader(fromRoute) {
    const r = byId('reader');
    if (!Modals.isOpen(r)) { ui.reader.id = null; return; }
    const id = ui.reader.id;
    ui.reader.id = null;
    clearTimeout(ui.reader.peek);
    byId('rd-pan-img').dataset.page = '';
    Modals.close(r);
    if (!fromRoute && id != null) setHash('#/comics/' + id, true);
    if (id != null && ui.comic.id === id) {
        const prog = comicProgress()[id];
        $$('#co-grid .page-thumb').forEach((b, i) => b.classList.toggle('is-last', i === prog));
        const thumb = $$('#co-grid .page-thumb')[prog];
        if (thumb) thumb.scrollIntoView({ block: 'center' });
    }
    updateTitle();
}

/* ═════════════════════════════════════════════
   BRIDGE (uploads to Neocities via applesaucy's bridge)
   One upload at a time, each waits for its own result.
   ═════════════════════════════════════════════ */

const Bridge = { frame: null, ready: false, waiters: [], queue: [], busy: null, tokenResolve: null };

function injectBridge() {
    if (IS_LOCAL_FILE || Bridge.frame) return;
    const f = document.createElement('iframe');
    f.id = 'bridge-frame';
    f.title = 'Upload bridge';
    f.setAttribute('aria-hidden', 'true');
    f.tabIndex = -1;
    f.style.cssText = 'position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;border:0;left:-9999px;top:0;';
    f.addEventListener('load', () => {
        Bridge.ready = true;
        Bridge.waiters.splice(0).forEach(fn => fn());
        pumpBridge();
    });
    f.src = FIXED_BRIDGE_URL;
    document.body.appendChild(f);
    Bridge.frame = f;
}

function whenBridgeReady(timeout = 15000) {
    return new Promise(resolve => {
        if (Bridge.ready) return resolve(true);
        injectBridge();
        if (!Bridge.frame) return resolve(false);
        const t = setTimeout(() => resolve(false), timeout);
        Bridge.waiters.push(() => { clearTimeout(t); resolve(true); });
    });
}

function bridgeSend(message, timeout) {
    return new Promise(resolve => {
        Bridge.queue.push({ message, resolve, timeout: timeout || 45000 });
        updateSyncChip();
        pumpBridge();
    });
}

async function pumpBridge() {
    if (Bridge.busy || !Bridge.queue.length) return;
    const job = Bridge.queue.shift();
    Bridge.busy = job;
    updateSyncChip();
    const ok = await whenBridgeReady();
    if (Bridge.busy !== job) return;
    if (!ok || !Bridge.frame || !Bridge.frame.contentWindow) {
        finishBridgeJob({ success: false, message: 'The upload bridge didn\'t load. Check your connection and refresh.' });
        return;
    }
    job.timer = setTimeout(() => finishBridgeJob({ success: false, message: 'The upload timed out.', timedOut: true }), job.timeout);
    Bridge.frame.contentWindow.postMessage(job.message, BRIDGE_ORIGIN);
}

function finishBridgeJob(result) {
    const job = Bridge.busy; if (!job) return;
    clearTimeout(job.timer);
    Bridge.busy = null;
    noteSave(job.message.filename, result.success);
    job.resolve(result);
    updateSyncChip();
    setTimeout(pumpBridge, 60);
}

function handleBridgeMessage(e) {
    if (!Bridge.frame || e.source !== Bridge.frame.contentWindow) return;
    const d = e.data || {};
    if (d.type === 'TOKEN_RESULT') {
        if (Bridge.tokenResolve) {
            if (!d.success) showToast('Couldn\'t create a secure token: ' + (d.message || 'unknown error'), 'error');
            Bridge.tokenResolve(d.success ? d.token : null);
            Bridge.tokenResolve = null;
        }
    } else if (d.type === 'UPLOAD_RESULT') {
        finishBridgeJob({ success: !!d.success, message: d.message || '' });
    }
}

async function requestTokenGeneration(key, pass) {
    const ok = await whenBridgeReady();
    if (!ok) { showToast('The upload bridge didn\'t load. Check your connection and try again.', 'error'); return null; }
    return new Promise(resolve => {
        Bridge.tokenResolve = resolve;
        Bridge.frame.contentWindow.postMessage({ type: 'TOKENIZE', rawKey: key, adminPass: pass }, BRIDGE_ORIGIN);
        setTimeout(() => { if (Bridge.tokenResolve === resolve) { Bridge.tokenResolve = null; resolve(null); } }, 15000);
    });
}

// The files whose last save didn't reach the site. Only these two count: a refused feed or preview says so in its own place
const unsaved = new Set();
function noteSave(file, ok) { if (ok) unsaved.delete(file); else if (file === 'system.js' || file === 'interactions.js') unsaved.add(file); }
function updateSyncChip() {
    const chip = byId('sync-chip'); if (!chip) return;
    const n = Bridge.queue.length + (Bridge.busy ? 1 : 0);
    if (n) { chip.dataset.state = 'syncing'; chip.textContent = n > 1 ? 'Syncing ' + n + ' files' : 'Syncing'; }
    else if (unsaved.size) { chip.dataset.state = 'error'; chip.textContent = 'Last sync failed'; chip.title = 'Click Sync everything to try again'; }
    else { chip.dataset.state = 'idle'; chip.textContent = 'All changes synced'; chip.title = ''; }
}

function sanitizeBeforeSave() {
    let stripped = 0;
    postsCache.forEach(p => {
        if (p.content && p.content.includes('data:image/')) {
            const before = p.content.length;
            p.content = p.content.replace(/data:image\/[a-z+]+;base64,[A-Za-z0-9+/=]+/g, '[image]');
            if (p.content.length < before) stripped++;
        }
        if (p.media === undefined || p.media === null) delete p.media;
        if (p.at && p.at <= Date.now()) delete p.at;
    });
    return stripped;
}

/* system.js holds the settings, posts and comics, as in the original LBM. Posts and comics had files of their own
   until December 2026, when the upload helper stopped taking any names but the original's. */
function systemPayload(token) {
    return { adminHash: globalAdminHash, salt: globalSalt, siteConfig: currentConfig, authToken: token || globalAuthToken, apiKey: null, posts: postsCache, comics: comicsCache, savedAt };
}
// Saving sends all of it at once, so a page opened before a save made somewhere else must not write over that save
async function savedElsewhere() {
    try {
        const res = await fetch('system.js?v=' + Date.now(), { cache: 'no-store' });
        const m = res.ok && (await res.text()).match(/AZUMINT_SYSTEM\s*=\s*["']([^"']*)["']/);
        return !!m && (Number(JSON.parse(base64ToUnicode(m[1])).savedAt) || 0) > savedAt;
    } catch (e) { return false; }
}
const SAVED_ELSEWHERE_MSG = 'Your site was changed in another tab or on another device after this page opened. Refresh the page, then make this change again.';

/* Returns a promise with { success, message } */
async function uploadToBridge(target, opts = {}) {
    if (typeof opts !== 'object' || opts === null || opts instanceof File) opts = { mediaFile: opts };
    const token = opts.token || globalAuthToken;
    if (!token) {
        if (!opts.quiet) showToast('Your site isn\'t connected to Neocities yet. Reconnect it to sync.', 'error');
        return { success: false, message: 'no token' };
    }
    if (target === 'posts' || target === 'comics') target = 'system';
    if ((target === 'system' ? ['system.js', 'posts.js', 'comics.js'] : [target + '.js']).some(f => loadFailed.has(f))) {
        if (!opts.quiet) showToast(LOAD_FAILED_MSG, 'error');
        return { success: false, message: 'load failed' };
    }
    let passwordCheck = null;
    if (['system', 'media_only', 'page', 'feed'].includes(target)) {
        if (!sessionPassword) {
            if (!opts.quiet) showToast('Your admin session ended. Log in again to save.', 'error');
            return { success: false, message: 'no session' };
        }
        passwordCheck = sessionPassword;
    }
    let fileContent = '', filename = '', mediaName = null;
    if (target === 'system') {
        if (await savedElsewhere()) {
            if (!opts.quiet) showToast(SAVED_ELSEWHERE_MSG, 'error');
            return { success: false, message: 'saved elsewhere' };
        }
        attachPreviews(); sanitizeBeforeSave();
        savedAt = Math.max(Date.now(), savedAt + 1); // set before sending, so a second save right behind this one knows it's ours
        fileContent = 'window.AZUMINT_SYSTEM = "' + unicodeToBase64(JSON.stringify(systemPayload(token))) + '";';
        filename = 'system.js';
    } else if (target === 'interactions') {
        fileContent = 'window.AZUMINT_INTERACTIONS = "' + unicodeToBase64(JSON.stringify(opts.data || interactionsCache)) + '";';
        filename = 'interactions.js';
    } else if (target === 'page') {
        fileContent = opts.content || ''; filename = 'index.html';
    } else if (target === 'feed') {
        fileContent = opts.content || ''; filename = feedFile();
    } else if (target === 'media_only') {
        if (!opts.mediaFile) return { success: false, message: 'no file' };
        const raw = opts.mediaPath || 'img/' + safeFileName(opts.mediaFile.name, opts.mediaFile.type);
        mediaName = raw.indexOf('/') === -1 ? 'img/' + raw : raw;
    }
    const result = await bridgeSend({
        type: 'UPLOAD', authToken: token, passwordCheck,
        fileContent, filename, mediaFile: opts.mediaFile || null, mediaName
    }, target === 'media_only' ? 120000 : 45000);
    if (!result.success) {
        const msg = result.message || '';
        // A refused index.html or feed is about the file, not the connection (see admin.js)
        if (isAdminLoggedIn && target !== 'page' && target !== 'feed' && /invalid|403|credential|corrupt/i.test(msg)) openRepair();
        else if (isAdminLoggedIn && !opts.quiet) showToast('Couldn\'t sync ' + (filename || 'that file') + '. ' + (msg || 'Try again.'), 'error');
    }
    return result;
}

/* ═════════════════════════════════════════════
   SAVING
   ═════════════════════════════════════════════ */

function saveDataLocally() {
    sanitizeBeforeSave();
    writeJSON(KEYS.system, { adminHash: globalAdminHash, salt: globalSalt, siteConfig: currentConfig, authToken: globalAuthToken });
    writeJSON(KEYS.posts, postsCache);
    writeJSON(KEYS.comics, comicsCache);
    writeJSON(KEYS.interactions, interactionsCache);
}

function isLocalMode() { return IS_LOCAL_FILE || !globalAuthToken; }

// What a failed save says. A refused key opens the reconnect box instead, so it says nothing here
function saveProblem(msg) {
    return msg === 'load failed' ? LOAD_FAILED_MSG : msg === 'saved elsewhere' ? SAVED_ELSEWHERE_MSG
        : msg === 'no session' ? 'Your admin session ended. Log in again to save.' : msg ? 'The upload helper said: ' + msg.slice(0, 120) : '';
}
async function syncSite(what, labels) {
    saveDataLocally();
    if (isLocalMode()) {
        downloadSystemJS();
        showToast('Saved here. Upload the downloaded system.js to Neocities.', 'info');
        return { success: true, local: true };
    }
    const t = showToast(labels[0], 'loading');
    const r = await uploadToBridge('system', { quiet: true });
    noteSave('system.js', r.success); updateSyncChip(); // also when it was stopped before sending
    dismissToast(t);
    if (r.success) {
        showToast(labels[1]);
        if (what === 'posts' && typeof writeFeed === 'function') writeFeed();
    } else if (!/invalid|403|credential|corrupt/i.test(r.message || '')) showToast('Couldn\'t save. ' + (saveProblem(r.message) || 'Try again.'), 'error');
    return r;
}
function saveSystem() { return syncSite('settings', ['Saving settings', 'Settings synced']); }
function savePosts() { return syncSite('posts', ['Saving posts', 'Posts synced']); }
function saveComics() { return syncSite('comics', ['Saving comics', 'Comics synced']); }
function saveAll() { return syncSite('posts', ['Saving your changes', 'Changes synced']); }

function downloadSystemJS() { downloadFile('window.AZUMINT_SYSTEM = "' + unicodeToBase64(JSON.stringify(systemPayload())) + '";', 'system.js'); }
function downloadPostsJS() { sanitizeBeforeSave(); downloadFile('window.AZUMINT_POSTS = "' + unicodeToBase64(JSON.stringify(postsCache)) + '";', 'posts.js'); }
function downloadComicsJS() { downloadFile('window.AZUMINT_COMICS = "' + unicodeToBase64(JSON.stringify(comicsCache)) + '";', 'comics.js'); }

/* ═════════════════════════════════════════════
   PREVIEWS
   Each uploaded picture also gets a small WebP copy in a p/ folder beside it (img/p/, img/comics/space-cats/p/).
   Cards, tiles, boards, sliders and covers show the copy; opening a piece shows the full picture.
   Posts and comics list their copies in previews ({ picture: copy }), and the site settings do the same
   for their own pictures (profile picture, header images, tier examples, slider images).
   Posts also keep each picture's shape in sizes ({ picture: [width, height] }), so a board can hold
   the right space for a picture before it loads.
   ═════════════════════════════════════════════ */

const freshPreviews = new Map(), freshSizes = new Map(); // made this visit and not saved yet
let previewIndex = null, previewFrom = [];
function pictureIndex() {
    const from = [postsCache, comicsCache, currentConfig];
    if (!previewIndex || from.some((x, i) => x !== previewFrom[i])) {
        previewIndex = { thumbs: new Map(), sizes: new Map() }; previewFrom = from;
        const add = (m, into, ok) => { if (m && typeof m === 'object') Object.entries(m).forEach(([k, v]) => { if (ok(v)) into.set(k, v); }); };
        const str = v => typeof v === 'string', pair = v => Array.isArray(v) && v[0] > 0 && v[1] > 0;
        postsCache.forEach(p => { add(p.previews, previewIndex.thumbs, str); add(p.sizes, previewIndex.sizes, pair); });
        comicsCache.forEach(c => add(c.previews, previewIndex.thumbs, str)); add(currentConfig.previews, previewIndex.thumbs, str);
    }
    return previewIndex;
}
function previewMap() { return pictureIndex().thumbs; }
// The small copy of a picture, or the picture itself when it has none
function thumbOf(url) { return (url && (freshPreviews.get(url) || previewMap().get(url))) || url; }
// A post picture's [width, height], or null when it isn't known
function sizeOf(url) { return (url && (freshSizes.get(url) || pictureIndex().sizes.get(url))) || null; }
// The picture a small copy was made from, so a copy that fails to load can fall back to it
function fullOf(thumb) {
    for (const m of [freshPreviews, previewMap()]) for (const [k, v] of m) if (v === thumb) return k;
    return '';
}
// Every picture the site settings use (posts and comics list their own)
function configImageRefs() {
    const c = currentConfig, cp = commPage();
    return [c.pfpImage, c.bgImage, c.bannerImage, cp.termsImage]
        .concat(bannerSettings().bannerImages || [], (cp.tiers || []).map(t => t.image), (sliderSettings().own || []).map(o => o.img))
        .filter(u => typeof u === 'string' && u);
}
// Writes the small copies (and post picture sizes) into the posts, comics and settings that use them,
// and drops ones they no longer use
function attachPreviews() {
    const put = (o, urls) => {
        const m = {};
        urls.forEach(u => { const t = thumbOf(u); if (t && t !== u) m[u] = t; });
        if (Object.keys(m).length) o.previews = m; else delete o.previews;
    };
    postsCache.forEach(p => {
        put(p, mediaList(p));
        const m = {};
        mediaList(p).forEach(u => { const s = sizeOf(u); if (s) m[u] = s; });
        if (Object.keys(m).length) p.sizes = m; else delete p.sizes;
    });
    comicsCache.forEach(c => put(c, (c.pages || []).concat(c.cover || [])));
    put(currentConfig, configImageRefs());
}

/* ═════════════════════════════════════════════
   CONNECTION REPAIR
   ═════════════════════════════════════════════ */

function openRepair() {
    const m = byId('repair-modal');
    if (Modals.isOpen(m)) return;
    Modals.open(m, { focus: '#repair-key' });
}
async function runRepair() {
    const key = byId('repair-key').value.trim();
    if (!key) { showToast('Paste your API key first.', 'error'); return; }
    if (!sessionPassword) { showToast('Log in again first, then reconnect.', 'error'); return; }
    const t = showToast('Reconnecting', 'loading');
    const token = await requestTokenGeneration(key, sessionPassword);
    dismissToast(t);
    if (!token) { showToast('That key didn\'t work. Double check it on Neocities.', 'error'); return; }
    globalAuthToken = token; globalApiKey = null;
    byId('repair-key').value = '';
    Modals.close(byId('repair-modal'));
    showToast('Reconnected');
    saveSystem();
}

/* ═════════════════════════════════════════════
   ADMIN: LOGIN
   ═════════════════════════════════════════════ */

async function loginAdmin() {
    const input = byId('admin-pass');
    if (!globalAdminHash) { showToast('This site hasn\'t been set up yet.', 'error'); showSetup(); return; }
    const raw = input.value;
    const hash = globalSalt ? await sha256(raw + globalSalt) : await sha256(raw);
    if (hash !== globalAdminHash) { showToast('That password isn\'t right.', 'error'); input.select(); return; }
    isAdminLoggedIn = true; sessionPassword = raw; input.value = '';
    if (globalApiKey && !globalAuthToken) {
        const t = showToast('Upgrading your site security', 'loading');
        const token = await requestTokenGeneration(globalApiKey, raw);
        dismissToast(t);
        if (token) { globalAuthToken = token; globalApiKey = null; saveSystem(); }
    }
    renderAdminView();
    renderFeed();
    if (ui.post.id != null) renderPostOverlay();
    showToast('Welcome back');
}

/* The admin tools load the first time Admin opens, so visitors never download them. Admin's settings and previews
   for the Art of Today pop-up need the pop-up's files too. */
const loadAdmin = () => lazy(['admin.css', 'admin.js', 'aotd.css', 'aotd.js'], () => !!(window.NEERG_ADMIN && window.NEERG_AOTD));

function renderAdminView() {
    byId('admin-login').hidden = isAdminLoggedIn;
    byId('admin-panel').hidden = !isAdminLoggedIn;
    // Start fetching the tools while the password is typed
    const ready = loadAdmin();
    if (!isAdminLoggedIn) { setTimeout(() => { if (ui.view === 'admin') byId('admin-pass').focus(); }, 60); return; }
    ready.then(ok => {
        if (!ok) { showToast('The admin tools didn\'t load. Check your connection and refresh the page.', 'error'); return; }
        if (ui.view !== 'admin' || !isAdminLoggedIn) return;
        updateSyncChip();
        renderRecovery();
        renderNewPostTags();
        showAdminTab(ui.adminTab || 'post');
        renderBackupNudge();
        adminArrived();
    });
}

function showAdminTab(tab) {
    ui.adminTab = tab;
    $$('[data-action="admin-tab"]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $$('[data-tab-panel]').forEach(p => { p.hidden = p.dataset.tabPanel !== tab; });
    if (tab === 'posts') renderManagePosts();
    if (tab === 'comics') renderComicsAdmin();
    if (tab === 'chars') renderCharsAdmin(true);
    if (tab === 'series') renderSeriesAdmin(true);
    if (tab === 'comm') populateCommForm();
    if (tab === 'site') populateSiteForm();
    if (tab === 'look') Studio.open();
    if (tab === 'banner') populateBannerForm();
    if (tab === 'links') renderLinksEditor();
}

/* Posts that exist in this browser's backup but not on the live site */
function renderRecovery() {
    const box = byId('recovery'); if (!box) return;
    const local = readJSON(KEYS.posts, []) || [];
    const dismissed = readJSON(KEYS.recoveryDismissed, []) || [];
    const live = new Set(postsCache.map(p => p.id));
    const missing = local.filter(p => p && p.id != null && !live.has(p.id) && !dismissed.includes(p.id));
    if (!missing.length || IS_LOCAL_FILE) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = '<span>This browser has ' + plural(missing.length, 'post') + ' that never made it to your live site.</span>'
        + '<span class="row-actions"><button class="btn small" data-action="recovery-dismiss">Dismiss</button><button class="btn btn-primary small" data-action="recovery-restore">Restore ' + (missing.length === 1 ? 'it' : 'them') + '</button></span>';
    box.dataset.ids = JSON.stringify(missing.map(p => p.id));
}
function recoveryRestore() {
    const ids = JSON.parse(byId('recovery').dataset.ids || '[]');
    const local = readJSON(KEYS.posts, []) || [];
    local.filter(p => ids.includes(p.id)).forEach(p => postsCache.push(p));
    renderHome(); renderRecovery();
    savePosts();
}
function recoveryDismiss() {
    const ids = JSON.parse(byId('recovery').dataset.ids || '[]');
    writeJSON(KEYS.recoveryDismissed, (readJSON(KEYS.recoveryDismissed, []) || []).concat(ids));
    byId('recovery').hidden = true;
}

/* ═════════════════════════════════════════════
   FIRST TIME SETUP
   ═════════════════════════════════════════════ */

let setupPreset = 0;
function showSetup() {
    const s = byId('setup'); s.hidden = false;
    document.documentElement.classList.add('is-locked');
    byId('su-presets').innerHTML = DARK_PRESETS.map((pr, i) => '<button type="button" class="preset" data-action="setup-preset" data-index="' + i + '" aria-pressed="' + (i === setupPreset) + '"><span class="strip">' + [0, 4, 3, 6, 1].map(n => '<i style="background:' + pr.colors[n] + '"></i>').join('') + '</span>' + esc(pr.name) + '</button>').join('');
    const backup = readJSON(KEYS.system, null);
    byId('su-restore-box').hidden = !(backup && backup.adminHash && !IS_LOCAL_FILE);
    injectBridge();
}
function hideSetup() { byId('setup').hidden = true; if (!Modals.stack.length) document.documentElement.classList.remove('is-locked'); }

async function generateSystem() {
    const pass = byId('su-pass').value, pass2 = byId('su-pass2').value, key = byId('su-key').value.trim();
    if (pass.length < 8) { showToast('Use at least 8 characters for your password.', 'error'); byId('su-pass').focus(); return; }
    if (pass !== pass2) { showToast('The two passwords don\'t match.', 'error'); byId('su-pass2').focus(); return; }
    if (!key && !IS_LOCAL_FILE) { showToast('Paste your Neocities API key so the site can save itself.', 'error'); byId('su-key').focus(); return; }
    const salt = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, '0')).join('');
    const hash = await sha256(pass + salt);
    let token = null;
    if (!IS_LOCAL_FILE) {
        const t = showToast('Creating your secure token', 'loading');
        token = await requestTokenGeneration(key, pass);
        dismissToast(t);
        if (!token) { showToast('Neocities didn\'t accept that key. Check it and try again.', 'error'); return; }
    }
    const v = id => byId(id).value.trim();
    const preset = DARK_PRESETS[setupPreset] || DARK_PRESETS[0];
    currentConfig.siteName = v('su-name') || 'NEERG';
    currentConfig.metaTitle = currentConfig.siteName;
    currentConfig.tagline = v('su-tagline'); currentConfig.leafletsName = v('su-feedname') || 'Works';
    currentConfig.copyright = v('su-copyright'); currentConfig.pfpImage = v('su-pfp');
    currentConfig.ageGate = byId('su-agegate').checked;
    currentConfig.reactionsEnabled = byId('su-reactions').checked;
    currentConfig.allowComments = byId('su-comments').checked;
    PALETTE_KEYS.forEach((k, i) => { currentConfig.colors[k] = preset.colors[i]; });
    currentConfig.statusColor = preset.colors[3];
    globalAdminHash = hash; globalSalt = salt; globalAuthToken = token; sessionPassword = pass;
    isAdminLoggedIn = true;
    hideSetup();
    applyVisualConfig(); renderHome();
    if (IS_LOCAL_FILE) { saveDataLocally(); downloadSystemJS(); showToast('Put the downloaded system.js next to index.html.', 'info'); }
    const saved = IS_LOCAL_FILE || (await saveSystem()).success;
    setHash('#/admin', false); route();
    if (saved) showToast('Your site is ready. Make your first post.');
}

async function restoreFromBackup() {
    const backup = readJSON(KEYS.system, null);
    if (!backup || !backup.adminHash) return;
    const pass = prompt('Enter the admin password for the saved site:');
    if (!pass) return;
    const hash = backup.salt ? await sha256(pass + backup.salt) : await sha256(pass);
    if (hash !== backup.adminHash) { showToast('That password doesn\'t match the saved site.', 'error'); return; }
    globalAdminHash = backup.adminHash; globalSalt = backup.salt; globalAuthToken = backup.authToken || null;
    mergeConfig(backup.siteConfig);
    postsCache = readJSON(KEYS.posts, []) || [];
    comicsCache = readJSON(KEYS.comics, []) || [];
    sessionPassword = pass; isAdminLoggedIn = true;
    hideSetup(); applyVisualConfig(); renderHome();
    if (!globalAuthToken) { openRepair(); return; }
    if ((await saveAll()).success) showToast('Site restored');
}

/* ═════════════════════════════════════════════
   LOADING SCREEN + AGE CHECK
   ═════════════════════════════════════════════ */

const Gate = { active: false, shown: 0, target: 0, raf: 0, done: false, drawn: -1 };
const GATE_BLOCKS = 20; // the blocks in the loading bar (style.css draws them, 5% each)

function ageAccepted() {
    const ok = parseInt(readText(KEYS.age) || '0', 10);
    return ok && Date.now() - ok < AGE_OK_DAYS * 86400000;
}
function gateInit() {
    const gate = byId('gate');
    if (ageAccepted() || document.documentElement.classList.contains('gate-passed')) { gate.hidden = true; return; }
    Gate.active = true;
    document.documentElement.classList.add('is-locked');
    const tick = () => {
        Gate.shown += (Gate.target - Gate.shown) * 0.12 + (Gate.shown < Gate.target ? 0.3 : 0);
        Gate.shown = Math.min(Gate.shown, Gate.target);
        const pct = Math.floor(Gate.shown + .1);
        if (pct !== Gate.drawn) {
            Gate.drawn = pct;
            const bar = byId('gate-bar');
            // The count goes up one at a time; the bar lights a whole block at a time
            bar.style.setProperty('--f', Math.round(pct / 100 * GATE_BLOCKS) / GATE_BLOCKS);
            bar.setAttribute('aria-valuenow', pct);
            byId('gate-pct').textContent = String(pct).padStart(3, '0');
        }
        if (Gate.shown >= 99.9 && Gate.done) { cancelAnimationFrame(Gate.raf); byId('gate-loader').classList.add('is-done'); setTimeout(gateLoaded, 350); return; }
        Gate.raf = requestAnimationFrame(tick);
    };
    Gate.raf = requestAnimationFrame(tick);
}
function gateProgress(pct) { if (Gate.active) Gate.target = Math.max(Gate.target, pct); }
// A file's line in the loader's list: OK once it has arrived, -- when the site doesn't have it (yet)
function gateFile(file, ok) {
    const li = Gate.active && $('.gate-log [data-file="' + file + '"]');
    if (li) li.dataset.state = ok ? 'ok' : 'none';
}
function gateDataReady() {
    if (!Gate.active) return;
    Gate.target = 100; Gate.done = true;
}
function gateSkip() {
    if (!Gate.active) return;
    cancelAnimationFrame(Gate.raf);
    Gate.active = false;
    byId('gate').hidden = true;
}
function gateLoaded() {
    if (currentConfig.ageGate === false) { gateClose(); return; }
    byId('gate-loader').hidden = true;
    byId('gate-window').hidden = false;
    setTimeout(() => { const y = $('.gate-yes'); if (y) y.focus(); }, 80);
}
function gateClose() {
    const gate = byId('gate');
    gate.classList.add('is-leaving');
    setTimeout(() => {
        gate.hidden = true; Gate.active = false;
        if (!Modals.stack.length) document.documentElement.classList.remove('is-locked');
        maybeShowAotd();
    }, 520);
}
function ageGateAccept() {
    try { localStorage.setItem(KEYS.age, String(Date.now())); } catch (e) {}
    const win = byId('gate-window');
    if (reduceMotion()) { gateClose(); return; }
    // The window's outline grows to fill the screen, then the whole thing fades away
    const rect = win.getBoundingClientRect();
    $$('*', win).forEach(el => { el.style.visibility = 'hidden'; });
    Object.assign(win.style, { position: 'fixed', left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px', background: 'transparent', borderColor: 'var(--text)', animation: 'none', margin: '0', minWidth: '0', zIndex: '1001' });
    win.getBoundingClientRect();
    win.style.transition = ['left', 'top', 'width', 'height', 'border-radius'].map(p => p + ' .75s cubic-bezier(.4,0,.2,1)').join(', ');
    Object.assign(win.style, { left: '0px', top: '0px', width: window.innerWidth + 'px', height: window.innerHeight + 'px', borderRadius: '0' });
    setTimeout(gateClose, 700);
}
function ageGateDeny() {
    byId('gate-body').innerHTML = '<div class="gate-denied"><p class="big" aria-hidden="true">🚫</p><p>Access denied.</p><p>You must be 18+ to view this site.</p></div>';
}

/* ═════════════════════════════════════════════
   ART OF TODAY (a pop-up with one piece from the archive, once a day per visitor)
   Its three designs are in aotd.js and aotd.css. Those load only on a day the pop-up is due, and with Admin
   (for its settings and previews), so other visits never download them.
   ═════════════════════════════════════════════ */

const AOTD_PHONE = '(max-width: 819.98px), (max-height: 519.98px)';
const loadAotd = () => lazy(['aotd.css', 'aotd.js'], () => !!window.NEERG_AOTD);
function aotdToday() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function aotdBlocked() { return Modals.stack.length || ui.view === 'admin' || !byId('setup').hidden || Gate.active; }
// Everything that can be checked without the pop-up's own files is checked here; showAotd (aotd.js) does the rest
async function maybeShowAotd() {
    if (!dataReady || currentConfig.artOfToday === false || aotdBlocked()) return;
    if (currentConfig.aotd && currentConfig.aotd.phones === false && window.matchMedia(AOTD_PHONE).matches) return;
    let seen = null;
    try { seen = localStorage.getItem(KEYS.aotdSeen); } catch (e) {}
    if (seen === aotdToday()) return;
    if (await loadAotd()) showAotd();
}

/* ═════════════════════════════════════════════
   DRAG TO REORDER (queues and comic pages)
   ═════════════════════════════════════════════ */

/* Swipe left/right on touch screens */
function onSwipe(el, onLeft, onRight) {
    let x0 = null, y0 = null, t0 = 0;
    el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || (e.target.closest && e.target.closest('.cmp'))) return; x0 = e.clientX; y0 = e.clientY; t0 = Date.now(); }, { passive: true });
    el.addEventListener('pointerup', e => {
        if (x0 === null) return;
        const dx = e.clientX - x0, dy = e.clientY - y0;
        x0 = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4 && Date.now() - t0 < 700) { if (dx < 0) onLeft(); else onRight(); }
    }, { passive: true });
}

/* ═════════════════════════════════════════════
   EVENTS
   ═════════════════════════════════════════════ */

const actions = {
    'gate-yes': () => ageGateAccept(),
    'gate-no': () => ageGateDeny(),
    'toggle-theme': () => { toggleDarkLight(); if (Studio.draft && ui.adminTab === 'look' && ui.view === 'admin') { Studio.editing = getMode(); Studio.render(); } },
    'toggle-menu': () => toggleMobileMenu(),
    'to-top': () => window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }),

    'open-post': (el, e) => { e.preventDefault(); if (el.dataset.closePost) closePost(); openPost(Number(el.dataset.id), 0, { focus: el.dataset.focus }); },
    'close-aotd': () => closeAotd(),
    'aotd-view': (el, e) => { e.preventDefault(); const id = Number(el.dataset.id); closeAotd(() => openPost(id)); },
    'close-post': () => closePost(),
    'post-prev': () => stepPost(-1),
    'post-next': () => stepPost(1),
    'post-img-prev': () => stepImage(-1),
    'post-img-next': () => stepImage(1),
    'zoom-post-image': () => {
        const post = postsCache.find(p => p.id === ui.post.id); if (!post) return;
        const list = mediaList(post).map(url => ({ url, type: getMediaType(url), postId: post.id }));
        openViewer(list, ui.post.img);
    },
    'share-post': el => sharePost(Number(el.dataset.id)),
    'cmp-set': el => { const box = byId('post-media'), c = $('.cmp', box); if (!c) return; if (c.dataset.mode === 'side') actions['cmp-side']($('[data-action="cmp-side"]', box)); cmpSet(c, Number(el.dataset.pos)); },
    'cmp-side': el => {
        const box = byId('post-media'), c = $('.cmp', box); if (!c || !el) return;
        const side = c.dataset.mode !== 'side';
        c.dataset.mode = side ? 'side' : 'slide';
        el.setAttribute('aria-pressed', String(side));
        fitCompare(box);
    },
    'react': el => reactTo(Number(el.dataset.id), el.dataset.type, el),
    'reveal': el => { ui.revealed.add(Number(el.dataset.id)); const t = el.closest('.tile'); if (t) { t.classList.remove('is-veiled'); el.remove(); } },
    'reply': el => openReplyForm(Number(el.dataset.cid), el.dataset.thread),
    'cancel-reply': el => { const f = el.closest('.reply-form'); if (f) f.remove(); },
    'delete-comment': el => deleteComment(threadKey(el.dataset.post), Number(el.dataset.cid)),

    'filter-tag': el => {
        const fromPost = !!el.dataset.closePost;
        if (fromPost) closePost();
        ui.feed.tag = el.dataset.tag || 'all'; ui.feed.limit = FEED_STEP;
        renderTagChips(); renderFeed();
        setTimeout(() => {
            if (ui.view !== 'home') { setHash('#/', false); route(); }
            scrollToFeed();
        }, fromPost ? 320 : 0);
    },
    'clear-filters': () => { ui.feed.tag = 'all'; ui.feed.q = ''; byId('feed-search').value = ''; renderTagChips(); renderFeed(); },
    'feed-more': () => { const keep = $$('#feed-grid .tile').length; ui.feed.limit += FEED_STEP; renderFeed(keep); },
    'featured-pick': el => featuredGo(Number(el.dataset.index)),
    'slide-pick': el => showSlide(el.closest('.ha-track'), Number(el.dataset.n)),

    'open-board': el => { ui.gallery.board = el.dataset.key; ui.gallery.limit = BOARD_STEP; renderGallery(); updateTitle(); window.scrollTo(0, 0); },
    'close-board': () => { ui.gallery.board = null; renderGallery(); updateTitle(); },
    'open-series': el => {
        const key = 'series:' + el.dataset.id, fromPost = Modals.isOpen(byId('post-overlay'));
        if (fromPost) closePost();
        setTimeout(() => {
            ui.gallery.board = key; ui.gallery.limit = BOARD_STEP;
            if (ui.view !== 'gallery') { setHash('#/gallery', false); route(); } else renderGallery();
            updateTitle(); window.scrollTo(0, 0);
        }, fromPost ? 320 : 0);
    },
    'board-more': () => { const from = ui.gallery.limit; ui.gallery.limit += BOARD_STEP; renderBoardGrid(galleryLists.board, from); },
    'open-viewer': el => {
        const list = galleryLists[el.dataset.list] || [];
        const i = Number(el.dataset.index);
        const item = list[i];
        if (item && currentConfig.blurNsfw && item.nsfw && !ui.revealed.has(item.postId)) {
            ui.revealed.add(item.postId); el.classList.remove('is-veiled'); const v = $('.veil', el); if (v) v.remove(); return;
        }
        openViewer(list, i);
    },
    'close-viewer': () => closeViewer(),
    'viewer-prev': () => stepViewer(-1),
    'viewer-next': () => stepViewer(1),
    'viewer-zoom': () => byId('viewer').classList.toggle('is-zoomed'),
    'viewer-open-post': () => { const m = ui.viewer.list[ui.viewer.i]; if (!m) return; closeViewer(); openPost(m.postId); },

    'open-comic': (el, e) => { e.preventDefault(); openComicGallery(Number(el.dataset.id)); },
    'close-comic': () => closeComicGallery(),
    'read-comic': el => openReader(Number(el.dataset.id), Number(el.dataset.page)),
    'close-reader': () => closeReader(),
    'reader-prev': () => readerStep(-1),
    'reader-next': () => readerStep(1),
    'reader-go': el => readerGo(Number(el.dataset.page)),
    'reader-mode': el => setReaderMode(el.dataset.mode),
    'reader-whole': () => panelWhole(),
    'reader-talk': el => toggleReaderSide(el.dataset.page),
    'reader-side-page': el => { ui.reader.sidePage = Number(el.dataset.page); byId('rd-side').dataset.key = ''; renderReaderSide(); },
    'reader-fit': el => { const r = byId('reader'); const on = !r.classList.contains('is-fit-width'); r.classList.toggle('is-fit-width', on); el.setAttribute('aria-pressed', String(on)); el.textContent = on ? 'Fit height' : 'Fit width'; },

    'modal-close': el => { const m = el.closest('.overlay'); if (m) Modals.close(m); },
    'confirm-yes': () => finishConfirm(true),
    'confirm-no': () => finishConfirm(false),
    'admin-tab': el => showAdminTab(el.dataset.tab),
    'recovery-restore': () => recoveryRestore(),
    'recovery-dismiss': () => recoveryDismiss(),
    'repair-run': () => runRepair(),
    'delete-post': el => deletePost(el.dataset.id),
    'setup-create': () => generateSystem(),
    'setup-restore': () => restoreFromBackup(),
    'setup-preset': el => { setupPreset = Number(el.dataset.index); $$('#su-presets .preset').forEach((b, i) => b.setAttribute('aria-pressed', String(i === setupPreset))); }
};

function scrollToFeed() {
    const f = byId('feed-tools'); if (!f) return;
    const y = f.parentElement.getBoundingClientRect().top + window.scrollY - 80;
    if (window.scrollY > y || window.scrollY < y - window.innerHeight) window.scrollTo({ top: y, behavior: reduceMotion() ? 'auto' : 'smooth' });
}

function bindEvents() {
    bindHoldButton();
    bindTooltips();
    bindGlare();
    window.matchMedia('(max-width: 900px)').addEventListener('change', e => { if (!e.matches) closeMobileMenu(); });
    document.addEventListener('click', e => {
        const el = e.target.closest('[data-action]');
        if (!el) {
            // Click on the dark area around a modal card closes it
            const top = Modals.top();
            if (top && e.target === top.el && top.el.classList.contains('modal')) top.onRequestClose();
            if (top && top.el.id === 'viewer' && (e.target.id === 'viewer-media' || e.target === top.el)) closeViewer();
            if (top && top.el.id === 'post-overlay' && (e.target.id === 'post-media' || e.target.id === 'post-stage')) closePost();
            const link = e.target.closest('[data-view-link]');
            if (link) closeMobileMenu();
            return;
        }
        const fn = actions[el.dataset.action];
        if (fn) fn(el, e);
    });

    document.addEventListener('submit', e => {
        const form = e.target;
        if (form.id === 'login-form') { e.preventDefault(); loginAdmin(); return; }
        const kind = form.dataset.form;
        if (!kind) return;
        e.preventDefault();
        if (kind === 'comment' || kind === 'reply') {
            const key = form.dataset.thread ? threadKey(form.dataset.thread) : ui.post.id;
            const name = $('input', form), text = $('textarea', form);
            if (!addComment(key, name ? name.value : '', text.value, kind === 'reply' ? Number(form.dataset.cid) : null)) return;
            if (kind === 'reply') form.remove(); else text.value = '';
        } else if (kind === 'edit-post') saveEditedPost(form);
        else if (kind === 'edit-comic') saveEditedComic(form);
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            if (byId('mobile-menu').classList.contains('is-open')) { closeMobileMenu(); byId('menu-btn').focus(); return; }
            if (Modals.requestCloseTop()) e.preventDefault();
            return;
        }
        if (e.key === 'Tab' && Modals.top()) { Modals.trapTab(e); return; }
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
        const top = Modals.top(); if (!top) return;
        const id = top.el.id;
        if (id === 'reader') {
            // In the long scroll, Space and Page Up/Down scroll the pages as usual
            const scrolling = byId('reader').classList.contains('is-scroll');
            if (e.key === 'ArrowRight' || (!scrolling && (e.key === 'PageDown' || e.key === ' '))) { e.preventDefault(); readerStep(1); }
            if (e.key === 'ArrowLeft' || (!scrolling && e.key === 'PageUp')) { e.preventDefault(); readerStep(-1); }
        } else if (id === 'viewer') {
            if (e.key === 'ArrowRight') { e.preventDefault(); stepViewer(1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); stepViewer(-1); }
        } else if (id === 'post-overlay') {
            if (e.key === 'ArrowRight') { e.preventDefault(); stepImage(1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); stepImage(-1); }
        }
    });

    // Feed search and sort
    const search = byId('feed-search');
    search.addEventListener('input', debounce(() => { ui.feed.q = search.value; ui.feed.limit = FEED_STEP; renderFeed(); }, 180));
    byId('feed-sort').addEventListener('change', e => { ui.feed.sort = e.target.value; ui.feed.limit = FEED_STEP; renderFeed(); });

    // One clock for every side slider on screen
    setInterval(stepSliders, 250);
    // ...and one for the comic countdowns
    setInterval(countdownTick, 1000);

    // Images fade in once loaded
    document.addEventListener('load', e => { if (e.target.tagName === 'IMG') { e.target.classList.remove('is-loading'); if (e.target.classList.contains('rl-art')) tintSlides(e.target); } }, true);
    // Once a slider's own font is here, its big words are measured again
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { $$('.rl').forEach(el => { el.fitAt = ''; }); $$('.rl.is-on').forEach(fitSlide); });
    document.addEventListener('error', e => {
        if (e.target.tagName !== 'IMG') return;
        const full = fullOf(e.target.getAttribute('src'));
        if (full) { e.target.src = full; return; }
        e.target.classList.remove('is-loading');
        if (e.target.closest('.tile-media, .fc-pan, .ha-slide, .rl, .ha-next, .hero-panel, .zg-pola-img, .zg-sticker, .zc-cover, .cm-art, .page-thumb, .m-thumb')) e.target.classList.add('is-broken');
    }, true);

    // Hover to play video previews
    document.addEventListener('mouseover', e => { const v = e.target.closest && e.target.closest('[data-hoverplay]'); if (v) v.play().catch(() => {}); });
    document.addEventListener('mouseout', e => { const v = e.target.closest && e.target.closest('[data-hoverplay]'); if (v) v.pause(); });

    onSwipe(byId('post-stage'), () => stepImage(1), () => stepImage(-1));
    wireCompare();
    onSwipe(byId('viewer'), () => stepViewer(1), () => stepViewer(-1));
    onSwipe(byId('rd-stage'), () => readerStep(1), () => readerStep(-1));
    // Panel by panel: the mouse wheel goes to the next or previous panel. One step per notch, or per flick on a
    // trackpad (its drift afterwards is ignored), and it never closes the comic at the very end.
    const wheel = { acc: 0, last: 0, until: 0 };
    byId('rd-stage').addEventListener('wheel', e => {
        const comic = getComic(ui.reader.id);
        if (!comic || readerMode(comic) !== 'panels' || e.ctrlKey) return;
        e.preventDefault();
        const now = performance.now(), unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
        const d = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * unit;
        if (now < wheel.until) { wheel.until = Math.max(wheel.until, now + 140); wheel.last = now; return; }
        if (now - wheel.last > 220) wheel.acc = 0;
        wheel.last = now; wheel.acc += d;
        if (Math.abs(wheel.acc) < 40) return;
        const dir = wheel.acc > 0 ? 1 : -1;
        wheel.acc = 0; wheel.until = now + 420;
        const p = ui.reader.page, last = comic.pages.length - 1;
        if (dir > 0 && p === last && ui.reader.panel >= readerSteps(comic, p).length - 1) return;
        readerStep(dir);
    }, { passive: false });
    const rdStage = byId('rd-stage');
    let rdTick = false;
    rdStage.addEventListener('scroll', () => { if (!rdTick) { rdTick = true; requestAnimationFrame(() => { rdTick = false; onReaderScroll(); }); } }, { passive: true });
    ['wheel', 'touchstart', 'keydown'].forEach(t => rdStage.addEventListener(t, () => { ui.reader.settle = null; }, { passive: true }));
    byId('rd-pan-img').addEventListener('load', panelsLoaded);
    if (window.ResizeObserver) new ResizeObserver(() => showPanel(false)).observe(byId('rd-pan'));
    byId('rd-scroll').addEventListener('load', () => {
        const s = ui.reader.settle; if (!s || Date.now() - s.t > 4000) return;
        const im = $('#rd-scroll img[data-i="' + s.i + '"]'); if (im) rdStage.scrollTop = im.offsetTop;
    }, true);

    window.addEventListener('hashchange', route);
    window.addEventListener('message', handleBridgeMessage);
    window.addEventListener('scroll', () => { if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(updateScrollState); } }, { passive: true });
    window.addEventListener('resize', debounce(() => { updateNavPill(); updateScrollState(); fitHome(); fitTitles(); if (ui.reader.id != null && Modals.isOpen(byId('reader'))) renderReader(true); if (!window.ResizeObserver) fitCompare(byId('post-media')); }, 100));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { updateNavPill(); fitTitles(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && pendingOps.length) scheduleInteractionsSync(); });
}

/* ═════════════════════════════════════════════
   START
   ═════════════════════════════════════════════ */

async function init() {
    if (window.marked && window.marked.setOptions) window.marked.setOptions({ breaks: true, gfm: true });
    bindEvents();
    gateInit();
    applyTheme();
    gateProgress(8);

    let loaded = 0;
    const step = (f, ok) => { gateFile(f, ok); loaded++; gateProgress(10 + loaded * 20); };
    const load = f => loadScript(f).then(async ok => { if (!ok) await noteLoadFailure(f); step(f, ok); });
    await Promise.all([load('interactions.js'), load('system.js').then(() => {
        // Only a site that hasn't saved since posts and comics moved into system.js still needs their old files
        const sys = decodeGlobal('AZUMINT_SYSTEM') || {};
        return Promise.all(['posts', 'comics'].map(k => Array.isArray(sys[k]) ? step(k + '.js', true) : load(k + '.js')));
    })]);

    const hasSystem = parseSystemData();
    applyVisualConfig();
    renderHome();
    dataReady = true;
    route();
    if (!hasSystem && loadFailed.has('system.js')) { gateDataReady(); showToast('This site didn\'t finish loading. Check your connection and refresh the page.', 'error'); }
    else if (!hasSystem) { gateSkip(); showSetup(); }
    else gateDataReady();
    if (hasSystem && !Gate.active) maybeShowAotd();
    if (pendingOps.length) setTimeout(() => scheduleInteractionsSync(), 2500);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();