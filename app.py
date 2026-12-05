"""Hullámhossz – saját rádió- és videólejátszó Windowsra.

A Python rész a "motor": DI.FM-kulcs, csatornák, mi szól most, Apple Music keresés,
M3 friss feltöltések, mentés. A felület a web/ mappában van (HTML + CSS + JS),
és a Windows beépített Edge-motorja (WebView2) jeleníti meg a pywebview segítségével.
"""
import json
import os
import re
import subprocess
import sys
import threading
import urllib.parse
import urllib.request
import webbrowser
from pathlib import Path

import webview

try:
    import keyring
except Exception:  # ha nincs, a kulcs a beállításfájlba kerül
    keyring = None

APP_NAME = "Hullamhossz"
VERSION = "0.3"
UA = "Mozilla/5.0 (Windows NT 10.0) Hullamhossz"
DATA_DIR = Path(os.environ.get("APPDATA", str(Path.home()))) / APP_NAME
DATA_DIR.mkdir(parents=True, exist_ok=True)

NETWORKS = [
    {"id": "di", "name": "DI.FM", "domain": "di.fm"},
    {"id": "radiotunes", "name": "RadioTunes", "domain": "radiotunes.com"},
    {"id": "zenradio", "name": "ZenRadio", "domain": "zenradio.com"},
    {"id": "classicalradio", "name": "ClassicalRadio", "domain": "classicalradio.com"},
    {"id": "jazzradio", "name": "JazzRadio", "domain": "jazzradio.com"},
    {"id": "rockradio", "name": "RockRadio", "domain": "rockradio.com"},
]
NET_BY_ID = {n["id"]: n for n in NETWORKS}

M3_OFFICIAL = "https://nemzetiarchivum.hu/m3"
M3_FEED = "https://kontinuum83.github.io/m3-archiv/feed.json"


def resource_path(relative):
    base = getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(base, relative)


def http_get(url, timeout=20):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def read_json(name, default):
    path = DATA_DIR / name
    try:
        return json.loads(path.read_text("utf-8"))
    except Exception:
        return default


def write_json(name, data):
    path = DATA_DIR / name
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1), "utf-8")
    tmp.replace(path)


# ---------------------------------------------------------------------------
# Lejátszási listák (txt, m3u, pls)
# ---------------------------------------------------------------------------

KNOWN_GROUPS = [
    ("di.fm", "DI.FM"), ("zenradio", "ZenRadio"), ("classicalradio", "ClassicalRadio"),
    ("radiotunes", "RadioTunes"), ("jazzradio", "JazzRadio"), ("rockradio", "RockRadio"),
]


def is_url(text):
    return text.lower().startswith(("http://", "https://"))


def guess_kind(url):
    path = urllib.parse.urlparse(url).path.lower()
    host = (urllib.parse.urlparse(url).hostname or "").lower()
    if path.endswith((".m3u8", ".mp4", ".m4v", ".mov", ".ts", ".webm")) or "youtube" in host:
        return "video"
    return "audio"


def group_from_url(url):
    host = (urllib.parse.urlparse(url).hostname or "").lower()
    for key, label in KNOWN_GROUPS:
        if key in host:
            return label
    return ""


def name_from_url(url):
    path = urllib.parse.urlparse(url).path.rstrip("/")
    base = os.path.splitext(path.split("/")[-1])[0] if path else ""
    if not base:
        base = urllib.parse.urlparse(url).hostname or url
    for suffix in ("_hi", "_low", "_med", "_aacp", "_aac", "_mp3", "_64", "_128", "_320"):
        if base.lower().endswith(suffix):
            base = base[: -len(suffix)]
    words = re.split(r"[_\-\s]+", base)
    return " ".join(w[:1].upper() + w[1:] for w in words if w)


def kind_keyword(text):
    t = text.lower()
    if t in ("video", "videó", "tv", "film"):
        return "video"
    if t in ("audio", "rádió", "radio", "zene"):
        return "audio"
    return None


def make_custom(name, url, kind=None, group="", logo=""):
    return {
        "name": name or name_from_url(url),
        "url": url,
        "kind": kind or guess_kind(url),
        "group": group or group_from_url(url),
        "logoURL": logo,
        "network": "",
    }


def pls_entries(text, prefix):
    entries = []
    for raw in text.splitlines():
        line = raw.strip()
        if "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip().lower()
        if key.startswith(prefix) and key[len(prefix):].isdigit():
            entries.append((int(key[len(prefix):]), value.strip()))
    return [v for _, v in sorted(entries)]


def parse_playlist(text):
    text = text.replace("﻿", "")
    lines = [l.strip() for l in text.splitlines()]
    lower = [l.lower() for l in lines]

    if "[playlist]" in lower or any(l.startswith("file1=") for l in lower):
        files = {}
        titles = {}
        for line in lines:
            if "=" not in line:
                continue
            key, value = line.split("=", 1)
            key = key.strip().lower()
            if key.startswith("file") and key[4:].isdigit():
                files[int(key[4:])] = value.strip()
            elif key.startswith("title") and key[5:].isdigit():
                titles[int(key[5:])] = value.strip()
        result, seen = [], set()
        for n in sorted(files):
            url = files[n]
            if not is_url(url):
                continue
            group = group_from_url(url)
            name = titles.get(n, "")
            if group and " - " in name:
                name = name.split(" - ", 1)[1]
            name = name or name_from_url(url)
            if name.lower() in seen:
                continue
            seen.add(name.lower())
            result.append(make_custom(name, url, group=group))
        return result

    if any(l.upper().startswith("#EXTINF") for l in lines):
        result = []
        pending = {}
        for line in lines:
            if line.upper().startswith("#EXTINF"):
                in_quotes, name = False, ""
                for i, ch in enumerate(line):
                    if ch == '"':
                        in_quotes = not in_quotes
                    elif ch == "," and not in_quotes:
                        name = line[i + 1:].strip()
                        break
                logo = re.search(r'tvg-logo="([^"]*)"', line, re.I)
                group = re.search(r'group-title="([^"]*)"', line, re.I)
                pending = {
                    "name": name,
                    "logo": logo.group(1) if logo else "",
                    "group": group.group(1) if group else "",
                    "tv": "tvg-" in line.lower(),
                }
                continue
            if not line or line.startswith("#") or not is_url(line):
                continue
            kind = "video" if pending.get("tv") else None
            result.append(make_custom(pending.get("name", ""), line, kind, pending.get("group", ""), pending.get("logo", "")))
            pending = {}
        return result

    result, group = [], ""
    for line in lines:
        if not line or line.startswith("#") or line.startswith("//"):
            continue
        if line.startswith("[") and line.endswith("]") and "://" not in line:
            group = line[1:-1].strip()
            continue
        name, url, logo, kind = "", "", "", None
        if "|" in line:
            for part in (p.strip() for p in line.split("|")):
                if not part:
                    continue
                if is_url(part):
                    if not url:
                        url = part
                    elif not logo:
                        logo = part
                elif kind_keyword(part):
                    kind = kind_keyword(part)
                elif not name:
                    name = part
        else:
            m = re.search(r"https?://\S+", line, re.I)
            if not m:
                continue
            url = m.group(0)
            name = line[: m.start()].strip(" \t-–:;,=")
        if url:
            result.append(make_custom(name, url, kind, group, logo))
    return result


# ---------------------------------------------------------------------------
# ICY számcím-figyelő (csak saját linkekhez; a DI.FM-hez nem, mert ott
# egyszerre csak egy kapcsolat lehet a fiókkal)
# ---------------------------------------------------------------------------

class IcyWatcher:
    def __init__(self):
        self.title = ""
        self._stop = threading.Event()

    def watch(self, url):
        self.stop()
        self.title = ""
        self._stop = threading.Event()
        threading.Thread(target=self._run, args=(url, self._stop), daemon=True).start()

    def stop(self):
        self._stop.set()

    def _run(self, url, stop):
        while not stop.is_set():
            try:
                req = urllib.request.Request(url, headers={"User-Agent": UA, "Icy-MetaData": "1"})
                with urllib.request.urlopen(req, timeout=15) as resp:
                    metaint = int(resp.headers.get("icy-metaint") or 0)
                    if not metaint:
                        return
                    while not stop.is_set():
                        if len(resp.read(metaint)) < metaint:
                            break
                        size = resp.read(1)
                        if not size:
                            break
                        length = size[0] * 16
                        if length:
                            meta = resp.read(length).rstrip(b"\0").decode("utf-8", "replace")
                            m = re.search(r"StreamTitle='(.*?)';", meta)
                            if m:
                                self.title = m.group(1).strip()
            except Exception:
                pass
            stop.wait(5)


# ---------------------------------------------------------------------------
# A felület által hívható függvények (window.pywebview.api.*)
# ---------------------------------------------------------------------------

SYNC_FILES = {"channels": "csatornak.json", "tracks": "kedvenc_szamok.json", "shared": "kozos_beallitasok.json"}
SHARED_KEYS = ("theme", "layout", "enabled")
DEFAULT_SETTINGS = {
    "theme": "aurora",
    "enabled": ["di", "radiotunes", "zenradio", "classicalradio"],
    "volume": 0.8,
    "layout": "grid",
}


def load_path(path, default):
    try:
        return json.loads(Path(path).read_text("utf-8"))
    except Exception:
        return default


def save_path(path, data):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1), "utf-8")
    tmp.replace(path)


def channel_key(c):
    if c.get("network"):
        return f"{c['network']}:{c.get('aaID')}"
    return (c.get("url") or "").lower()


def track_key(t):
    return ((t.get("artist") or "").lower(), (t.get("title") or "").lower())


def merge_unique(first, second, key):
    seen = {key(x) for x in first}
    return list(first) + [x for x in second if key(x) not in seen]


def file_dialog_kind(name):
    """pywebview 5 és 6 is jó legyen (a konstansok neve változott)."""
    dialogs = getattr(webview, "FileDialog", None)
    if dialogs is not None:
        return getattr(dialogs, name)
    return getattr(webview, f"{name}_DIALOG")


class Api:
    def __init__(self):
        self._icy = IcyWatcher()
        self._stream_cache = {}
        self._lookup_cache = {}
        self._mtimes = {}

    # --- szinkronmappa ----------------------------------------------------

    def _sync_dir(self):
        d = read_json("beallitasok.json", {}).get("sync_dir") or ""
        return Path(d) if d else None

    def _sync_path(self, kind):
        d = self._sync_dir()
        return d / SYNC_FILES[kind] if d else None

    def _mtime(self, path):
        try:
            return path.stat().st_mtime
        except Exception:
            return 0

    def _load(self, kind, default):
        """A szinkronmappából olvas, ha van; különben a gép saját mappájából."""
        sp = self._sync_path(kind)
        if sp and sp.exists():
            self._mtimes[kind] = self._mtime(sp)
            return load_path(sp, default)
        if kind == "shared":
            local = read_json("beallitasok.json", {})
            return {k: local[k] for k in SHARED_KEYS if k in local}
        return read_json(SYNC_FILES[kind], default)

    def _save(self, kind, data):
        """Mindig ment a gép saját mappájába is, és ha be van kapcsolva, a szinkronmappába."""
        if kind == "shared":
            local = read_json("beallitasok.json", {})
            local.update(data)
            write_json("beallitasok.json", local)
        else:
            write_json(SYNC_FILES[kind], data)
        sp = self._sync_path(kind)
        if sp:
            try:
                save_path(sp, data)
                self._mtimes[kind] = self._mtime(sp)
            except Exception:
                pass

    def _sync_info(self):
        d = self._sync_dir()
        onedrive = os.environ.get("OneDrive") or os.environ.get("OneDriveConsumer") or ""
        icloud = Path.home() / "iCloudDrive"
        return {
            "dir": str(d) if d else "",
            "onedrive": str(Path(onedrive) / "Hullamhossz") if onedrive and Path(onedrive).exists() else "",
            "icloud": str(icloud / "Hullamhossz") if icloud.exists() else "",
        }

    # --- állapot ---------------------------------------------------------

    def _settings(self):
        settings = dict(DEFAULT_SETTINGS)
        local = read_json("beallitasok.json", {})
        settings.update({k: local[k] for k in DEFAULT_SETTINGS if k in local})
        shared = self._load("shared", {})
        if isinstance(shared, dict):
            settings.update({k: shared[k] for k in SHARED_KEYS if k in shared})
        return settings

    def get_state(self):
        return {
            "version": VERSION,
            "networks": NETWORKS,
            "settings": self._settings(),
            "hasKey": bool(self._get_key()),
            "channels": self._load("channels", []),
            "catalog": read_json("katalogus.json", []),
            "tracks": self._load("tracks", []),
            "sync": self._sync_info(),
        }

    def save_settings(self, settings):
        settings = settings or {}
        shared = {k: v for k, v in settings.items() if k in SHARED_KEYS}
        local_only = {k: v for k, v in settings.items() if k not in SHARED_KEYS}
        if local_only:
            current = read_json("beallitasok.json", {})
            current.update(local_only)
            write_json("beallitasok.json", current)
        if shared:
            merged = self._load("shared", {})
            if not isinstance(merged, dict):
                merged = {}
            merged.update(shared)
            self._save("shared", merged)
        return True

    def save_channels(self, channels):
        self._save("channels", channels or [])
        return True

    def save_tracks(self, tracks):
        self._save("tracks", tracks or [])
        return True

    def pick_sync_folder(self):
        window = webview.windows[0]
        result = window.create_file_dialog(file_dialog_kind("FOLDER"))
        if not result:
            return ""
        path = result[0] if isinstance(result, (list, tuple)) else result
        return str(path)

    def set_sync_dir(self, path):
        """Bekapcsolja a szinkront: összefésüli a gép adatait a mappában lévőkkel."""
        if not path:
            return {"error": "Nincs kiválasztva mappa."}
        target = Path(path)
        if not target.name.lower().startswith("hullamhossz"):
            target = target / "Hullamhossz"
        try:
            target.mkdir(parents=True, exist_ok=True)
        except Exception as exc:
            return {"error": f"A mappát nem sikerült létrehozni: {exc}"}

        local_channels = read_json(SYNC_FILES["channels"], [])
        local_tracks = read_json(SYNC_FILES["tracks"], [])
        local_settings = read_json("beallitasok.json", {})
        local_shared = {k: local_settings[k] for k in SHARED_KEYS if k in local_settings}

        remote_channels = load_path(target / SYNC_FILES["channels"], None)
        remote_tracks = load_path(target / SYNC_FILES["tracks"], None)
        remote_shared = load_path(target / SYNC_FILES["shared"], None)

        channels = merge_unique(remote_channels, local_channels, channel_key) if remote_channels is not None else local_channels
        tracks = merge_unique(remote_tracks, local_tracks, track_key) if remote_tracks is not None else local_tracks
        shared = remote_shared if isinstance(remote_shared, dict) and remote_shared else local_shared

        local_settings["sync_dir"] = str(target)
        write_json("beallitasok.json", local_settings)
        self._save("channels", channels)
        self._save("tracks", tracks)
        self._save("shared", shared)
        state = self.get_state()
        state["merged"] = {
            "channels": len(channels),
            "tracks": len(tracks),
            "fromOther": (len(remote_channels) if remote_channels else 0),
        }
        return state

    def disable_sync(self):
        settings = read_json("beallitasok.json", {})
        settings.pop("sync_dir", None)
        write_json("beallitasok.json", settings)
        self._mtimes.clear()
        return self._sync_info()

    def sync_check(self):
        """Változott-e valami a szinkronmappában (a másik gépről)?"""
        if not self._sync_dir():
            return None
        changed = {}
        for kind, default in (("channels", []), ("tracks", []), ("shared", {})):
            sp = self._sync_path(kind)
            if not sp or not sp.exists():
                continue
            mtime = self._mtime(sp)
            if mtime and mtime != self._mtimes.get(kind):
                data = load_path(sp, None)
                if data is None:
                    continue  # épp írja a felhő, majd legközelebb
                self._mtimes[kind] = mtime
                if kind == "shared":
                    write_json("beallitasok.json", {**read_json("beallitasok.json", {}), **data})
                    changed["settings"] = self._settings()
                else:
                    write_json(SYNC_FILES[kind], data)
                    changed[kind] = data
        return changed or None

    # --- DI.FM kulcs -----------------------------------------------------

    def _get_key(self):
        if keyring:
            try:
                key = keyring.get_password(APP_NAME, "listen_key")
                if key:
                    return key
            except Exception:
                pass
        return read_json("beallitasok.json", {}).get("listen_key_fallback", "")

    def save_key(self, key):
        key = (key or "").strip()
        self._stream_cache.clear()
        stored = False
        if keyring:
            try:
                keyring.set_password(APP_NAME, "listen_key", key)
                stored = True
            except Exception:
                stored = False
        settings = read_json("beallitasok.json", {})
        settings["listen_key_fallback"] = "" if stored else key
        write_json("beallitasok.json", settings)
        return bool(key)

    def _get_with_key(self, base):
        key = self._get_key()
        sep = "&" if "?" in base else "?"
        for suffix in (f"listen_key={key}", key):
            try:
                text = http_get(base + sep + suffix).decode("utf-8", "replace")
                if pls_entries(text, "file"):
                    return text
            except Exception:
                continue
        return None

    # --- DI.FM-hálózat ---------------------------------------------------

    def refresh_catalog(self, enabled):
        result, failed = [], []
        for net_id in enabled:
            net = NET_BY_ID.get(net_id)
            if not net:
                continue
            base = f"https://listen.{net['domain']}"
            try:
                listing = json.loads(http_get(f"{base}/premium_high"))
            except Exception:
                failed.append(net["name"])
                continue
            details = {}
            try:
                for item in json.loads(http_get(f"https://api.audioaddict.com/v1/{net_id}/channels")):
                    if isinstance(item, dict) and "id" in item:
                        details[item["id"]] = item
            except Exception:
                pass
            channels = []
            for item in listing:
                try:
                    cid, key, name = item["id"], item["key"], item["name"]
                except (KeyError, TypeError):
                    continue
                d = details.get(cid, {})
                images = d.get("images") or {}
                raw_img = images.get("square") or images.get("default") or ""
                if raw_img:
                    raw_img = raw_img.split("{")[0]
                    if raw_img.startswith("//"):
                        raw_img = "https:" + raw_img
                    raw_img += "?size=300x300"
                channels.append({
                    "network": net_id,
                    "aaID": cid,
                    "aaKey": key,
                    "name": name,
                    "url": item.get("playlist") or f"{base}/premium_high/{key}.pls",
                    "info": d.get("description_short") or d.get("description") or "",
                    "logoURL": raw_img,
                })
            channels.sort(key=lambda c: c["name"].lower())
            result += channels
        if result:
            write_json("katalogus.json", result)
        return {"catalog": result, "failed": failed}

    def import_favorites(self, enabled, catalog):
        if not self._get_key():
            return {"error": "Előbb add meg a DI.FM kulcsodat a Beállításokban."}
        found = []
        for net_id in enabled:
            net = NET_BY_ID.get(net_id)
            if not net:
                continue
            text = self._get_with_key(f"https://listen.{net['domain']}/premium_high/favorites.pls")
            if not text:
                continue
            available = [c for c in catalog if c["network"] == net_id]
            for title in pls_entries(text, "title"):
                name = title.split(" - ", 1)[1] if " - " in title else title
                for c in available:
                    if c["name"].lower() == name.strip().lower():
                        found.append(c)
                        break
        return {"found": found}

    def now_playing(self, enabled):
        result = {}
        for net_id in enabled:
            try:
                data = json.loads(http_get(f"https://api.audioaddict.com/v1/{net_id}/currently_playing", timeout=10))
            except Exception:
                continue
            for item in data:
                try:
                    track = item.get("track") or {}
                    artist = track.get("display_artist") or ""
                    title = track.get("display_title") or ""
                    result[f"{net_id}:{item['channel_id']}"] = {
                        "artist": artist,
                        "title": title,
                        "duration": track.get("duration") or 0,
                        "start": track.get("start_time") or item.get("start_time") or "",
                    }
                except Exception:
                    continue
        return result

    def stream_url(self, channel):
        """A lejátszható link. DI.FM-csatornánál a kulccsal, sajátnál változatlanul."""
        if not channel.get("network"):
            url = channel.get("url", "")
            if channel.get("kind") == "audio":
                self._icy.watch(url)
            return {"url": url}
        self._icy.stop()
        key = self._get_key()
        if not key:
            return {"error": "Előbb add meg a DI.FM kulcsodat a Beállításokban."}
        cache_key = f"{channel['network']}:{channel.get('aaID')}"
        if cache_key in self._stream_cache:
            return {"url": self._stream_cache[cache_key]}
        net = NET_BY_ID.get(channel["network"], {})
        playlist = channel.get("url") or f"https://listen.{net.get('domain')}/premium_high/{channel.get('aaKey')}.pls"
        url = None
        text = self._get_with_key(playlist)
        if text:
            first = pls_entries(text, "file")[0]
            url = first if "?" in first else f"{first}?{key}"
        if not url and net:
            url = f"http://prem2.{net['domain']}:80/{channel.get('aaKey')}_hi?{key}"
        self._stream_cache[cache_key] = url
        return {"url": url}

    def stop_watch(self):
        self._icy.stop()
        return True

    def icy_title(self):
        return self._icy.title

    # --- Apple Music / borító --------------------------------------------

    def lookup_track(self, artist, title):
        def clean(s):
            return re.sub(r"\s*[\(\[][^\)\]]*[\)\]]", "", s or "").strip()

        term = " ".join(x for x in (clean(artist), clean(title)) if x)
        if not term:
            return None
        if term.lower() in self._lookup_cache:
            return self._lookup_cache[term.lower()]
        for country in ("hu", "us"):
            query = urllib.parse.urlencode({"term": term, "media": "music", "entity": "song", "limit": 1, "country": country})
            try:
                data = json.loads(http_get(f"https://itunes.apple.com/search?{query}", timeout=10))
            except Exception:
                continue
            if data.get("results"):
                r = data["results"][0]
                found = {
                    "artwork": (r.get("artworkUrl100") or "").replace("100x100bb", "600x600bb"),
                    "appleMusic": r.get("trackViewUrl") or "",
                    "album": r.get("collectionName") or "",
                    "year": (r.get("releaseDate") or "")[:4],
                }
                self._lookup_cache[term.lower()] = found
                return found
        self._lookup_cache[term.lower()] = None
        return None

    # --- M3 --------------------------------------------------------------

    def m3_feed(self):
        try:
            return json.loads(http_get(M3_FEED)).get("items", [])
        except Exception:
            return None

    def open_window(self, url, title="M3"):
        webview.create_window(title, url, width=1200, height=820)
        return True

    # --- egyéb -----------------------------------------------------------

    def open_url(self, url):
        webbrowser.open(url)
        return True

    def copy(self, text):
        try:
            subprocess.run(["powershell", "-NoProfile", "-Command", "Set-Clipboard -Value $input"],
                           input=text.encode("utf-8"), creationflags=0x08000000, check=False)
            return True
        except Exception:
            return False

    def import_file(self):
        window = webview.windows[0]
        paths = window.create_file_dialog(
            file_dialog_kind("OPEN"), allow_multiple=True,
            file_types=("Lejátszási listák (*.txt;*.m3u;*.m3u8;*.pls)", "Minden fájl (*.*)"),
        )
        if not paths:
            return []
        found = []
        for p in paths:
            raw = Path(p).read_bytes()
            for enc in ("utf-8", "cp1250", "latin-1"):
                try:
                    text = raw.decode(enc)
                    break
                except UnicodeDecodeError:
                    continue
            found += parse_playlist(text)
        return found

    def import_text(self, text):
        return parse_playlist(text or "")

    def export_text(self, text):
        window = webview.windows[0]
        path = window.create_file_dialog(file_dialog_kind("SAVE"), save_filename="hullamhossz_csatornak.txt")
        if not path:
            return False
        if isinstance(path, (list, tuple)):
            path = path[0]
        Path(path).write_text(text, "utf-8")
        return True


def main():
    api = Api()
    webview.create_window(
        "Hullámhossz",
        resource_path(os.path.join("web", "index.html")),
        js_api=api,
        width=1240,
        height=820,
        min_size=(940, 620),
        background_color="#0B0A1A",
    )
    webview.start(private_mode=False, storage_path=str(DATA_DIR / "webview"))


if __name__ == "__main__":
    main()
