/* Hullámhossz – Windows felület */
"use strict";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const enc = encodeURIComponent;

const ICON = {
  play: '<svg class="fill" viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pause: '<svg class="fill" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  prev: '<svg class="fill" viewBox="0 0 24 24"><path d="M11 6v12L3 12zM20 6v12l-8-6z"/></svg>',
  next: '<svg class="fill" viewBox="0 0 24 24"><path d="M13 6v12l8-6zM4 6v12l8-6z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  heartFill: '<svg class="fill" viewBox="0 0 24 24" style="color:#fb7185"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  music: '<svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  yt: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  ext: '<svg viewBox="0 0 24 24"><path d="M7 17L17 7M8 7h9v9"/></svg>',
  star: '<svg class="fill" viewBox="0 0 24 24" style="color:#fbbf24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  vol: '<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>',
  tv: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M8 3l4 3 4-3"/></svg>',
  gridIcon: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
  listIcon: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="4" rx="1.5"/><rect x="4" y="11" width="16" height="4" rx="1.5"/><rect x="4" y="17" width="16" height="3" rx="1.5"/></svg>',
  grip: '<svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/></svg>',
};

const PALETTES = [
  ["#f472b6", "#6366f1", "#fde68a", "#2e1065"], ["#22d3ee", "#0f766e", "#a7f3d0", "#042f2e"],
  ["#60a5fa", "#1e3a8a", "#c4b5fd", "#0b1033"], ["#f0abfc", "#7e22ce", "#fbcfe8", "#2a0a3d"],
  ["#fda4af", "#9f1239", "#fed7aa", "#3b0712"], ["#93c5fd", "#1e3a8a", "#e0e7ff", "#0b1033"],
  ["#c4b5fd", "#312e81", "#fbcfe8", "#1e1b4b"], ["#6ee7b7", "#065f46", "#d1fae5", "#022c22"],
  ["#fcd34d", "#92400e", "#fef3c7", "#451a03"], ["#a3a3a3", "#27272a", "#f5f5f4", "#09090b"],
];
function artBg(seed) {
  let sum = 0;
  for (const ch of String(seed || "")) sum += ch.codePointAt(0);
  const p = PALETTES[sum % PALETTES.length];
  return `background:radial-gradient(circle at 25% 30%, ${p[0]} 0%, transparent 55%),radial-gradient(circle at 75% 72%, ${p[1]} 0%, transparent 60%),radial-gradient(circle at 70% 20%, ${p[2]} 0%, transparent 45%),${p[3]}`;
}
function artHTML(ch, extra = "") {
  const img = ch && ch.logoURL ? `<img src="${esc(ch.logoURL)}" alt="" loading="lazy" onerror="this.remove()">` : "";
  return `<div class="art" style="${artBg(ch ? ch.name : "")}">${img}${extra}</div>`;
}

// ---------------------------------------------------------------------------
// Állapot
// ---------------------------------------------------------------------------
let api = null;
const S = {
  view: "radios",
  networks: [],
  settings: { theme: "aurora", enabled: ["di", "radiotunes", "zenradio", "classicalradio"], volume: 0.8, layout: "grid" },
  hasKey: false,
  channels: [],
  catalog: [],
  tracks: [],
  nowPlaying: {},
  current: null,
  list: [],
  track: { artist: "", title: "" },
  lookup: null,
  history: [],
  playing: false,
  buffering: false,
  error: "",
  token: 0,
  browseNet: "",
  browseSearch: "",
  m3: null,
  m3Filter: "Mind",
  m3Search: "",
  msg: "",
  busy: false,
  sync: { dir: "", onedrive: "", icloud: "" },
};
const audio = new Audio();
audio.preload = "none";

const keyOf = (c) => (c.network ? `${c.network}:${c.aaID}` : c.id);
const radios = () => S.channels.filter((c) => c.kind === "audio");
const videos = () => S.channels.filter((c) => c.kind === "video");
const trackText = () => [S.track.artist, S.track.title].filter(Boolean).join(" – ");
const hasTrack = () => !!(S.track.artist || S.track.title);
const netName = (id) => (S.networks.find((n) => n.id === id) || {}).name || id;
const isAdded = (c) => S.channels.some((x) => keyOf(x) === keyOf(c));
const uid = () => "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function save() { api.save_channels(S.channels); }
function saveTracks() { api.save_tracks(S.tracks); }
function toast(text) {
  const t = $("#toast");
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (t.hidden = true), 2400);
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); }
  catch (e) { await api.copy(text); }
  toast("Másolva: " + text);
}
function appleMusicLink() {
  return (S.lookup && S.lookup.appleMusic) || "https://music.apple.com/hu/search?term=" + enc(trackText());
}
function youtubeLink(text) { return "https://www.youtube.com/results?search_query=" + enc(text || trackText()); }
function nowFor(c) {
  if (S.current && keyOf(S.current) === keyOf(c) && hasTrack()) return trackText();
  const np = S.nowPlaying[keyOf(c)];
  if (np && (np.artist || np.title)) return [np.artist, np.title].filter(Boolean).join(" – ");
  return c.info || c.group || (c.kind === "video" ? "Videó" : "Rádió");
}
// Időszámláló: hol tart a szám, mennyi van hátra.
function fmt(sec) {
  sec = Math.max(0, Math.floor(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}
function progressOf(info) {
  if (!info || !info.startMs) return null;
  const elapsed = (Date.now() - info.startMs) / 1000;
  if (!info.duration) return { elapsed, duration: 0, ratio: 0 };
  const e = Math.min(Math.max(elapsed, 0), info.duration);
  return { elapsed: e, duration: info.duration, ratio: e / info.duration };
}
function progressText(p, long) {
  if (!p) return "";
  if (!p.duration) return `${fmt(p.elapsed)} óta szól`;
  const rest = fmt(p.duration - p.elapsed);
  return long ? `${fmt(p.elapsed)} / ${fmt(p.duration)} · még ${rest}` : `${fmt(p.elapsed)} / ${fmt(p.duration)}`;
}
function normalizeNow(map) {
  for (const k in map || {}) {
    const np = map[k];
    np.startMs = np.start ? Date.parse(np.start) || 0 : 0;
  }
  return map || {};
}
function tick() {
  const cur = S.current && S.current.kind === "audio" ? progressOf(S.track) : null;
  document.querySelectorAll("[data-prog=current]").forEach((el) => {
    const bar = el.querySelector("i");
    if (bar) bar.style.width = cur && cur.duration ? (cur.ratio * 100).toFixed(1) + "%" : "0%";
    el.hidden = !cur;
  });
  document.querySelectorAll("[data-ptext=current]").forEach((el) => {
    el.textContent = progressText(cur, el.dataset.long === "1");
  });
  document.querySelectorAll("[data-np]").forEach((el) => {
    const p = progressOf(S.nowPlaying[el.dataset.np]);
    const bar = el.querySelector("i");
    if (bar) bar.style.width = p && p.duration ? (p.ratio * 100).toFixed(1) + "%" : "0%";
    const holder = el.closest("[data-drag]");
    const txt = holder ? holder.querySelector("[data-nptext]") : null;
    if (txt) txt.textContent = p && p.duration ? "még " + fmt(p.duration - p.elapsed) : "";
  });
}
function greeting() {
  const h = new Date().getHours();
  return h >= 5 && h < 10 ? "Jó reggelt" : h < 18 && h >= 10 ? "Szép napot" : h >= 18 && h < 23 ? "Jó estét" : "Jó éjszakát";
}

// ---------------------------------------------------------------------------
// Lejátszás
// ---------------------------------------------------------------------------
async function play(ch, list) {
  S.list = (list || (ch.kind === "video" ? videos() : radios())).filter((c) => c.kind === ch.kind);
  S.current = ch;
  S.track = { artist: "", title: "" };
  S.lookup = null;
  S.error = "";
  S.buffering = true;
  const token = ++S.token;
  renderAll();

  const res = await api.stream_url(ch);
  if (token !== S.token) return;
  if (!res || res.error || !res.url) {
    S.error = (res && res.error) || "Nincs lejátszható link.";
    S.buffering = false;
    renderAll();
    return;
  }
  if (ch.kind === "video") {
    audio.pause();
    openVideo(res.url, ch);
    S.buffering = false;
  } else {
    closeVideo();
    audio.src = res.url;
    audio.volume = S.settings.volume;
    try { await audio.play(); }
    catch (e) { S.error = "Nem sikerült elindítani: " + e.message; S.buffering = false; }
  }
  updateMediaSession();
  renderAll();
  setTimeout(pollTrack, 1500);
}
function stop() {
  S.token++;
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
  closeVideo();
  api.stop_watch();
  S.current = null;
  S.track = { artist: "", title: "" };
  S.lookup = null;
  S.playing = false;
  S.buffering = false;
  S.error = "";
  $("#nowpanel").hidden = true;
  renderAll();
}
function togglePlay() {
  if (!S.current) return;
  if (S.current.kind === "video") { const v = $("#video"); v.paused ? v.play() : v.pause(); return; }
  if (audio.paused) play(S.current, S.list); // élő adás: újracsatlakozás
  else audio.pause();
}
function neighbor(offset) {
  const list = S.list;
  if (!S.current || list.length < 2) return null;
  const i = list.findIndex((c) => keyOf(c) === keyOf(S.current));
  if (i < 0) return null;
  return list[(i + offset + list.length) % list.length];
}
function step(offset) { const n = neighbor(offset); if (n) play(n, S.list); }

audio.addEventListener("playing", () => { S.playing = true; S.buffering = false; renderPlayer(); renderNow(); renderCardsState(); });
audio.addEventListener("pause", () => { S.playing = false; renderPlayer(); renderNow(); renderCardsState(); });
audio.addEventListener("waiting", () => { S.buffering = true; renderPlayer(); });
audio.addEventListener("error", () => {
  if (!audio.getAttribute("src")) return;
  S.error = "A stream nem indult el. Lehet, hogy máshol is szól a fiókod, vagy a link nem jó.";
  S.buffering = false;
  renderPlayer();
});

let hls = null;
let dragKey = null;
function openVideo(url, ch) {
  const v = $("#video");
  $("#vp-title").textContent = ch.name;
  $("#vp-error").textContent = "";
  $("#videopanel").hidden = false;
  if (hls) { hls.destroy(); hls = null; }
  if (/\.m3u8(\?|$)/i.test(url) && window.Hls && Hls.isSupported()) {
    hls = new Hls();
    hls.loadSource(url);
    hls.attachMedia(v);
    hls.on(Hls.Events.ERROR, (_, d) => { if (d.fatal) $("#vp-error").textContent = "A videó nem játszható le (" + d.details + ")."; });
  } else {
    v.src = url;
  }
  v.play().catch(() => {});
}
function closeVideo() {
  const v = $("#video");
  if (hls) { hls.destroy(); hls = null; }
  v.pause();
  v.removeAttribute("src");
  v.load();
  $("#videopanel").hidden = true;
}

async function pollTrack() {
  const ch = S.current;
  if (!ch || ch.kind !== "audio") return;
  let artist = "", title = "", startMs = 0, duration = 0;
  if (ch.network) {
    const map = normalizeNow(await api.now_playing([ch.network]));
    Object.assign(S.nowPlaying, map);
    const np = map[keyOf(ch)];
    if (np) { artist = np.artist || ""; title = np.title || ""; startMs = np.startMs; duration = np.duration || 0; }
  } else {
    const raw = (await api.icy_title()) || "";
    const parts = raw.split(" - ");
    if (parts.length >= 2) { artist = parts[0]; title = parts.slice(1).join(" - "); }
    else title = raw;
  }
  if (S.current !== ch) return;
  if ((artist || title) && (artist !== S.track.artist || title !== S.track.title)) {
    setTrack(artist, title, startMs || Date.now(), duration);
  } else if (startMs && S.track.startMs !== startMs) {
    S.track.startMs = startMs;
    S.track.duration = duration;
  }
}
async function setTrack(artist, title, startMs, duration) {
  S.track = { artist, title, startMs: startMs || Date.now(), duration: duration || 0 };
  S.lookup = null;
  S.history.unshift({ artist, title, channel: S.current ? S.current.name : "", time: new Date().toLocaleTimeString("hu-HU", { hour: "2-digit", minute: "2-digit" }) });
  S.history = S.history.slice(0, 30);
  updateMediaSession();
  renderPlayer(); renderNow(); renderCardsState(); updateBg();
  const found = await api.lookup_track(artist, title);
  if (S.track.artist !== artist || S.track.title !== title) return;
  S.lookup = found;
  updateMediaSession();
  renderPlayer(); renderNow(); updateBg();
}
function updateMediaSession() {
  if (!("mediaSession" in navigator) || !S.current) return;
  const art = S.lookup && S.lookup.artwork ? [{ src: S.lookup.artwork, sizes: "600x600", type: "image/jpeg" }]
    : S.current.logoURL ? [{ src: S.current.logoURL, sizes: "300x300", type: "image/png" }] : [];
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: S.track.title || S.current.name,
      artist: S.track.artist || S.current.name,
      album: S.current.name,
      artwork: art,
    });
  } catch (e) { /* nem baj */ }
}
if ("mediaSession" in navigator) {
  const set = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch (e) {} };
  set("play", () => togglePlay());
  set("pause", () => audio.pause());
  set("nexttrack", () => step(1));
  set("previoustrack", () => step(-1));
}
function toggleFavTrack() {
  if (!hasTrack()) return;
  const i = S.tracks.findIndex((t) => t.artist === S.track.artist && t.title === S.track.title);
  if (i >= 0) { S.tracks.splice(i, 1); toast("Törölve a kedvenc számokból"); }
  else {
    S.tracks.unshift({ artist: S.track.artist, title: S.track.title, channel: S.current ? S.current.name : "", date: new Date().toISOString().slice(0, 10) });
    toast("Mentve a kedvenc számok közé");
  }
  saveTracks();
  renderPlayer(); renderNow();
  if (S.view === "tracks") renderView();
}
const isFav = () => S.tracks.some((t) => t.artist === S.track.artist && t.title === S.track.title);

// ---------------------------------------------------------------------------
// Megjelenítés: lejátszó sáv
// ---------------------------------------------------------------------------
function coverHTML(cls) {
  const ch = S.current;
  const art = S.lookup && S.lookup.artwork;
  return `<div class="${cls}" style="${artBg(ch ? ch.name : "")}">${ch && ch.logoURL ? `<img src="${esc(ch.logoURL)}" alt="" onerror="this.remove()">` : ""}${art ? `<img src="${esc(art)}" alt="">` : ""}</div>`;
}
function renderPlayer() {
  const p = $("#player");
  const ch = S.current;
  if (!ch) { p.hidden = true; return; }
  p.hidden = false;
  const title = S.track.title || ch.name;
  const sub = S.error ? `<span class="err">${esc(S.error)}</span>` : `<span>${esc(S.track.artist ? `${S.track.artist} · ${ch.name}` : (ch.group || ch.name))}</span>`;
  p.innerHTML = `
    <div class="p-left">
      <div data-act="opennow" title="Nagy lejátszó">${coverHTML("p-cover")}</div>
      <div class="p-text"><b class="selectable track-text">${esc(title)}</b>${sub}</div>
    </div>
    <div class="p-mid">
      <div class="p-ctrl">
        <button class="icon-btn" data-act="prev" aria-label="Előző csatorna">${ICON.prev}</button>
        <button class="playbtn" data-act="toggle" aria-label="${S.playing ? "Szünet" : "Lejátszás"}">${S.buffering && !S.playing ? '<div class="spin"></div>' : S.playing ? ICON.pause : ICON.play}</button>
        <button class="icon-btn" data-act="next" aria-label="Következő csatorna">${ICON.next}</button>
      </div>
      <div class="p-time"><div class="prog" data-prog="current"><i></i></div><span data-ptext="current" data-long="1"></span></div>
    </div>
    <div class="p-right">
      ${hasTrack() ? `<button class="amsmall" data-act="am">${ICON.music}Apple Music</button>
      <button class="icon-btn" data-act="fav" aria-label="Kedvenc számokhoz">${isFav() ? ICON.heartFill : ICON.heart}</button>
      <button class="icon-btn" data-act="copy" aria-label="Másolás">${ICON.copy}</button>` : ""}
      ${ICON.vol}<input type="range" min="0" max="1" step="0.01" value="${S.settings.volume}" id="vol" aria-label="Hangerő">
      <button class="icon-btn" data-act="stop" aria-label="Leállítás">${ICON.x}</button>
    </div>`;
}

// ---------------------------------------------------------------------------
// Nagy lejátszó ("Most szól")
// ---------------------------------------------------------------------------
function renderNow() {
  const panel = $("#nowpanel");
  if (panel.hidden || !S.current) return;
  const ch = S.current;
  const prev = neighbor(-1), next = neighbor(1);
  const pos = S.list.findIndex((c) => keyOf(c) === keyOf(ch));
  const others = radios().filter((c) => keyOf(c) !== keyOf(ch));
  const lk = S.lookup;
  panel.innerHTML = `
    <div class="np-top">
      <button class="icon-btn glass" data-act="closenow" aria-label="Bezárás">${ICON.down}</button>
      <div style="text-align:center"><b>${esc(ch.name)}</b><div class="hint" style="margin:2px 0 0">● ÉLŐ · ${esc(ch.group || "")}${pos >= 0 ? ` · ${pos + 1} / ${S.list.length}` : ""}</div></div>
      <span style="width:40px"></span>
    </div>
    <div class="np">
      <div class="carousel">
        ${prev ? `<div class="side-art l" data-act="prev" title="${esc(prev.name)}" style="${artBg(prev.name)}">${prev.logoURL ? `<img src="${esc(prev.logoURL)}" alt="">` : ""}</div>` : ""}
        ${coverHTML("big")}
        ${next ? `<div class="side-art r" data-act="next" title="${esc(next.name)}" style="${artBg(next.name)}">${next.logoURL ? `<img src="${esc(next.logoURL)}" alt="">` : ""}</div>` : ""}
      </div>
      <div>
        <div class="np-title selectable track-text">${esc(S.track.title || ch.name)}</div>
        ${S.track.artist ? `<div class="np-artist selectable track-text">${esc(S.track.artist)}</div>` : ""}
        ${lk && lk.album ? `<div class="np-meta">${esc(lk.album)}${lk.year ? " · " + esc(lk.year) : ""}</div>` : ""}
        <div class="np-time"><div class="prog big" data-prog="current"><i></i></div><span data-ptext="current" data-long="1"></span></div>
        ${S.error ? `<p class="err">${esc(S.error)}</p>` : ""}
        ${hasTrack() ? `
          <button class="ambig" data-act="am"><span class="ic">${ICON.music}</span>
            <span style="flex:1"><b>${lk && lk.appleMusic ? "Megnyitás Apple Musicban" : "Keresés Apple Musicban"}</b>
            <span>${lk && lk.appleMusic ? "Megtalálva" : "Előadó és cím beírva"}</span></span>${ICON.ext}</button>
          <div class="np-actions">
            <button class="pill glass" data-act="copy">${ICON.copy}Másolás</button>
            <button class="pill glass" data-act="yt">${ICON.yt}YouTube</button>
            <button class="pill glass" data-act="fav">${isFav() ? ICON.heartFill : ICON.heart}${isFav() ? "Kedvenc" : "Kedvencekhez"}</button>
          </div>
          <div class="hint">Az előadót és a címet egérrel kijelölheted, jobb klikkre menü jön elő.</div>` : `<p class="hint">${S.buffering ? "Csatlakozás…" : "A számcím hamarosan megjelenik."}</p>`}
        <div class="np-controls">
          <button class="icon-btn" data-act="prev" aria-label="Előző csatorna">${ICON.prev}</button>
          <button class="playbtn" data-act="toggle" aria-label="Lejátszás / szünet">${S.playing ? ICON.pause : ICON.play}</button>
          <button class="icon-btn" data-act="next" aria-label="Következő csatorna">${ICON.next}</button>
        </div>
      </div>
    </div>
    ${others.length ? `<div class="np-section"><h2 style="margin-bottom:12px">Mi szól máshol?</h2><div class="hscroll">
      ${others.map((c) => `<div class="mini" data-act="play" data-key="${esc(keyOf(c))}">${artHTML(c)}<div class="cname">${esc(c.name)}</div><div class="cnow">${esc(nowFor(c))}</div></div>`).join("")}
    </div></div>` : ""}
    ${S.history.length ? `<div class="np-section"><h2 style="margin-bottom:12px">Korábban szólt</h2><div class="list glass">
      ${S.history.map((t, i) => `<div class="li"><div class="t"><b class="selectable">${esc(t.title || t.artist)}</b><span>${esc(t.artist)} · ${esc(t.channel)} · ${esc(t.time)}</span></div>
        <button class="round" data-act="histam" data-i="${i}" aria-label="Keresés Apple Musicban">${ICON.music}</button>
        <button class="round" data-act="histcopy" data-i="${i}" aria-label="Másolás">${ICON.copy}</button></div>`).join("")}
    </div></div>` : ""}`;
}

// ---------------------------------------------------------------------------
// Nézetek
// ---------------------------------------------------------------------------
function viewRadios() {
  const list = radios();
  const layout = S.settings.layout === "list" ? "list" : "grid";
  let html = `<div class="vhead"><div><div class="sub">${greeting()} · ${list.length} csatorna</div><h1>Rádióim</h1></div>
    <div class="row">
      <div class="seg glass" role="group" aria-label="Nézet">
        <button class="${layout === "grid" ? "on" : ""}" data-act="layout" data-layout="grid" aria-label="Kártyák">${ICON.gridIcon}</button>
        <button class="${layout === "list" ? "on" : ""}" data-act="layout" data-layout="list" aria-label="Sávok">${ICON.listIcon}</button>
      </div>
      <button class="pill glass" data-act="goto" data-view="browse">${ICON.search}Mind a 200+</button></div></div>`;
  if (!list.length) {
    html += `<div class="empty glass"><h2>Válogasd össze a rádióidat</h2>
      <p>${S.hasKey ? "Böngészd a DI.FM-hálózat csatornáit, vagy töltsd be a fiókodban csillaggal jelölt kedvenceket." : "Add meg a DI.FM kulcsodat a Beállításokban, és mind a 200+ csatorna elérhető lesz. Saját linkeket is importálhatsz."}</p>
      <div class="row">${S.hasKey ? `<button class="pill primary" data-act="goto" data-view="browse">${ICON.search}Böngészés</button><button class="pill glass" data-act="favimport">${ICON.star}Kedvenceim a fiókból</button>`
        : `<button class="pill primary" data-act="goto" data-view="settings">Kulcs megadása</button>`}
      <button class="pill glass" data-act="importfile">Importálás fájlból</button></div></div>`;
    return html;
  }
  const eq = (cur) => (cur ? `<div class="eq ${S.playing ? "on" : ""}"><i></i><i></i><i></i></div>` : "");
  if (layout === "grid") {
    html += `<div class="grid" id="dragzone">${list.map((c) => {
      const k = esc(keyOf(c));
      const cur = S.current && keyOf(S.current) === keyOf(c);
      return `<div class="card glass ${cur ? "current" : ""}" draggable="true" data-drag data-act="play" data-key="${k}">
        ${artHTML(c, eq(cur))}
        <button class="x" data-act="remove" data-key="${k}" aria-label="Eltávolítás a Rádióim közül">${ICON.x}</button>
        <div class="cname">${esc(c.name)}</div><div class="cnow">${esc(nowFor(c))}</div>
        <div class="prog thin" ${cur ? 'data-prog="current"' : c.network ? `data-np="${k}"` : ""}><i></i></div></div>`;
    }).join("")}
      <button class="addcard" data-act="goto" data-view="browse">${ICON.plus}Csatorna hozzáadása</button></div>`;
  } else {
    html += `<div class="bars" id="dragzone">${list.map((c) => {
      const k = esc(keyOf(c));
      const cur = S.current && keyOf(S.current) === keyOf(c);
      return `<div class="bar glass ${cur ? "current" : ""}" draggable="true" data-drag data-act="play" data-key="${k}">
        <span class="grip" aria-hidden="true">${ICON.grip}</span>
        <div class="thumb" style="${artBg(c.name)}">${c.logoURL ? `<img src="${esc(c.logoURL)}" alt="" onerror="this.remove()">` : ""}${eq(cur)}</div>
        <div class="t"><b>${esc(c.name)}</b><span>${esc(nowFor(c))}</span>
          <div class="prog thin" ${cur ? 'data-prog="current"' : c.network ? `data-np="${k}"` : ""}><i></i></div></div>
        <span class="bar-time" ${cur ? 'data-ptext="current"' : "data-nptext"}></span>
        <button class="round" data-act="remove" data-key="${k}" aria-label="Eltávolítás a Rádióim közül">${ICON.x}</button></div>`;
    }).join("")}</div>
      <button class="addcard" style="margin-top:12px;min-height:56px;width:100%" data-act="goto" data-view="browse">${ICON.plus}Csatorna hozzáadása</button>`;
  }
  html += `<p class="hint" style="margin-top:14px">Tipp: a csatornákat egérrel megfogva, húzással rendezheted sorba.</p>`;
  return html;
}

function browseList() {
  const q = S.browseSearch.trim().toLowerCase();
  let list = q ? S.catalog.filter((c) => S.settings.enabled.includes(c.network)) : S.catalog.filter((c) => c.network === S.browseNet);
  if (q) list = list.filter((c) => c.name.toLowerCase().includes(q) || (c.info || "").toLowerCase().includes(q));
  return list;
}
function browseRows() {
  const list = browseList();
  if (!list.length) return `<div class="li"><div class="t"><span>${S.busy ? "Betöltés…" : S.catalog.length ? "Nincs találat." : "Még nincsenek betöltve a csatornák. Kattints a „Csatornák betöltése” gombra."}</span></div></div>`;
  return list.map((c) => {
    const added = isAdded(c);
    const playing = S.current && keyOf(S.current) === keyOf(c);
    return `<div class="li"><div class="thumb" style="${artBg(c.name)}">${c.logoURL ? `<img src="${esc(c.logoURL)}" alt="" loading="lazy" onerror="this.remove()">` : ""}</div>
      <div class="t"><b>${esc(c.name)}${S.browseSearch ? ` <span style="display:inline;color:var(--muted);font-weight:400">· ${esc(netName(c.network))}</span>` : ""}</b><span>${esc(nowFor(c))}</span></div>
      <button class="round" data-act="preview" data-key="${esc(keyOf(c))}" aria-label="Belehallgatás">${playing && S.playing ? ICON.pause : ICON.play}</button>
      <button class="round ${added ? "on" : ""}" data-act="toggleadd" data-key="${esc(keyOf(c))}" aria-label="${added ? "Eltávolítás a Rádióim közül" : "Hozzáadás a Rádióimhoz"}">${added ? ICON.check : ICON.plus}</button></div>`;
  }).join("");
}
function viewBrowse() {
  if (!S.hasKey) {
    return `<div class="vhead"><h1>Összes csatorna</h1></div><div class="empty glass"><h2>Előbb add meg a DI.FM kulcsodat</h2>
      <p>A kulcsot (Listen Key) a di.fm oldalon, a Settings menüben találod. Másold be a Beállításokban.</p>
      <button class="pill primary" data-act="goto" data-view="settings">Beállítások</button></div>`;
  }
  const nets = S.networks.filter((n) => S.settings.enabled.includes(n.id));
  if (!S.browseNet || !nets.some((n) => n.id === S.browseNet)) S.browseNet = nets.length ? nets[0].id : "di";
  return `<div class="vhead"><div><div class="sub">${S.catalog.length} csatorna a bekapcsolt szolgáltatóktól</div><h1>Összes csatorna</h1></div>
      <div class="row"><button class="pill glass" data-act="favimport">${ICON.star}Kedvenceim a fiókból</button>
      <button class="pill glass" data-act="refresh">${S.busy ? '<div class="spin"></div>' : ""}Csatornák betöltése</button></div></div>
    ${S.msg ? `<p class="msg">${esc(S.msg)}</p>` : ""}
    <label class="search glass">${ICON.search}<input id="bsearch" placeholder="Keresés: piano, techno, sleep…" value="${esc(S.browseSearch)}"></label>
    <div class="chips">${nets.map((n) => {
      const count = S.catalog.filter((c) => c.network === n.id).length;
      return `<button class="chip glass ${n.id === S.browseNet && !S.browseSearch ? "on" : ""}" data-act="net" data-net="${n.id}">${esc(n.name)}${count ? " " + count : ""}</button>`;
    }).join("")}</div>
    <p class="hint">A ＋ gombbal a csatorna a Rádióim közé kerül. A ▶ csak belehallgat.</p>
    <div class="list glass" id="blist">${browseRows()}</div>`;
}

function viewVideo() {
  const list = videos();
  return `<div class="vhead"><div><div class="sub">${list.length} csatorna</div><h1>Videó</h1></div>
    <div class="row"><button class="pill glass" data-act="importfile">Importálás fájlból</button>
    <button class="pill glass" data-act="importtext">Beillesztés szövegből</button>
    <button class="pill glass" data-act="addmanual">${ICON.plus}Kézzel</button></div></div>
    ${list.length ? `<div class="list glass">${list.map((c) => `<div class="li" data-act="play" data-key="${esc(keyOf(c))}" style="cursor:pointer">
      <div class="thumb" style="${artBg(c.name)};width:72px;height:48px">${c.logoURL ? `<img src="${esc(c.logoURL)}" alt="" loading="lazy" onerror="this.remove()">` : ""}</div>
      <div class="t"><b>${esc(c.name)}</b><span>${esc(c.group || "Videó")}</span></div>
      <button class="round" data-act="copylink" data-key="${esc(keyOf(c))}" aria-label="Link másolása">${ICON.copy}</button>
      <button class="round" data-act="remove" data-key="${esc(keyOf(c))}" aria-label="Törlés">${ICON.trash}</button></div>`).join("")}</div>`
      : `<div class="empty glass"><h2>Még nincs videós csatornád</h2><p>Importálj egy m3u / m3u8 listát (IPTV), vagy adj meg linket kézzel. Ami .m3u8 vagy .mp4, az ide kerül; txt-ben a sor végére írt „| videó” is ide teszi.</p></div>`}`;
}

function viewM3() {
  const stripe = ["#c0c0c0", "#c0c000", "#00c0c0", "#00c000", "#c000c0", "#c00000", "#0000c0"].map((c) => `<i style="background:${c}"></i>`).join("");
  let rows = "";
  if (S.m3 === null) rows = `<div class="li"><div class="t"><span>Betöltés…</span></div></div>`;
  else if (S.m3 === false) rows = `<div class="li"><div class="t"><span>Nem sikerült betölteni a friss feltöltéseket.</span></div></div>`;
  else {
    const q = S.m3Search.trim().toLowerCase();
    const items = S.m3.filter((it) => (S.m3Filter === "Mind" || (S.m3Filter === "Műsor" ? it.type === "műsor" : it.type === "sorozat"))
      && (!q || (it.title + " " + it.desc).toLowerCase().includes(q)));
    rows = items.length ? items.map((it) => `<div class="li" data-act="m3open" data-url="${esc(it.url)}" data-title="${esc(it.title)}" style="cursor:pointer">
      <div class="thumb" style="${artBg(it.title)};width:84px;height:56px"><span style="position:absolute;left:4px;bottom:4px;font-size:10px;font-weight:800;background:rgba(0,0,0,.55);color:#fff;padding:1px 5px;border-radius:4px">${esc(it.type)}</span></div>
      <div class="t"><b>${esc(it.title)}</b><span>${esc(it.desc)}</span><span>${esc(it.first_seen)}</span></div></div>`).join("")
      : `<div class="li"><div class="t"><span>Nincs találat.</span></div></div>`;
  }
  return `<div class="vhead"><div><div class="sub">Nemzeti Archívum</div><h1>M3</h1></div></div>
    <div class="stripe">${stripe}</div>
    <div class="live glass" data-act="m3live"><div class="scr"><span class="badge">ÉLŐ</span>${ICON.play.replace('class="fill"', 'class="fill" style="width:52px;height:52px"')}</div>
      <div><h2>Élő adás és műsorújság</h2><p class="hint" style="margin:6px 0 0">Az M3 hivatalos lejátszója és napokra lapozható műsorújsága, külön ablakban.</p></div></div>
    <h2 style="margin-bottom:12px">Legújabb feltöltések</h2>
    <label class="search glass">${ICON.search}<input id="m3search" placeholder="Keresés a friss műsorok között" value="${esc(S.m3Search)}"></label>
    <div class="chips">${["Mind", "Műsor", "Sorozat"].map((f) => `<button class="chip glass ${S.m3Filter === f ? "on" : ""}" data-act="m3filter" data-f="${f}">${f}</button>`).join("")}</div>
    <div class="list glass" id="m3list">${rows}</div>`;
}

function viewTracks() {
  return `<div class="vhead"><div><div class="sub">${S.tracks.length} szám</div><h1>Kedvenc számok</h1></div></div>
    ${S.tracks.length ? `<div class="list glass">${S.tracks.map((t, i) => `<div class="li"><div class="t"><b class="selectable">${esc(t.title)}</b><span>${esc(t.artist)} · ${esc(t.channel)} · ${esc(t.date)}</span></div>
      <button class="amsmall" data-act="trackam" data-i="${i}">${ICON.music}Apple Music</button>
      <button class="round" data-act="trackyt" data-i="${i}" aria-label="YouTube">${ICON.yt}</button>
      <button class="round" data-act="trackcopy" data-i="${i}" aria-label="Másolás">${ICON.copy}</button>
      <button class="round" data-act="trackdel" data-i="${i}" aria-label="Törlés">${ICON.trash}</button></div>`).join("")}</div>`
      : `<div class="empty glass"><h2>Még nincs kedvenc számod</h2><p>Ha szól valami, ami tetszik, a lejátszó sávon a szívvel mentheted el.</p></div>`}`;
}

function viewSettings() {
  const themes = [
    ["aurora", "Aurora", "Sötét, színes fényekkel", "radial-gradient(circle at 20% 20%,#7c3aed,transparent 60%),radial-gradient(circle at 80% 80%,#0ea5b7,transparent 60%),#0b0a1a"],
    ["frost", "Jégüveg", "Világos, tejüveg", "radial-gradient(circle at 20% 20%,#a5b4fc,transparent 60%),radial-gradient(circle at 80% 80%,#f9a8d4,transparent 60%),#e9ecf5"],
    ["vinyl", "Bakelit", "A háttér a borítóból", "radial-gradient(circle at 20% 20%,#ea580c,transparent 60%),radial-gradient(circle at 80% 80%,#9f1239,transparent 60%),#1a0d06"],
  ];
  return `<div class="vhead"><h1>Beállítások</h1></div>
    <div class="panel glass"><h2>Kinézet</h2><div class="themes">${themes.map(([id, name, sub, bg]) =>
      `<button class="theme glass ${S.settings.theme === id ? "on" : ""}" data-act="theme" data-theme="${id}"><div class="sw" style="background:${bg}"></div><b>${name}</b><span>${sub}</span></button>`).join("")}</div></div>

    <div class="panel glass"><h2>DI.FM-hálózat</h2>
      <p class="hint" style="margin-top:0">A kulcsot (Listen Key) a di.fm oldalon, a Settings menüben találod. Csak ezen a gépen tárolódik (Windows Hitelesítőadat-kezelő).</p>
      <div class="row"><input class="field" id="keyin" type="password" placeholder="${S.hasKey ? "Kulcs elmentve – írd felül, ha változott" : "Listen Key"}" style="flex:1">
      <button class="pill primary" data-act="savekey">Mentés</button></div>
      ${S.hasKey ? `<p class="ok">✓ Kulcs elmentve</p>` : ""}
      <div style="margin-top:12px">${S.networks.map((n) => {
        const count = S.catalog.filter((c) => c.network === n.id).length;
        return `<label class="toggle"><span>${esc(n.name)} ${count ? `<span class="hint">· ${count} csatorna</span>` : ""}</span><input type="checkbox" data-act="netsw" data-net="${n.id}" ${S.settings.enabled.includes(n.id) ? "checked" : ""}></label>`;
      }).join("")}</div>
      <div class="row" style="margin-top:12px"><button class="pill glass" data-act="refresh" ${S.hasKey ? "" : "disabled"}>${S.busy ? '<div class="spin"></div>' : ""}Csatornák betöltése</button>
      <button class="pill glass" data-act="favimport" ${S.hasKey ? "" : "disabled"}>${ICON.star}Kedvenceim a fiókból</button></div>
      ${S.msg ? `<p class="msg">${esc(S.msg)}</p>` : ""}
      <p class="hint">Egyszerre csak egy eszközön szólhat a fiókod: ha máshol is elindítod, az egyik leáll.</p></div>

    <div class="panel glass"><h2>Szinkron több gép között</h2>
      <p class="hint" style="margin-top:0">Válassz egy felhőmappát (OneDrive vagy iCloud Drive), és a másik gépen ugyanazt. A Rádióim, a sorrend, a kedvenc számok és a téma közös lesz. A DI.FM-kulcsot minden gépen külön kell megadni.</p>
      ${S.sync.dir ? `<p class="ok">✓ Bekapcsolva: <span class="selectable" style="font-weight:400">${esc(S.sync.dir)}</span></p>
        <div class="row"><button class="pill glass" data-act="syncpick">Másik mappa</button><button class="pill glass" data-act="syncoff">Kikapcsolás</button></div>`
      : `<div class="row">
        ${S.sync.onedrive ? `<button class="pill primary" data-act="syncset" data-dir="${esc(S.sync.onedrive)}">OneDrive</button>` : ""}
        ${S.sync.icloud ? `<button class="pill ${S.sync.onedrive ? "glass" : "primary"}" data-act="syncset" data-dir="${esc(S.sync.icloud)}">iCloud Drive</button>` : ""}
        <button class="pill glass" data-act="syncpick">Mappa kiválasztása…</button></div>
        ${S.sync.onedrive || S.sync.icloud ? `<p class="hint">A gomb a felhőmappádban egy „Hullamhossz” nevű almappát használ.</p>` : ""}`}
    </div>

    <div class="panel glass"><h2>Saját linkek (rádió és videó)</h2>
      <p class="hint" style="margin-top:0">txt, m3u, m3u8 vagy pls fájlból, vagy szövegként bemásolva. A rádiók a Rádióim közé, a videók a Videó oldalra kerülnek.</p>
      <div class="row"><button class="pill glass" data-act="importfile">Importálás fájlból</button>
      <button class="pill glass" data-act="importtext">Beillesztés szövegből</button>
      <button class="pill glass" data-act="addmanual">${ICON.plus}Kézzel</button>
      <button class="pill glass" data-act="export">Mentés txt-be</button>
      <button class="pill glass" data-act="deleteall" style="color:#fb7185">${ICON.trash}Összes törlése</button></div></div>

    <p class="hint">Hullámhossz Windows v${esc(S.version || "0.1")} · saját használatra</p>`;
}

const VIEWS = { radios: viewRadios, browse: viewBrowse, video: viewVideo, m3: viewM3, tracks: viewTracks, settings: viewSettings };
function renderView() {
  if (dragKey && S.view === "radios") return; // húzás közben ne rajzoljuk újra
  $("#main").innerHTML = VIEWS[S.view]();
  tick();
  document.querySelectorAll("#nav button").forEach((b) => b.classList.toggle("on", b.dataset.view === S.view));
  document.body.classList.toggle("m3view", S.view === "m3");
}
function renderCardsState() {
  if (S.view === "radios") renderView();
  else if (S.view === "browse") { const l = $("#blist"); if (l) l.innerHTML = browseRows(); }
}
function renderAll() { renderView(); renderPlayer(); renderNow(); updateBg(); }
function updateBg() {
  const img = $("#bgimg");
  const art = S.lookup && S.lookup.artwork;
  if (art) { if (img.getAttribute("src") !== art) img.src = art; img.classList.add("on"); document.body.classList.add("hasart"); }
  else { img.classList.remove("on"); document.body.classList.remove("hasart"); }
}
function applyTheme() {
  document.body.classList.remove("theme-aurora", "theme-frost", "theme-vinyl");
  document.body.classList.add("theme-" + S.settings.theme);
}

// ---------------------------------------------------------------------------
// Műveletek
// ---------------------------------------------------------------------------
function findChannel(key) {
  return S.channels.find((c) => keyOf(c) === key) || S.catalog.find((c) => keyOf(c) === key);
}
async function refreshCatalog() {
  S.busy = true; S.msg = ""; renderView();
  const res = await api.refresh_catalog(S.settings.enabled);
  S.busy = false;
  if (res.catalog && res.catalog.length) S.catalog = res.catalog;
  S.msg = res.failed && res.failed.length ? "Nem sikerült betölteni: " + res.failed.join(", ") : `${S.catalog.length} csatorna betöltve.`;
  renderView();
  refreshNowPlaying();
}
async function importFavorites() {
  S.busy = true; S.msg = ""; renderView();
  if (!S.catalog.length) {
    const res = await api.refresh_catalog(S.settings.enabled);
    if (res.catalog) S.catalog = res.catalog;
  }
  const res = await api.import_favorites(S.settings.enabled, S.catalog);
  S.busy = false;
  if (res.error) { S.msg = res.error; renderView(); return; }
  let added = 0;
  for (const c of res.found || []) if (!isAdded(c)) { S.channels.push({ ...c, kind: "audio", group: netName(c.network) }); added++; }
  save();
  S.msg = (res.found || []).length ? `${res.found.length} kedvencet találtam a fiókban, ${added} új került a Rádióim közé.` : "Nem találtam kedvencet a fiókban.";
  toast(S.msg);
  renderView();
}
function addImported(list) {
  let added = 0, skipped = 0;
  for (const c of list || []) {
    if (S.channels.some((x) => !x.network && x.url.toLowerCase() === c.url.toLowerCase())) { skipped++; continue; }
    S.channels.push({ ...c, id: uid() });
    added++;
  }
  save();
  toast((list || []).length ? `${(list || []).length} csatorna: ${added} új, ${skipped} már megvolt.` : "Nem találtam linket.");
  renderView();
}
function applySync(st) {
  if (!st || st.error) { toast((st && st.error) || "Nem sikerült bekapcsolni a szinkront."); return; }
  S.channels = st.channels || [];
  S.tracks = st.tracks || [];
  S.settings = Object.assign(S.settings, st.settings || {});
  S.sync = st.sync || S.sync;
  applyTheme();
  const m = st.merged || {};
  toast(m.fromOther ? `Szinkron bekapcsolva. A mappában már volt ${m.fromOther} csatorna, összefésültem: most ${m.channels} van.` : "Szinkron bekapcsolva.");
  renderAll();
}
async function syncCheck() {
  if (!S.sync.dir || dragKey) return;
  const ch = await api.sync_check();
  if (!ch) return;
  if (ch.channels) {
    S.channels = ch.channels;
    if (S.current && S.current.kind === "audio") S.list = radios();
  }
  if (ch.tracks) S.tracks = ch.tracks;
  if (ch.settings) {
    const vol = S.settings.volume;
    S.settings = Object.assign(S.settings, ch.settings, { volume: vol });
    applyTheme();
  }
  toast("Frissítve a másik gépről");
  renderView();
}
async function refreshNowPlaying() {
  if (!S.hasKey) return;
  const map = normalizeNow(await api.now_playing(S.settings.enabled));
  Object.assign(S.nowPlaying, map);
  if (S.view === "radios") renderView();
  else if (S.view === "browse") { const l = $("#blist"); if (l) l.innerHTML = browseRows(); }
  renderNow();
}
async function loadM3() {
  if (S.m3 && S.m3.length) return;
  S.m3 = null;
  if (S.view === "m3") renderView();
  const items = await api.m3_feed();
  S.m3 = items || false;
  if (S.view === "m3") renderView();
}
function openModal(html) { const m = $("#modal"); m.innerHTML = `<div class="box glass">${html}</div>`; m.hidden = false; }
function closeModal() { $("#modal").hidden = true; }
function exportText() {
  const own = S.channels.filter((c) => !c.network);
  const groups = [...new Set(own.map((c) => c.group || ""))].sort((a, b) => (a === "" ? -1 : b === "" ? 1 : 0));
  let out = "# Hullámhossz csatornalista\n# Formátum: Név | link | (videó/rádió) | (logó link)\n";
  for (const g of groups) {
    out += "\n" + (g ? `[${g}]\n` : "");
    for (const c of own.filter((x) => (x.group || "") === g)) out += [c.name, c.url, c.kind === "video" ? "videó" : "rádió", c.logoURL].filter(Boolean).join(" | ") + "\n";
  }
  return out;
}

async function handleAction(el, e) {
  const act = el.dataset.act;
  const key = el.dataset.key;
  switch (act) {
    case "goto": S.view = el.dataset.view; S.msg = ""; renderView(); if (S.view === "m3") loadM3(); break;
    case "play": { const c = findChannel(key); if (c) play(c, c.kind === "video" ? videos() : radios()); break; }
    case "preview": {
      const c = findChannel(key);
      if (!c) break;
      if (S.current && keyOf(S.current) === key && S.playing) { audio.pause(); break; }
      play(c, browseList());
      break;
    }
    case "toggleadd": {
      const c = findChannel(key);
      if (!c) break;
      const i = S.channels.findIndex((x) => keyOf(x) === key);
      if (i >= 0) S.channels.splice(i, 1);
      else S.channels.push({ ...c, kind: "audio", group: netName(c.network) });
      save();
      const l = $("#blist"); if (l) l.innerHTML = browseRows();
      break;
    }
    case "remove": {
      e.stopPropagation();
      const i = S.channels.findIndex((x) => keyOf(x) === key);
      if (i >= 0) {
        if (S.current && keyOf(S.current) === key) stop();
        S.channels.splice(i, 1);
        save();
        renderView();
      }
      break;
    }
    case "copylink": { e.stopPropagation(); const c = findChannel(key); if (c) copyText(c.url); break; }
    case "net": S.browseNet = el.dataset.net; S.browseSearch = ""; renderView(); break;
    case "refresh": refreshCatalog(); break;
    case "favimport": importFavorites(); break;
    case "toggle": togglePlay(); break;
    case "prev": step(-1); break;
    case "next": step(1); break;
    case "stop": stop(); break;
    case "am": api.open_url(appleMusicLink()); break;
    case "yt": api.open_url(youtubeLink()); break;
    case "copy": copyText(trackText()); break;
    case "fav": toggleFavTrack(); break;
    case "opennow": $("#nowpanel").hidden = false; renderNow(); break;
    case "closenow": $("#nowpanel").hidden = true; break;
    case "histam": { const t = S.history[+el.dataset.i]; api.open_url("https://music.apple.com/hu/search?term=" + enc([t.artist, t.title].filter(Boolean).join(" "))); break; }
    case "histcopy": { const t = S.history[+el.dataset.i]; copyText([t.artist, t.title].filter(Boolean).join(" – ")); break; }
    case "trackam": { const t = S.tracks[+el.dataset.i]; api.open_url("https://music.apple.com/hu/search?term=" + enc(t.artist + " " + t.title)); break; }
    case "trackyt": { const t = S.tracks[+el.dataset.i]; api.open_url(youtubeLink(t.artist + " " + t.title)); break; }
    case "trackcopy": { const t = S.tracks[+el.dataset.i]; copyText([t.artist, t.title].filter(Boolean).join(" – ")); break; }
    case "trackdel": S.tracks.splice(+el.dataset.i, 1); saveTracks(); renderView(); break;
    case "theme": S.settings.theme = el.dataset.theme; applyTheme(); api.save_settings({ theme: S.settings.theme }); renderView(); break;
    case "savekey": {
      const v = $("#keyin").value.trim();
      if (!v) break;
      await api.save_key(v);
      S.hasKey = true;
      S.msg = "Kulcs elmentve. Most töltsd be a csatornákat.";
      renderView();
      break;
    }
    case "importfile": addImported(await api.import_file()); break;
    case "importtext":
      openModal(`<h2>Beillesztés szövegből</h2><p class="hint">Soronként egy csatorna: Név | link · csoport: [DI.FM] · videónál a sor végére: | videó</p>
        <textarea class="field" id="pastebox" placeholder="Vocal Trance | http://..."></textarea>
        <div class="row"><button class="pill glass" data-modal="close">Mégse</button><button class="pill primary" data-modal="paste">Importálás</button></div>`);
      break;
    case "addmanual":
      openModal(`<h2>Új csatorna</h2>
        <div style="display:grid;gap:10px;margin-top:12px"><input class="field" id="mname" placeholder="Név (ha üres, a linkből lesz)">
        <input class="field" id="murl" placeholder="Stream link (http://… vagy https://…)">
        <label class="row"><input type="radio" name="mkind" value="audio" checked> Rádió <input type="radio" name="mkind" value="video" style="margin-left:16px"> Videó</label></div>
        <div class="row"><button class="pill glass" data-modal="close">Mégse</button><button class="pill primary" data-modal="manual">Mentés</button></div>`);
      break;
    case "export": { const ok = await api.export_text(exportText()); if (ok) toast("Elmentve."); break; }
    case "deleteall":
      openModal(`<h2>Biztosan törlöd az összes csatornát?</h2><p class="hint">A Rádióim és a Videó lista is kiürül. A DI.FM-csatornákat később újra hozzáadhatod.</p>
        <div class="row"><button class="pill glass" data-modal="close">Mégse</button><button class="pill primary" data-modal="deleteall" style="background:#e11d48;color:#fff">Összes törlése</button></div>`);
      break;
    case "m3live": api.open_window("https://nemzetiarchivum.hu/m3", "M3 – élő adás és műsorújság"); break;
    case "m3open": api.open_window(el.dataset.url, el.dataset.title || "M3"); break;
    case "m3filter": S.m3Filter = el.dataset.f; renderView(); break;
    case "syncset": applySync(await api.set_sync_dir(el.dataset.dir)); break;
    case "syncpick": { const dir = await api.pick_sync_folder(); if (dir) applySync(await api.set_sync_dir(dir)); break; }
    case "syncoff": S.sync = await api.disable_sync(); toast("Szinkron kikapcsolva. Az adataid ezen a gépen megmaradtak."); renderView(); break;
    case "layout": S.settings.layout = el.dataset.layout; api.save_settings({ layout: S.settings.layout }); renderView(); break;
  }
}

// ---------------------------------------------------------------------------
// Események
// ---------------------------------------------------------------------------
function wire() {
  document.addEventListener("click", (e) => {
    const ctx = $("#ctx");
    if (!ctx.hidden && !e.target.closest("#ctx")) ctx.hidden = true;
    const nav = e.target.closest("#nav button");
    if (nav) { S.view = nav.dataset.view; S.msg = ""; renderView(); if (S.view === "m3") loadM3(); return; }
    if (e.target.closest("[data-close-video]")) { closeVideo(); return; }
    const m = e.target.closest("[data-modal]");
    if (m) { handleModal(m.dataset.modal); return; }
    const ctxBtn = e.target.closest("[data-ctx]");
    if (ctxBtn) { ctx.hidden = true; handleAction({ dataset: { act: ctxBtn.dataset.ctx } }, e); return; }
    const el = e.target.closest("[data-act]");
    if (el && el.tagName !== "INPUT") handleAction(el, e);
  });
  document.addEventListener("change", (e) => {
    const el = e.target;
    if (el.dataset.act === "netsw") {
      const id = el.dataset.net;
      S.settings.enabled = el.checked ? [...new Set([...S.settings.enabled, id])] : S.settings.enabled.filter((x) => x !== id);
      api.save_settings({ enabled: S.settings.enabled });
    }
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "vol") { S.settings.volume = +e.target.value; audio.volume = S.settings.volume; clearTimeout(wire.vt); wire.vt = setTimeout(() => api.save_settings({ volume: S.settings.volume }), 500); }
    if (e.target.id === "bsearch") { S.browseSearch = e.target.value; const l = $("#blist"); if (l) l.innerHTML = browseRows(); }
    if (e.target.id === "m3search") {
      S.m3Search = e.target.value;
      const pos = e.target.selectionStart;
      renderView();
      const inp = $("#m3search"); inp.focus(); inp.setSelectionRange(pos, pos);
    }
  });
  document.addEventListener("contextmenu", (e) => {
    if (!e.target.closest(".track-text") || !hasTrack()) return;
    e.preventDefault();
    const ctx = $("#ctx");
    const lk = S.lookup && S.lookup.appleMusic;
    ctx.innerHTML = `<button data-ctx="copy">Másolás (előadó – cím)${ICON.copy}</button>
      <button data-ctx="am" class="am">${lk ? "Megnyitás Apple Musicban" : "Keresés Apple Musicban"}${ICON.music}</button>
      <button data-ctx="yt">Keresés YouTube-on${ICON.yt}</button>
      <button data-ctx="fav">${isFav() ? "Törlés a kedvenc számokból" : "Kedvenc számokhoz"}${ICON.heart}</button>`;
    ctx.hidden = false;
    const w = 270, h = 200;
    ctx.style.left = Math.min(e.clientX, innerWidth - w) + "px";
    ctx.style.top = Math.min(e.clientY, innerHeight - h) + "px";
  });
  // Rádióim átrendezése egérrel húzva
  document.addEventListener("dragstart", (e) => {
    const item = e.target.closest && e.target.closest("[data-drag]");
    if (!item) return;
    dragKey = item.dataset.key;
    item.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", dragKey);
  });
  document.addEventListener("dragover", (e) => {
    if (!dragKey) return;
    e.preventDefault();
    const over = e.target.closest && e.target.closest("[data-drag]");
    const dragging = document.querySelector(".dragging");
    if (!over || !dragging || over === dragging) return;
    const r = over.getBoundingClientRect();
    const zone = over.parentElement;
    const after = zone.classList.contains("grid") ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2;
    zone.insertBefore(dragging, after ? over.nextSibling : over);
  });
  document.addEventListener("drop", (e) => { if (dragKey) e.preventDefault(); });
  document.addEventListener("dragend", () => {
    if (!dragKey) return;
    const order = [...document.querySelectorAll("#dragzone [data-drag]")].map((el) => el.dataset.key);
    const dragging = document.querySelector(".dragging");
    if (dragging) dragging.classList.remove("dragging");
    dragKey = null;
    const byKey = new Map(radios().map((c) => [keyOf(c), c]));
    const sorted = order.map((k) => byKey.get(k)).filter(Boolean);
    if (sorted.length === byKey.size) {
      S.channels = [...sorted, ...videos()];
      save();
      if (S.list.length && S.current && S.current.kind === "audio") S.list = radios();
    }
    renderView();
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea")) return;
    if (e.code === "Space") { e.preventDefault(); togglePlay(); }
    if (e.key === "Escape") { $("#nowpanel").hidden = true; $("#ctx").hidden = true; closeModal(); }
    if (e.key === "ArrowRight" && e.ctrlKey) step(1);
    if (e.key === "ArrowLeft" && e.ctrlKey) step(-1);
  });
}
async function handleModal(what) {
  if (what === "close") { closeModal(); return; }
  if (what === "paste") { const text = $("#pastebox").value; closeModal(); addImported(await api.import_text(text)); }
  if (what === "manual") {
    const url = $("#murl").value.trim();
    if (!/^https?:\/\//i.test(url)) { toast("A link http:// vagy https:// kezdetű legyen."); return; }
    const kind = (document.querySelector('input[name="mkind"]:checked') || {}).value || "audio";
    const parsed = await api.import_text(`${$("#mname").value.trim()} | ${url} | ${kind === "video" ? "videó" : "rádió"}`);
    closeModal();
    addImported(parsed);
  }
  if (what === "deleteall") { closeModal(); stop(); S.channels = []; save(); renderView(); }
}

// ---------------------------------------------------------------------------
// Indulás
// ---------------------------------------------------------------------------
async function init(apiObj) {
  if (api) return;
  api = apiObj;
  const st = await api.get_state();
  S.version = st.version;
  S.networks = st.networks;
  S.settings = Object.assign(S.settings, st.settings);
  S.hasKey = st.hasKey;
  S.channels = st.channels || [];
  S.catalog = st.catalog || [];
  S.tracks = st.tracks || [];
  S.sync = st.sync || S.sync;
  $("#ver").textContent = "v" + st.version;
  audio.volume = S.settings.volume;
  applyTheme();
  wire();
  renderAll();
  if (S.hasKey && !S.catalog.length) refreshCatalog();
  refreshNowPlaying();
  setInterval(pollTrack, 10000);
  setInterval(refreshNowPlaying, 30000);
  setInterval(tick, 1000);
  setInterval(syncCheck, 10000);
}
window.addEventListener("pywebviewready", () => init(window.pywebview.api));
// Böngészőben megnyitva (tesztelés): a mock.js ad próbaadatokat.
setTimeout(() => { if (!api && window.mockApi) init(window.mockApi()); }, 1200);
