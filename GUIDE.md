# Running CGL Prep OS on this PC

Everything runs locally on your PC: the web app, the PostgreSQL database and the stored files. Nothing goes to the
internet unless you deploy it (see README §4).

## 1. Start it (every day)

Open **PowerShell** in the project folder (`C:\Users\KISHAN RAJ\Desktop\laog`) and run:

```powershell
npm run local
```

That starts the database (if it isn't already running) and the app. Open **http://localhost:3000** and log in.
Press `Ctrl+C` in that window to stop the app. The database keeps running in the background. That's fine, and
it stops by itself when Windows shuts down.

Other commands:

| What | Command |
|---|---|
| Start only the database | `npm run db:start` |
| Stop the database | `npm run db:stop` |
| Database running? | `powershell -ExecutionPolicy Bypass -File scripts\db.ps1 status` |
| Back up everything in the database | `npm run db:backup` → `backups\ssc-YYYYMMDD-HHMM.dump` |
| Check a backup restores completely (uses a scratch copy, live data untouched) | `powershell -ExecutionPolicy Bypass -File scripts\db.ps1 verify` |
| Restore a backup (replaces the current data; asks you to type YES) | `powershell -ExecutionPolicy Bypass -File scripts\db.ps1 restore backups\<file>.dump` |
| Browse tables in a GUI | `npm run db:studio` (Prisma Studio, http://localhost:5555) |
| Faster production build | `npm run build` then `npm start` |

If `npm run local` says *port 3000 is in use*, the app is already running in another window. Use that one or close it.

### Accounts
The first account created became the **owner** (can edit the question bank, verify items, edit theory). Sign-up is
currently open (`ALLOW_SIGNUP="true"` in `.env`). Set it to `"false"` once you have your account.
Forgot your password? With no e-mail service configured, run `npm run reset-link -- you@example.com` and open the link it prints.

## 2. Where your data is stored

| What | Where | Size now |
|---|---|---|
| **Database** (questions, solutions, patterns, theory, your attempts, revision schedule, notes, flashcards, mocks, planner, settings) | `.localdb\data`, a PostgreSQL 18 database cluster on port **5433**, database name **`ssc`** | ~1.1 GB on disk (258 MB of data) |
| Database log | `.localdb\pg.log` | |
| Page images of the GA book, uploaded PDFs | `.localdb\storage\pages`, `.localdb\storage\pdfs` | ~455 MB |
| Figures of the CGL papers | `.localdb\storage\ext\cgl` | ~176 MB |
| Downloaded CGL dataset (source of the Quant/Reasoning/English PYQs) | `.localdb\external\ssc-all-exam` | ~136 MB |
| Database backups you make | `backups\` | |
| Settings & connection string | `.env` (secret, never committed) | |
| Your original PDFs | project folder root (never committed) | |

**How it works.** PostgreSQL is the program installed at `C:\Program Files\PostgreSQL\18`. This project runs its
*own private copy* of the database server out of `.localdb\data`, on port 5433, so it doesn't interfere with any
other PostgreSQL on the PC. It accepts connections from this computer only (`localhost`), without a password
(`trust` mode). That is fine for a single PC but must never be exposed to a network. The app reads the address
from `.env`:

```
DATABASE_URL="postgresql://postgres@localhost:5433/ssc"
STORAGE_DRIVER="local"
LOCAL_STORAGE_DIR="./.localdb/storage"
```

The table layout is defined in `prisma/schema.prisma` and created by the migrations in `prisma/migrations`.
Main tables: `Question` (text, options, answer, solution, five verification statuses, exam/paper reference,
source page or external link), `Subject`/`Chapter`/`Pattern`/`TheoryItem`, `SourceDocument`/`SourcePage`
(PDFs and their pages), and per-user data: `Attempt` (one row per attempt, never overwritten),
`QuestionState` (red/yellow/green, next revision date), `ErrorEntry`, `Note`, `Flashcard`, `MockAttempt`,
`PracticeSession`, `PlanTask`, `StudyLog`.

Look inside with `npm run db:studio`, or with SQL:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -h localhost -p 5433 -U postgres -d ssc
```

### What is NOT on GitHub (and why)
GitHub holds only the **code**. The database, page images, figures, PDFs, `.env` and backups stay on this PC:
they are large, they contain your personal progress, and the books and dataset are copyrighted.
### Automatic daily backup
A Windows scheduled task, **"SSC Prep daily backup"**, runs every day at **21:00**. If the PC is off then, it runs
as soon as the PC is on again. It writes `backups\ssc-YYYYMMDD-HHMM.dump` and keeps the newest **14** dumps. If the
database isn't running, the task starts it for the backup and stops it again.

* A `.dump` holds the **whole database**: the question bank and all your progress (attempts, revision schedule,
  mocks, errors, notes, flashcards, planner, settings, account). It does **not** hold the picture files in
  `.localdb\storage`.
* Restoring was tested on 13 Dec 2026: all 29 tables came back with identical row counts. Re-check any time with
  `scripts\db.ps1 verify`.
* See the task in *Task Scheduler → Task Scheduler Library*. Change the time with
  `scripts\db.ps1 schedule -At 07:30`; remove it with `scripts\db.ps1 unschedule`.

**Off-PC copy (needed if the PC dies).** The `backups\` folder is on the same disk as everything else. Install
Google Drive for desktop or OneDrive, then point the task at a synced folder:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\db.ps1 schedule -CopyTo "G:\My Drive\SSC-backup"
```

Each day it then also copies the newest dump to `<folder>\backups` and any new picture files to
`<folder>\storage` (it never deletes anything there). With the code on GitHub plus that folder, everything can be
rebuilt (section 3). In-app, *Settings → Download full backup* exports your personal progress only, as JSON.

**JSON backup vs `.dump`: they are not the same.** The `.dump` is the whole database (question bank + everyone's
progress) and is restored with `scripts\db.ps1 restore`. The JSON file is only *your* progress (attempts, revision
schedule, mocks, errors, notes, cards, theory, planner, settings); it is small, readable, and restored inside the app
(*Settings → Backup → Restore*) with a **dry run** first, section-by-section ticks and a **Protect verified records**
option. Keep both.

### Google Drive backup (free, optional)
Uploads a backup to a folder **"CGL Prep OS backups"** in your Google Drive and keeps the newest 14 there. The app uses
only the `drive.file` permission, so it can see the files it made and nothing else in your Drive. It costs nothing.

1. Go to <https://console.cloud.google.com/>, create a project (any name), then *APIs & Services → Library* and
   enable **Google Drive API**.
2. *APIs & Services → OAuth consent screen*: User type **External**, fill in the app name and your e-mail, add the
   scope `.../auth/drive.file`. Under *Audience/Publishing status* click **Publish app** (otherwise Google expires
   the connection every 7 days). Google shows an "unverified app" warning when you connect: it is your own app,
   click *Advanced → Go to …*.
3. *APIs & Services → Credentials → Create credentials → OAuth client ID*, type **Web application**, authorised
   redirect URI `http://localhost:3000/api/drive/callback`.
4. Put the client ID and secret in `.env` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, and add
   `INTEGRATION_KEY` (any random 24+ characters; the command is in `.env.example`). Restart `npm run local`.
5. In the app: *Settings → Backup → Connect Google Drive*, allow access, and switch **Daily Drive backup** on.
   *Back up now* tests it at once. The status line shows the last backup, like WhatsApp's chat backup.

The 21:00 Windows task then uploads your JSON backup and, if *Also upload the database dump* is on, the `.dump`
file too. If the PC was off at 21:00, it runs when the PC is next on. If you change `INTEGRATION_KEY` or Google
revokes access, the status line says so: click *Connect Google Drive* again.

## 3. Setting it up on another PC (from GitHub)

1. Install Node.js 20+, Python 3.11+, PostgreSQL 15+ (and optionally Tesseract OCR).
2. `git clone https://github.com/KishanRaj0007/SSC-Preparation.git` then `cd SSC-Preparation`, then `npm install`.
3. `copy .env.example .env` and set `DATABASE_URL` / `DIRECT_URL` to `postgresql://postgres@localhost:5433/ssc`.
4. Create the database (README §3: `initdb`, `pg_ctl start`, `createdb ssc`).
5. **Either** restore your data: `npx prisma migrate deploy`, then `scripts\db.ps1 restore <your .dump>`, and copy
   your backed-up `storage` folder to `.localdb\storage`,
   **or** start fresh: `npx prisma migrate deploy`, `npm run db:seed`, then re-import with the worker
   (README §1 and §3: GA book from the PDF, CGL papers with `python -m ssc_worker import-cgl`).
6. `npm run local`.

## 4. Troubleshooting
* **"Can't reach database server at localhost:5433"**: the database isn't running. Run `npm run db:start`.
* **Database won't start**: read the end of `.localdb\pg.log`. If it says another server is running, run `npm run db:stop`
  first. If Windows was shut down hard, starting again normally recovers automatically.
* **Scripts blocked by execution policy**: use the `npm run …` commands above (they pass `-ExecutionPolicy Bypass`).
* **Python worker can't load psycopg** (Smart App Control): the worker falls back automatically to the PostgreSQL
  client library. Always run it as `python -m ssc_worker …` from the `worker` folder.
