# Hullámhossz – Windows

Saját rádió- és videólejátszó Windowsra, ugyanazzal az üveges dizájnnal, mint az iPhone-os változat.
Python (pywebview) + HTML/CSS felület a Windows beépített Edge-motorjában.

## Mit tud
- **Rádióim:** csak a kiválasztott csatornáid, kártyákon, rajtuk hogy épp mi szól
- **DI.FM-hálózat a kulcsoddal:** DI.FM, RadioTunes, ZenRadio, ClassicalRadio, JazzRadio, RockRadio – mind a 200+ csatorna böngészhető és kereshető, ＋ gombbal a Rádióim közé
- **Kedvenceim a fiókból:** amit a DI.FM-en csillaggal jelöltél
- **Lejátszó sáv** alul, **nagy lejátszó** a borítóra kattintva (oldalsó borítókkal lapozás)
- **Apple Music gomb:** megtalált számnál pontos link, különben keresés beírt címmel
- Az előadó és a cím **egérrel kijelölhető**, **jobb klikkre menü:** Másolás / Apple Music / YouTube / Kedvenc
- **Kedvenc számok** lista, „Mi szól máshol?”, „Korábban szólt”
- **Videó:** m3u / m3u8 (IPTV) listák, HLS és mp4, teljes képernyő
- **M3:** élő adás és műsorújság külön ablakban, friss feltöltések kereséssel
- **Három téma:** Aurora, Jégüveg, Bakelit
- **Időszámláló** (hol tart a szám, mennyi van hátra), **kártyás vagy sávos nézet**, **húzással rendezés**
- **Szinkron több gép között** egy OneDrive vagy iCloud Drive mappán keresztül (Beállítások → Szinkron)
- **Billentyűk:** Szóköz = lejátszás/szünet, Ctrl+→ / Ctrl+← = következő/előző csatorna, Esc = bezárás;
  a billentyűzet média gombjai és a Windows hangerő-panelje is működhet

A DI.FM-kulcs a Windows Hitelesítőadat-kezelőben tárolódik (gépenként külön), a beállítások és a listák itt:
`%APPDATA%\Hullamhossz`

Szinkron bekapcsolása után a Rádióim, a sorrend, a kedvenc számok és a téma a választott
felhőmappa `Hullamhossz` almappájába is mentődik; a program 10 másodpercenként megnézi, változott-e
valami a másik gépen. Az első bekapcsoláskor a gép saját listája összefésülődik azzal, ami a mappában már van.

## Elkészítés GitHubon
1. Új tároló, pl. `hullamhossz-windows` → **uploading an existing file** → a mappa teljes tartalma.
2. Ellenőrizd, hogy a `.github/workflows/build.yml` is felkerült (ha nem: Add file → Create new file, ezzel a névvel, és másold be a tartalmát).
3. **Actions** → „Windows EXE készítése” → kb. 3–5 perc → zöld pipa → lent **Artifacts** → `Hullamhossz-windows` letöltése → kicsomagolva: `Hullamhossz.exe`.

## Indítás
Dupla kattintás a `Hullamhossz.exe`-re. Mivel nincs digitálisan aláírva, első indításkor a Windows
figyelmeztethet („A Windows megvédte a számítógépet”): **További információ → Futtatás mindenképp**.

Első lépés: **Beállítások → DI.FM-hálózat** → Listen Key → **Mentés** → **Csatornák betöltése** → **Kedvenceim a fiókból**.

## Fejlesztéshez (nem kötelező)
```
pip install pywebview keyring
python app.py
```
