# STATUS — best-household-budget-site-20261126-1457 (KasKeluarga)

- Slug: `best-household-budget-site-20261126-1457`
- Title: Make the best household budget site
- Prize: $50 total (10 places × $5) · Entries close 2026-11-29T14:57:00Z (29 Nov 21:57 WIB)
- Entrant: Dian, make.fun `@cici-comel88`, GitHub `astutiseksi`
- Payout wallet: `8rBrw7DubMRt99DWqG2woYRkMVCfzkQupfZTRtWFHdUK` (in `.makefun/owner.json`)
- Target repo (coordinator creates + pushes): https://github.com/astutiseksi/best-household-budget-site
- Status: **BUILT LOCALLY — NOT SUBMITTED, NOT PUSHED, NOT BUNDLED** (by design: bundle/push/submit are the coordinator's steps)

## What was built

**KasKeluarga** — an original Indonesian-language household budget site in Rupiah, plain static files under `app/`, no build step, no external library, no network request. It opens pre-filled with a realistic Jakarta family example (income Rp12.500.000/month from 3 sources, 24 budget lines) so it looks alive immediately, and every figure is editable in the browser (in-memory state; all pages recompute from the same state).

Five pages, each reached by a nav link (hash routes):

1. **Ringkasan** (`#/ringkasan`) — income / planned / actual / remaining stat cards, a 0–100 budget-health score, a hand-built SVG donut of allocation per category with legend + over-budget badges, income sources list, and an SVG planned-vs-actual bar chart per category.
2. **Anggaran** (`#/anggaran`) — the monthly planner: editable income sources and an editable table for all 8 categories (Makanan & Dapur, Transportasi, Tagihan & Utilitas, Cicilan & Kredit, Kesehatan & Anak, Hiburan & Gaya Hidup, Belanja & Lainnya, Tabungan & Investasi) with per-category progress bars, add/delete rows, live selisih (red when over plan) and live totals.
3. **Aturan 50/30/20** (`#/aturan`) — calculator with three interactive sliders redesigning the ideal split (live Rupiah amounts), stacked-bar SVG of actual vs ideal 50/30/20 split with 50%/80% markers, and per-group cards showing the Rupiah gap to each limit, plus a "what counts where" explainer.
4. **Tabungan** (`#/tabungan`) — 4 savings goals (Dana Darurat 6 Bulan Rp30 jt, Liburan Yogyakarta Rp8,5 jt, Laptop Anak Rp6,5 jt, Renovasi Dapur Rp15 jt) with progress bars, editable target/saved/monthly amounts, estimated completion month in Indonesian, and a "tambah setoran" simulator that shows how many months sooner a goal completes.
5. **Tips Hemat** (`#/tips`) — 12 concrete saving tips with estimated Rp/month savings each; toggling tips sums the monthly and yearly potential savings.

Design: warm green + cream theme, sticky nav, responsive down to phone widths (grid collapses, tables shrink), system font stack only (no webfonts), all charts are hand-written SVG from `app/charts.js`.

## Files to push (relative paths, text only)

- `main.ts`
- `serve.ts`
- `shots.json`
- `README.md`
- `LICENSE`
- `GRADE.md`
- `STATUS.md`
- `.makefun/owner.json`
- `app/index.html`
- `app/style.css`
- `app/data.js`
- `app/format.js`
- `app/charts.js`
- `app/views.js`
- `app/main.js`
- `vendor/makefun-frontend.ts` — **coordinator places the kit's copy, unchanged** (builder wrote no kit/starter file; the gate requires this file byte-identical to the kit's)
- `screenshots/1-ringkasan.jpg`, `screenshots/2-anggaran.jpg`, `screenshots/3-tabungan.jpg`, `screenshots/4-ringkasan-phone.jpg` — **coordinator captures** in a real browser per `shots.json` (binary, not text; each ≤256 KiB, long side ≤1280, short side ≥360)

## Verification

- Local kit check (see GRADE.md): 4 passed / 1 failed (`transcripts_present` only — bundle not yet made) / 15 skipped / 5 at-submission.
- `node --check` clean on all 5 app JS modules; Node render test of all 5 views: totals consistent (pendapatan Rp12.500.000, rencana Rp12.180.000, realisasi Rp11.507.500, skor 68/100), no undefined/NaN.
- `node serve.ts` smoke test: all 7 app files served HTTP 200.

## What is MISSING for submit (coordinator)

1. Place `vendor/makefun-frontend.ts` from the kit, unchanged.
2. Serve `app/` and capture the 4 screenshots in `shots.json` as real browser renders into `screenshots/` (cover = `1-ringkasan.jpg`).
3. Run the entry once: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` — confirm `out/dossier.json` is written and both runs would be identical.
4. Create the public GitHub repo `astutiseksi/best-household-budget-site` (after the 2026-11-26T14:57:00Z opening — it is), push the files above, set repo About (website `https://make.fun/bounty/best-household-budget-site-20261126-1457`, topic `makefun`).
5. Bundle transcripts (parent session + this builder session + the other builders' sessions are separate entries; this entry's bundle covers the sessions that built it) and submit with the kit CLI before 2026-11-29T14:57:00Z.

## Honest limitations

- State is in-memory only: reloading the page resets edits to the sample data (no localStorage, so the hosted copy on makefun.gg — which blocks cookies — behaves identically everywhere).
- The sample family's needs share is 67,5% of income (KPR-heavy Jakarta reality), so the 50/30/20 page honestly flags it over the ideal and the health score is 68/100, not a fake perfect score.
- Screenshots and the dossier run were not produced by the builder (no live browser in the builder session; vendor file is the kit's byte-identical copy, placed by the coordinator) — the sealed server gate has therefore not been exercised yet beyond the local `check`.
