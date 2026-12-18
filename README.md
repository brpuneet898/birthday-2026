# Kamnaa ♥ 24

A ~25 minute interactive winter story for Kamnaa's 24th birthday (19 December 2026).
FastAPI backend + plain HTML / CSS / Bootstrap / JavaScript frontend. No build step.
All the music is generated live in the browser (Web Audio), nothing to download.

## Run locally (Windows PowerShell)

```powershell
cd "c:\My Folder\projects\birthday-2026"
.\env\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn backend.main:app --reload
```

Open http://127.0.0.1:8000 in Chrome / Edge, press **Begin**, go full screen (⛶ button), sound on, headphones on.
(Internet is needed for Bootstrap and Google Fonts, both loaded from CDNs.)

## The story

The little clock in the corner runs from 9:00 PM on 18 Dec to midnight, then it is 19 Dec.

| # | Chapter | What happens |
|---|---------|--------------|
| 1 | The Night Before | wipe a frosted window to see the snowy night |
| 2 | Snow, Stars and a Slow December | cinematic village scene, narration, the date "19 · 12 · 2002" |
| 3 | Twenty-Four Wishes | **game:** catch 24 glowing snowflakes, each carries a wish |
| 4 | Page One | the childhood photo develops like a polaroid, 24 lights switch on |
| 5 | Postcards from Your Years | photos on a string of fairy lights (tap each one), then a scrapbook collage |
| 6 | Connect the Stars | **game:** join stars to draw a heart, a K, and 24 |
| 7 | The Earring Box | jewellery box opens, then **game:** find the matching earring pairs |
| 8 | A Wish for the Sky | type a wish, it rises as a paper lantern over a frozen lake (never saved or sent) |
| 9 | A Letter | handwritten letter typed out by candlelight |
| 10 | On Their Way | unwrap the parcel (the sleepy deer night-light), "more parcels on their way", earring rain |
| 11 | Midnight | countdown, bells, it is the 19th |
| 12 | Make a Wish | cake with 2 and 4 candles, hold to blow, music box plays Happy Birthday |
| 13 | Happy Birthday, Kamnaa | fireworks and the final message, then the end card |

## Edit the words

Every caption, wish, letter paragraph, photo caption and timing is in `backend/story.json`.
Edit, save, refresh the page (no restart needed).
Photo captions live under `chapters.memories.photos`.

## Jump to a chapter while testing

After pressing Begin the show starts at the beginning. Add a hash to start somewhere else:

`http://127.0.0.1:8000/#earrings`

Chapters: `window`, `night`, `snow`, `childhood`, `memories`, `stars`, `earrings`, `lantern`, `letter`, `gifts`, `midnight`, `cake`, `finale`.
(Press F5 after changing the hash.)

## Project layout

```
backend/main.py        FastAPI: serves the site, /api/story, /api/health, /api/today
backend/story.json     all text + timings
frontend/index.html    page
frontend/css/style.css
frontend/js/           util, audio (music + sfx), bg (sky, village, lake), ui, fx (particles),
                       earrings (svg drawings), ch_*.js (one file per chapter), main (the director)
frontend/img/          the photos used by the story (web-ready copies)
render.yaml            Render blueprint
```

## Deploy on Render

1. Push this folder to a GitHub repo. **Make the repo private**, it contains personal photos (Render can deploy private repos).
2. Render dashboard → New → Blueprint (or Web Service), pick the repo. `render.yaml` already has:
   * build: `pip install -r requirements.txt`
   * start: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
3. Free instances sleep when idle, so open the URL once a few minutes before she does, to wake it up.

`pictures/` (your original photos) is git-ignored; the story uses the web-ready copies in `frontend/img/`.
