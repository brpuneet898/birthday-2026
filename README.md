# Kamnaa ♥ Puneet

A ~25 minute interactive winter love story for Kamnaa's 24th birthday (19 December 2026), made by Puneet.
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

A love story from Puneet to Kamnaa, for her 24th birthday and their first birthday together.
The little clock in the corner runs from 9:00 PM on 18 Dec to midnight, then it is 19 Dec.
A little illustrated boy (Puneet) and girl (Kamnaa) appear throughout (`frontend/js/couple.js`).

| # | Chapter | What happens |
|---|---------|--------------|
| 1 | The Night Before | wipe a frosted window to see the snowy night |
| 2 | Once Upon a Winter | cinematic village scene: the girl, the boy, two roads that meet, "19 · 12 · 2002" |
| 3 | Twenty-Four Reasons | **game:** catch 24 glowing snowflakes, each carries a reason he loves her |
| 4 | Before Me | the childhood photo develops like a polaroid, 24 lights switch on |
| 5 | Meet in the Middle | **game:** tap floating hearts, each one brings the boy and girl a step closer until they hug |
| 6 | Our Little Moments | the six couple photos on a string of fairy lights (tap each one), then a scrapbook |
| 7 | Connect the Stars | **game:** join stars to draw a heart, K, P and infinity |
| 8 | Match Our Moments | a box of "us" opens, then **game:** match the photo pairs |
| 9 | A Wish for the Sky | type a wish, it rises as a paper lantern over a frozen lake (never saved or sent) |
| 10 | A Letter | Puneet's handwritten letter typed out by candlelight |
| 11 | On Their Way | unwrap the parcel (the sleepy deer night-light), "more parcels on their way", earring rain |
| 12 | Midnight | countdown, bells, it is the 19th |
| 13 | Make a Wish | cake with 2 and 4 candles, hold to blow, music box plays Happy Birthday |
| 14 | Happy Birthday, Kamnaa | fireworks, the two of them under the sky (tap them for a kiss), final message, end card |

## Edit the words

Every caption, wish, letter paragraph, photo caption and timing is in `backend/story.json`.
Edit, save, refresh the page (no restart needed).
Photo captions live under `chapters.memories.photos`. The "Twenty-Four Reasons" are under `chapters.snow.reasons`, the letter under `chapters.letter.paragraphs`.

## Jump to a chapter while testing

After pressing Begin the show starts at the beginning. Add a hash to start somewhere else:

`http://127.0.0.1:8000/#meet`

Chapters: `window`, `night`, `snow`, `childhood`, `meet`, `memories`, `stars`, `pairs`, `lantern`, `letter`, `gifts`, `midnight`, `cake`, `finale`.
(Press F5 after changing the hash.)

## Project layout

```
backend/main.py        FastAPI: serves the site, /api/story, /api/health, /api/today
backend/story.json     all text + timings
frontend/index.html    page
frontend/css/style.css
frontend/js/           util, audio (music + sfx), bg (sky, village, lake, drifting hearts), ui, fx (particles),
                       couple (the boy and girl svg), earrings (svg drawings), ch_*.js (one file per chapter), main (the director)
frontend/img/          the photos used by the story (web-ready copies)
render.yaml            Render blueprint
```

## Deploy on Render

1. Push this folder to a GitHub repo. **Make the repo private**, it contains personal photos (Render can deploy private repos).
2. Render dashboard → New → Blueprint (or Web Service), pick the repo. `render.yaml` already has:
   * build: `pip install -r requirements.txt`
   * start: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
3. Free instances sleep when idle, so open the URL once a few minutes before she does, to wake it up.

The story uses the web-ready copies in `frontend/img/` (the `us-*.jpg` files are the couple photos, resized from `pictures/`).
