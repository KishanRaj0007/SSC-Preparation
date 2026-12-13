# CGL Prep OS — SSC CGL 2027 preparation system

A personal, PYQ-first preparation app built from your own Kiran books: question bank with page-referenced
sources, solutions kept separate from questions, pattern intelligence, a minimum-theory studio, a Practice
Arena that saves every attempt, an adaptive revision engine, an error notebook, mock tests with negative
marking, analytics from real attempts only, a planner, notes, flashcards, and backup/export.

**Using it on this PC: see [GUIDE.md](GUIDE.md)** (start command, where the database and files live, backups).

Everything core runs **without any paid AI**. Claude is optional (OCR of scanned pages, drafting missing solutions).

---

## 1. Current state of the data (honest)

| Book | Pages | Kind | Status |
|---|---|---|---|
| SSC General Awareness (Kiran) | 1,264 | real text layer | **Imported.** 23 chapters, 10,580 questions, 10,314 with the book's answer key, 10,339 with the book's explanation. 8,604 keys also agree with the book's separate answer grid. 139 linked as repeats (kept, not deleted). ~420 questions flagged *needs review* (disputed `(*)` keys, explanation/key disagreement, damaged text). 20 pages need review (e.g. p.1162 where the PDF text layer is damaged: Sports Q72 garbled, Q73–76 missing). Chapter 24 (Census 2011) is a data table, not MCQs. |
| Kiran Reasoning 2025 (English) | 450 | phone photos of two-page spreads | **Not imported.** |
| Kiran English Language 2025 | 622 | phone photos of two-page spreads | **Not imported.** |
| Kiran Maths 2027 | 533 | phone photos, **Hindi medium**, rotated | **Not imported.** |

Why the three scanned books are not imported: a free local OCR trial (Tesseract) on sample pages gave mean
word confidence of 40–83%; one page was read upside-down, figure/letter-series explanations came out as noise.
Importing that would create wrong questions and answers, which this project must never do. Options:

1. **Claude vision OCR (paid, recommended for accuracy).** In *Library → book → Re-extract pages*, choose “Claude vision”.
   Every question it produces is marked *needs review* until you verify it against the page image shown beside it.
   Rough cost estimate with `claude-opus-5-5` ($4 / $20 per million input/output tokens): ~$0.08–0.15 per dense
   spread → roughly **$130–250 for all 1,605 scanned pages**. Start with 10–20 pages to measure real cost.
2. **Better source files.** A clean PDF (publisher e-book, or a flatbed scan at 300 dpi, one page per image) makes
   free Tesseract usable. For Maths, an English-medium edition avoids Hindi OCR entirely.
3. **Manual entry** of the chapters you are studying now, through the question editor.

### SSC CGL previous-year papers from the internet (Quant, Reasoning, English)

Because the scanned books can't be read reliably yet, Quant, Reasoning and English questions come from the public
[`ssc-all-exam`](https://github.com/akarohitmishra/ssc-all-exam) dataset (`subjectwise-db/SSC-CGL`): official SSC CGL
Tier-I (2019–2025) and Tier-II (2023–2026) papers, **SSC CGL only**, each question tagged with its paper, date, shift and
question number. Browse them in **CGL Papers** or practise them like any other question.

Imported: **18,990 questions from 250 papers** (Quant 6,290 · Reasoning 6,290 · English 6,410), 12,794 figures stored
locally (~176 MB). 1,334 English cloze/RC questions are UNRESOLVED (no passage); 70 keys disagree with their own
solution and ~130 have damaged maths formatting or a broken figure (NEEDS_REVIEW); 54 have no chapter yet.

How they are labelled (nothing is invented or "fixed" silently):
* text / options / answer / solution are **EXTERNAL**: the dataset was scraped from a commercial test-series site, so the
  answer key and solution are that site's, not checked against SSC's official key. Each question links to its raw file.
* **NEEDS_REVIEW** when the key contradicts the site's own solution, a figure link is broken, an option is empty, or
  the maths formatting was damaged in the scrape.
* **UNRESOLVED** for cloze-test and reading-comprehension questions: the dataset does not contain the passages, so
  they are kept for reference but left out of practice and mocks.
* Figures are downloaded once into your own storage (`ext/cgl/…`), so the bank doesn't depend on the third-party CDN.
* Formatting-only clean-up is applied (HTML tables → markdown tables, superscript spans → ², LaTeX grouping braces
  removed, `sqrt{3}` → √3). Wording, numbers, options and keys are never changed.

Re-import or refresh (idempotent; never overwrites a question you verified or edited):

```powershell
git clone --depth 1 --filter=blob:none --sparse https://github.com/akarohitmishra/ssc-all-exam .localdb\external\ssc-all-exam
cd .localdb\external\ssc-all-exam; git sparse-checkout set subjectwise-db/SSC-CGL all-exam/SSC-CGL; cd ..\..\..\worker
python -m ssc_worker import-cgl ..\.localdb\external\ssc-all-exam
```

For a deployed app, run the same command with the production `DATABASE_URL`/`DIRECT_URL` and `STORAGE_DRIVER=s3`
settings so the figures go to R2. The dataset has no licence file and its solutions are a commercial site's work:
keep the app private (`ALLOW_SIGNUP=false`) and don't commit or republish the data.

Other honest notes:
* Theory items (38) and patterns (67) are a curated starter set written for this app — marked *unverified* until you check them.
* Some GA text has PDF encoding damage (e.g. `â` where the book has `β`). It is shown as extracted; fix in the editor.
* Mock scores are **raw** scores. SSC's normalised marks depend on shift difficulty and cannot be computed here.

## 2. Architecture

```
Browser ── Next.js 16 app (Vercel) ── PostgreSQL (Neon) ── Object storage (Cloudflare R2 / any S3)
                                            ▲                         ▲
                                            └──── Python worker ──────┘   (your PC, a VPS, Docker…)
```

* **Web app** (`src/`): Next.js App Router, React 19, Tailwind v4, Prisma. Server Components read the DB directly;
  small route handlers serve the practice player, mock autosave, uploads, export/backup.
* **Database** (`prisma/schema.prisma`): shared content (subjects, chapters, questions, patterns, theory, source
  documents/pages, jobs) + per-user progress (attempts — one row per attempt, never overwritten — learning state,
  errors, notes, flashcards, mocks, planner). Postgres full-text search via generated `tsvector` columns.
* **Worker** (`worker/`): Python. A Postgres-backed job queue (`FOR UPDATE SKIP LOCKED`, heartbeats, retries, stale-job
  re-queue, cancellation). Pipeline: `probe → extract → parse → classify → dedupe`. Extraction is page-by-page and
  resumable; every page gets a status (`DONE / NEEDS_REVIEW / FAILED / SKIPPED`) and a rendered page image.
* **Why a separate worker?** OCR of a 500 MB scanned book takes hours and needs Tesseract/PyMuPDF — impossible inside
  Vercel's short serverless functions. The worker can run anywhere and only needs the DB + storage credentials.

### Verification model
Each question tracks five facets separately — text, options, answer, solution, source — with statuses
`MISSING · EXTRACTED · VERIFIED_PDF · EXTERNAL · GENERATED · VERIFIED · NEEDS_REVIEW · UNRESOLVED`.
The worker never overwrites a facet you verified or a solution you wrote. External URLs used to recover/verify
an item are stored on the question. Mocks only use questions with a trusted answer key.

### Revision engine (no AI)
Each attempt → grade 0–5 (correctness, guess, confidence, hint, speed vs target). Grade moves the question on a
configurable ladder (default 1-3-7-15-30-60 days) scaled by a personal ease factor; wrong → back to stage 0 and
red; guessed-correct → treated as not known; slow-correct → speed flag; repeated lapses shorten future intervals;
weak related pattern → sooner; daily load is balanced around your cap. Tested in `tests/srs.test.ts`.

## 3. Local setup (Windows, as used to build this)

Requirements: Node 20+ (built with 24), Python 3.11+ (built with 3.13), PostgreSQL 15+ binaries, Tesseract (optional).

```powershell
npm install
copy .env.example .env      # then edit .env
```

**Database.** Any Postgres works. A private cluster inside the project (what this repo was built with):

```powershell
& "C:\Program Files\PostgreSQL\18\bin\initdb.exe" -D .localdb\data -U postgres --auth=trust -E UTF8 --locale=C
& "C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe" -D .localdb\data -o "-p 5433" -l .localdb\pg.log start
& "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -h localhost -p 5433 -U postgres ssc
```

(`--auth=trust` is for a local-only dev cluster. Never expose it to a network.)

```powershell
npx prisma migrate deploy   # create tables
npm run db:seed             # chapters, starter patterns/theory, mock templates
npm run dev                 # http://localhost:3000 — the first account you create becomes OWNER
```

> Use `prisma migrate deploy`, not `migrate dev`, for existing databases: the `search` columns are hand-written
> SQL. For a new migration run `npx prisma migrate dev --create-only`, delete any lines that drop `search`, then deploy.

**Worker.**

```powershell
cd worker
python -m pip install --user -r requirements.txt
python -m ssc_worker register "..\SSC General Awareness Book.pdf" --subject GA --title "Kiran SSC General Awareness" --profile kiran_ga
python -m ssc_worker run      # processes the queue; or `once` to drain and exit; `status` to inspect
```

Tesseract (free OCR): `winget install UB-Mannheim.TesseractOCR`. For Hindi add `hin.traineddata` from
`tesseract-ocr/tessdata_best` into the tessdata folder and set `TESSDATA_PREFIX`.

Tests: `npm test` (scheduler, CSV) and `cd worker; python -m unittest discover -s tests` (parser).

## 4. Deploy (Vercel + Neon + Cloudflare R2)

1. **Push to GitHub** (PDFs and `.env` are gitignored — keep it that way; the books are copyrighted).
2. **Neon** (Postgres): create a project; copy the *pooled* connection string to `DATABASE_URL` and the *direct* one to `DIRECT_URL`.
3. **Cloudflare R2**: create a bucket and an API token (Object Read & Write). Set `STORAGE_DRIVER=s3`, `S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com`,
   `S3_REGION=auto`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`. Add a CORS rule so the browser can upload directly:
   `[{"AllowedOrigins":["https://YOUR-APP.vercel.app"],"AllowedMethods":["PUT","GET"],"AllowedHeaders":["content-type"],"MaxAgeSeconds":3600}]`
4. **Vercel**: import the repo, set the env vars from `.env.example` (`APP_URL` = your Vercel URL, `ALLOW_SIGNUP=false`
   after you have signed up). The build runs `vercel-build` = `prisma generate && prisma migrate deploy && next build`.
5. Seed once from your PC against the production DB: set `DATABASE_URL`/`DIRECT_URL` in your shell, `npm run db:seed`.
6. **Worker**: run it on your PC with the production env vars, or `docker build -t ssc-worker ./worker` and run the image on any VPS
   (`docker run -d --restart unless-stopped --env-file .env ssc-worker`). To move your local data up, use `pg_dump`/`pg_restore` (below).

### Costs (as of writing — check the providers' pages)
| Service | Free tier | When you pay |
|---|---|---|
| Vercel Hobby | free for personal, non-commercial use | Pro plan if you exceed limits / commercial use |
| Neon | free tier (~0.5 GB storage) — the GA bank uses well under that | bigger storage/compute |
| Cloudflare R2 | 10 GB storage free, no egress fees | above 10 GB (the 4 PDFs ≈ 1.26 GB + page images) |
| Resend (optional e-mail) | free tier | high volume |
| Claude API (optional) | none — pay per token | vision OCR / solution drafting; see estimate in §1 |
| Worker host | your own PC = free | a VPS is typically a few dollars/month |

## 5. Environment variables
See `.env.example` — every variable is documented there. Secrets live only in `.env` (gitignored) or the hosting dashboard.

## 6. Backup & restore
* **In-app:** Settings → *Download full backup* (JSON: attempts, progress, notes, cards, errors, plans, mocks, settings, and
  the owner's bank corrections). *Restore* merges by id and never deletes. CSV exports for attempts, progress, errors, bank.
* **Database level:** `pg_dump -Fc "$env:DIRECT_URL" -f ssc.dump` and `pg_restore --no-owner -d "<target url>" ssc.dump`.
  Neon also offers point-in-time restore.
* **Files:** page images can be regenerated by the worker; keep your original PDFs safe yourself.

## 7. Using external AI tools without the API
Settings → export *Question bank (JSON)*, give the unsolved items to any AI tool, and import a JSON array of
`{ "code", "solution", "shortMethod"?, "answer"? }` via Settings → Restore. Imported solutions are labelled
*AI-generated / unverified*, never overwrite your own or the book's, and a disagreement with the stored key is flagged for review.

## 8. Password reset
With `RESEND_API_KEY` + `MAIL_FROM`, reset links are e-mailed. Without them, run `npm run reset-link -- you@example.com`
on a machine that has the DB credentials; it prints a one-hour link.
