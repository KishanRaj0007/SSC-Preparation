"""SSC worker — background processing for PDF ingestion.

    python -m ssc_worker run                 # poll the job queue forever
    python -m ssc_worker once                # process queued jobs, then exit
    python -m ssc_worker register FILE --subject GA [--title ...] [--profile kiran_ga|generic] [--lang eng|hin+eng]
    python -m ssc_worker enqueue TYPE [--doc ID] [--params JSON]
    python -m ssc_worker status

Reliability: jobs are claimed with SELECT … FOR UPDATE SKIP LOCKED (never
processed twice), send heartbeats, are retried up to maxAttempts, and stale
RUNNING jobs (no heartbeat for 10 min) are re-queued. Extraction is page-level:
only pages not yet DONE are processed, so an interrupted job resumes.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import socket
import sys
import time
import traceback
from pathlib import Path

from .db import connect, jdump, new_id, now
from .storage import Storage

WORKER_ID = f"{socket.gethostname()}-{os.getpid()}"
CACHE = Path(os.environ.get("WORKER_CACHE_DIR", ".worker-cache"))
PIPELINE = {"probe": "extract", "extract": "parse", "parse": "classify", "classify": "dedupe"}


# ───────────────────────────── queue ─────────────────────────────

def enqueue(conn, jtype: str, doc_id: str | None, params: dict | None = None, total: int = 0) -> str:
    # do not queue a duplicate of an identical pending job
    row = conn.execute('SELECT id FROM "IngestJob" WHERE type=%s AND "documentId" IS NOT DISTINCT FROM %s '
                       "AND status IN ('QUEUED','RUNNING')", (jtype, doc_id)).fetchone()
    if row:
        return row["id"]
    jid = new_id()
    conn.execute('INSERT INTO "IngestJob"(id,"documentId",type,params,total,"updatedAt") VALUES (%s,%s,%s,%s::jsonb,%s,%s)',
                 (jid, doc_id, jtype, jdump(params or {}), total, now()))
    conn.commit()
    return jid


def requeue_stale(conn) -> None:
    conn.execute("""UPDATE "IngestJob" SET status='QUEUED', "lockedBy"=NULL, message='re-queued after stale heartbeat',
                    "updatedAt"=now() WHERE status='RUNNING' AND "heartbeatAt" < now() - interval '10 minutes'""")
    conn.commit()


def claim(conn):
    row = conn.execute("""SELECT * FROM "IngestJob" WHERE status='QUEUED' ORDER BY "createdAt"
                          FOR UPDATE SKIP LOCKED LIMIT 1""").fetchone()
    if not row:
        conn.commit()
        return None
    conn.execute("""UPDATE "IngestJob" SET status='RUNNING', "lockedBy"=%s, "lockedAt"=now(), "heartbeatAt"=now(),
                    "startedAt"=COALESCE("startedAt", now()), attempts=attempts+1, "updatedAt"=now() WHERE id=%s""",
                 (WORKER_ID, row["id"]))
    conn.commit()
    row["attempts"] += 1
    return row


class Ctx:
    def __init__(self, conn, job):
        self.conn, self.job = conn, job
        self.last_beat = 0.0

    def log(self, msg: str) -> None:
        line = time.strftime("%H:%M:%S ") + msg
        print(f"[{self.job['type']}] {msg}", flush=True)
        self.conn.execute('UPDATE "IngestJob" SET log = right(log || %s, 20000), message=%s, "updatedAt"=now() WHERE id=%s',
                          (line + "\n", msg[:500], self.job["id"]))
        self.conn.commit()

    def progress(self, done: int, total: int) -> None:
        if time.time() - self.last_beat < 2 and done < total:
            return
        self.last_beat = time.time()
        self.conn.execute('UPDATE "IngestJob" SET progress=%s, total=%s, "heartbeatAt"=now(), "updatedAt"=now() WHERE id=%s',
                          (done, total, self.job["id"]))
        self.conn.commit()
        st = self.conn.execute('SELECT status FROM "IngestJob" WHERE id=%s', (self.job["id"],)).fetchone()
        if st and st["status"] == "CANCELLED":
            raise KeyboardInterrupt("job cancelled")


def get_doc(conn, doc_id: str) -> dict:
    d = conn.execute('SELECT d.*, s.code AS subject FROM "SourceDocument" d JOIN "Subject" s ON s.id=d."subjectId" '
                     "WHERE d.id=%s", (doc_id,)).fetchone()
    if not d:
        raise RuntimeError(f"document {doc_id} not found")
    return d


def set_doc_status(conn, doc_id: str, status: str) -> None:
    conn.execute('UPDATE "SourceDocument" SET status=%s, "updatedAt"=now() WHERE id=%s', (status, doc_id))
    conn.commit()


def local_pdf(storage: Storage, doc: dict) -> Path:
    return storage.fetch_to_file(doc["storageKey"], CACHE)


# ───────────────────────────── jobs ─────────────────────────────

def job_probe(ctx: Ctx, storage: Storage) -> dict:
    import pymupdf

    doc = get_doc(ctx.conn, ctx.job["documentId"])
    path = local_pdf(storage, doc)
    pdf = pymupdf.open(path)
    n = pdf.page_count
    text_pages, img_pages = 0, 0
    sample = range(0, n, max(1, n // 60))
    for i in sample:
        pg = pdf[i]
        t = pg.get_text().strip()
        watermark_only = len(t) < 120
        text_pages += 0 if watermark_only else 1
        img_pages += 1 if pg.get_images() else 0
    ratio = text_pages / max(1, len(sample))
    kind = "text" if ratio > 0.8 else "scanned" if ratio < 0.1 else "mixed"
    toc = [[lvl, title, page] for lvl, title, page in pdf.get_toc()]
    profile = doc["parserProfile"]
    if profile == "auto":
        profile = "kiran_ga" if (doc["subject"] == "GA" and kind == "text" and toc) else "generic"
    analysis = {"kind": kind, "textRatio": round(ratio, 3), "sampled": len(sample), "imagesOnSampled": img_pages,
                "toc": toc, "metadata": pdf.metadata, "recommendedEngine": "text" if kind == "text" else "tesseract"}
    with ctx.conn.cursor() as cur:
        cur.execute('UPDATE "SourceDocument" SET "pageCount"=%s, kind=%s, analysis=%s::jsonb, "parserProfile"=%s, '
                    "status='PROCESSING', \"updatedAt\"=now() WHERE id=%s", (n, kind, jdump(analysis), profile, doc["id"]))
        cur.executemany('INSERT INTO "SourcePage"(id,"documentId","pageNo","updatedAt") VALUES (%s,%s,%s,now()) '
                        'ON CONFLICT ("documentId","pageNo") DO NOTHING', [(new_id(), doc["id"], i + 1) for i in range(n)])
    ctx.conn.commit()
    ctx.log(f"{n} pages, kind={kind} (text ratio {ratio:.2f}), {len(toc)} bookmarks, parser={profile}")
    return {"next_params": {"engine": analysis["recommendedEngine"]}}


def job_extract(ctx: Ctx, storage: Storage) -> dict:
    import pymupdf

    from . import ocr

    doc = get_doc(ctx.conn, ctx.job["documentId"])
    params = ctx.job["params"] or {}
    engine = params.get("engine") or ("text" if doc["kind"] == "text" else "tesseract")
    pages_filter = params.get("pages")  # optional [from, to]
    force = bool(params.get("force"))
    lang = params.get("lang") or doc["language"] or "eng"
    pdf = pymupdf.open(local_pdf(storage, doc))
    q = 'SELECT "pageNo" FROM "SourcePage" WHERE "documentId"=%s'
    args: list = [doc["id"]]
    if not force:
        q += " AND status NOT IN ('DONE','SKIPPED')"
    if pages_filter:
        q += ' AND "pageNo" BETWEEN %s AND %s'
        args += pages_filter
    if params.get("pageList"):  # explicit list from the web app's "retry failed pages"
        q += ' AND "pageNo" = ANY(%s)'
        args.append([int(x) for x in params["pageList"]])
    todo = [r["pageNo"] for r in ctx.conn.execute(q + ' ORDER BY "pageNo"', args).fetchall()]
    ctx.log(f"engine={engine}, {len(todo)} pages to process")
    failed = 0
    for i, pno in enumerate(todo):
        page = pdf[pno - 1]
        try:
            img_key = f"pages/{doc['id']}/{pno:05d}.jpg"
            if params.get("images", True) and (force or not storage.exists(img_key)):
                storage.put_bytes(img_key, ocr.preview_jpeg(page), "image/jpeg")
            conf, status = None, "DONE"
            if engine == "text":
                text, method = page.get_text(), "text"
                conf = 1.0
            elif engine == "hybrid":  # experimental per-page routing, see hybrid.py
                from . import hybrid

                text, method, conf, status = hybrid.extract_page(page, lang, storage, f"figures/{doc['id']}/{pno:05d}")
            elif engine == "claude":
                from . import ai

                data = ai.vision_page(ocr.preview_jpeg(page, 2400))
                text, method, conf = json.dumps(data, ensure_ascii=False), "ocr-claude", 0.9
            else:
                text, c = ocr.ocr_page(page, lang)
                method, conf = "ocr-tesseract", round(c / 100, 3)
                status = "DONE" if c >= 75 else "NEEDS_REVIEW"
            printed = None
            for ln in text.split("\n")[:4]:
                s = ln.strip()
                if 3 < len(s) < 20 and any(ch.isdigit() for ch in s) and ("–" in s or "-" in s or "/" in s):
                    printed = s
                    break
            ctx.conn.execute('''UPDATE "SourcePage" SET status=%s, method=%s, text=%s, confidence=%s, "imageKey"=%s,
                                "printedPage"=%s, attempts=attempts+1, error=NULL, "processedAt"=now(), "updatedAt"=now()
                                WHERE "documentId"=%s AND "pageNo"=%s''',
                             (status, method, text, conf, img_key, printed, doc["id"], pno))
        except KeyboardInterrupt:
            raise
        except Exception as e:  # noqa: BLE001 — page-level failure must not kill the job
            failed += 1
            ctx.conn.rollback()
            ctx.conn.execute('''UPDATE "SourcePage" SET status='FAILED', error=%s, attempts=attempts+1, "updatedAt"=now()
                                WHERE "documentId"=%s AND "pageNo"=%s''', (str(e)[:1000], doc["id"], pno))
            ctx.log(f"page {pno} failed: {e}")
        ctx.conn.commit()
        ctx.progress(i + 1, len(todo))
    ctx.log(f"extract finished: {len(todo) - failed} ok, {failed} failed")
    return {}


def job_parse(ctx: Ctx, storage: Storage) -> dict:
    doc = get_doc(ctx.conn, ctx.job["documentId"])
    from . import writer

    writer.PRODUCED.clear()
    rows = ctx.conn.execute('SELECT "pageNo", text, method, status FROM "SourcePage" WHERE "documentId"=%s',
                            (doc["id"],)).fetchall()
    if doc["parserProfile"] == "kiran_ga":
        from .parsers import kiran_ga

        stats = kiran_ga.parse(ctx.conn, doc, {r["pageNo"]: r["text"] or "" for r in rows}, ctx.log)
    else:
        from .parsers import generic

        stats = generic.parse(ctx.conn, doc, {r["pageNo"]: r for r in rows}, doc["subject"], ctx.log)
    removed = writer.remove_stale(ctx.conn, doc["id"])
    if removed:
        ctx.log(f"removed {removed} stale machine-extracted questions from earlier parse runs")
    ctx.conn.execute('''UPDATE "SourcePage" SET status='DONE', error=NULL WHERE "documentId"=%s AND status='NEEDS_REVIEW'
                        AND method='text' AND error LIKE 'missing%%' ''', (doc["id"],))
    # flag pages where question numbers are missing so they show up in the review queue
    for w in stats.get("warnings", []):
        m = re.search(r"\(page (\d+)\)", w)
        if m:
            ctx.conn.execute('''UPDATE "SourcePage" SET status='NEEDS_REVIEW', error=left(COALESCE(error || '; ','') || %s, 2000),
                                "updatedAt"=now() WHERE "documentId"=%s AND "pageNo"=%s''', (w, doc["id"], int(m.group(1))))
    # page-level question counts for the processing report
    ctx.conn.execute('''UPDATE "SourcePage" sp SET "questionsFound" = COALESCE(c.n,0) FROM (
                          SELECT "sourcePage" p, count(*) n FROM "Question" WHERE "documentId"=%s GROUP BY 1) c
                        WHERE sp."documentId"=%s AND sp."pageNo"=c.p''', (doc["id"], doc["id"]))
    pend = ctx.conn.execute("""SELECT count(*) n FROM "SourcePage" WHERE "documentId"=%s AND status IN ('PENDING','FAILED','NEEDS_REVIEW')""",
                            (doc["id"],)).fetchone()["n"]
    analysis = dict(doc["analysis"] or {})
    analysis["parse"] = {k: v for k, v in stats.items() if k != "warnings"}
    analysis["parseWarnings"] = stats.get("warnings", [])[:500]
    ctx.conn.execute('UPDATE "SourceDocument" SET analysis=%s::jsonb, status=%s, "updatedAt"=now() WHERE id=%s',
                     (jdump(analysis), "PARTIAL" if pend else "PROCESSED", doc["id"]))
    ctx.conn.commit()
    ctx.log(f"parse: {json.dumps({k: v for k, v in stats.items() if k != 'warnings'})}; {len(stats.get('warnings', []))} warnings")
    return {}


def job_classify(ctx: Ctx, storage: Storage) -> dict:
    from .analysis import classify

    subject = None
    if ctx.job["documentId"]:
        subject = get_doc(ctx.conn, ctx.job["documentId"])["subject"]
    classify(ctx.conn, (ctx.job["params"] or {}).get("subject") or subject, ctx.log)
    return {}


def job_dedupe(ctx: Ctx, storage: Storage) -> dict:
    from .analysis import dedupe

    dedupe(ctx.conn, ctx.log)
    return {}


def job_ai_solutions(ctx: Ctx, storage: Storage) -> dict:
    from . import ai

    params = ctx.job["params"] or {}
    limit = int(params.get("limit", 50))
    where = ["q.solution IS NULL", "q.\"duplicateOfId\" IS NULL"]
    args: list = []
    if params.get("subject"):
        where.append("s.code=%s")
        args.append(params["subject"])
    if params.get("chapterId"):
        where.append('q."chapterId"=%s')
        args.append(params["chapterId"])
    rows = ctx.conn.execute(f'''SELECT q.id, q.text, q.options, q."correctKey", s.name AS subject FROM "Question" q
                                JOIN "Subject" s ON s.id=q."subjectId" WHERE {" AND ".join(where)} LIMIT %s''',
                            (*args, limit)).fetchall()
    for i, r in enumerate(rows):
        try:
            out = ai.draft_solution(r["subject"], r["text"], r["options"], r["correctKey"])
            note = None
            ans_status = None
            if out.get("answer_check") == "disagrees" or (r["correctKey"] and out.get("answer") and out["answer"] != r["correctKey"]):
                note = f"AI solution disagrees with book key ({r['correctKey']} vs {out.get('answer')})"
                ans_status = "NEEDS_REVIEW"
            body = (f"**Concept:** {out.get('concept', '')}\n\n" if out.get("concept") else "") + (out.get("solution") or "")
            if out.get("traps"):
                body += f"\n\n**Traps:** {out['traps']}"
            ctx.conn.execute('''UPDATE "Question" SET solution=%s, "shortMethod"=%s, "solutionOrigin"='ai', "solutionStatus"='GENERATED',
                                "answerStatus"=COALESCE(%s, "answerStatus"), "reviewNote"=COALESCE(%s, "reviewNote"),
                                "correctKey"=COALESCE("correctKey", %s), "updatedAt"=now() WHERE id=%s AND solution IS NULL''',
                             (body, out.get("short_method"), ans_status, note, out.get("answer"), r["id"]))
            ctx.conn.commit()
        except Exception as e:  # noqa: BLE001
            ctx.conn.rollback()
            ctx.log(f"question {r['id']}: {e}")
        ctx.progress(i + 1, len(rows))
    return {}


HANDLERS = {"probe": job_probe, "extract": job_extract, "parse": job_parse, "classify": job_classify,
            "dedupe": job_dedupe, "ai_solutions": job_ai_solutions}


def run_job(conn, storage: Storage, job: dict) -> None:
    ctx = Ctx(conn, job)
    try:
        result = HANDLERS[job["type"]](ctx, storage)
        conn.execute("""UPDATE "IngestJob" SET status='DONE', "finishedAt"=now(), "lockedBy"=NULL, "updatedAt"=now(),
                        progress=GREATEST(progress,total) WHERE id=%s""", (job["id"],))
        conn.commit()
        nxt = PIPELINE.get(job["type"])
        if nxt and (job["params"] or {}).get("chain", True):
            params = {**(result or {}).get("next_params", {}), "chain": True}
            enqueue(conn, nxt, job["documentId"], params)
    except KeyboardInterrupt as e:
        conn.rollback()
        conn.execute("""UPDATE "IngestJob" SET status='CANCELLED', message=%s, "lockedBy"=NULL, "updatedAt"=now() WHERE id=%s""",
                     (str(e) or "interrupted", job["id"]))
        conn.commit()
        if str(e) != "job cancelled":
            raise
    except Exception as e:  # noqa: BLE001
        conn.rollback()
        tb = traceback.format_exc()
        print(tb, file=sys.stderr)
        retry = job["attempts"] < job["maxAttempts"]
        conn.execute("""UPDATE "IngestJob" SET status=%s, message=%s, log=right(log || %s, 20000), "lockedBy"=NULL,
                        "updatedAt"=now(), "finishedAt"=CASE WHEN %s THEN NULL ELSE now() END WHERE id=%s""",
                     ("QUEUED" if retry else "FAILED", str(e)[:500], "\n" + tb[-3000:], retry, job["id"]))
        if not retry and job["documentId"]:
            conn.execute("""UPDATE "SourceDocument" SET status='FAILED', "updatedAt"=now() WHERE id=%s""", (job["documentId"],))
        conn.commit()


def loop(forever: bool) -> None:
    storage = Storage()
    conn = connect()
    print(f"worker {WORKER_ID} started (storage={storage.driver})", flush=True)
    idle = 0
    while True:
        requeue_stale(conn)
        job = claim(conn)
        if job:
            idle = 0
            run_job(conn, storage, job)
            continue
        if not forever:
            break
        idle = min(idle + 1, 6)
        time.sleep(2 * idle)


# ───────────────────────────── CLI ─────────────────────────────

def cmd_register(a) -> None:
    from .writer import subject_id

    conn = connect()
    storage = Storage()
    path = Path(a.file)
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    sha = h.hexdigest()
    existing = conn.execute('SELECT id FROM "SourceDocument" WHERE sha256=%s', (sha,)).fetchone()
    if existing:
        print(f"already registered as {existing['id']}")
        if a.reprocess:
            print("queued:", enqueue(conn, "probe", existing["id"]))
        return
    sid = subject_id(conn, a.subject)
    doc_id = new_id()
    key = f"pdfs/{doc_id}/{path.name}"
    print(f"uploading {path.name} ({path.stat().st_size / 1e6:.0f} MB) to {storage.driver} storage…", flush=True)
    storage.put_file(key, path, "application/pdf")
    conn.execute('''INSERT INTO "SourceDocument"(id,"subjectId",title,"fileName","storageKey",sha256,"sizeBytes",language,
                    "parserProfile",status,"updatedAt") VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,'QUEUED',now())''',
                 (doc_id, sid, a.title or path.stem, path.name, key, sha, path.stat().st_size, a.lang, a.profile))
    conn.commit()
    print("document", doc_id, "job", enqueue(conn, "probe", doc_id))


def cmd_status(_a) -> None:
    conn = connect()
    for d in conn.execute('''SELECT d.id, d.title, d.status, d."pageCount", d.kind,
              (SELECT count(*) FROM "SourcePage" p WHERE p."documentId"=d.id AND p.status='DONE') done,
              (SELECT count(*) FROM "Question" q WHERE q."documentId"=d.id) qs FROM "SourceDocument" d''').fetchall():
        print(f"{d['id']}  {d['status']:<10} {d['kind'] or '?':<8} pages {d['done']}/{d['pageCount']}  questions {d['qs']}  {d['title']}")
    for j in conn.execute('SELECT id,type,status,progress,total,message FROM "IngestJob" ORDER BY "createdAt" DESC LIMIT 15').fetchall():
        print(f"  job {j['id']} {j['type']:<12} {j['status']:<9} {j['progress']}/{j['total']}  {j['message'] or ''}")


def cmd_import_cgl(a) -> None:
    from pathlib import Path

    from . import analysis, cgl_dataset

    conn = connect()
    log = lambda m: print(m, flush=True)  # noqa: E731
    subjects = [x.strip().upper() for x in a.subjects.split(",") if x.strip()]
    res = cgl_dataset.run_import(conn, Path(a.dataset), subjects, log, images=not a.no_images,
                                 cache=Path(os.environ.get("WORKER_CACHE_DIR", ".worker-cache")))
    for code in sorted({cgl_dataset.SUBJECTS[s] for s in subjects if s in cgl_dataset.SUBJECTS}):
        analysis.classify(conn, code, log)
    analysis.dedupe(conn, log)
    log("status (subject, text, answer): " + ", ".join(f"{k}={v}" for k, v in sorted(res["status"].items())))
    log("flags: " + json.dumps(dict(res["flags"].most_common()), ensure_ascii=False))
    log("no chapter: " + json.dumps({f"{k[0]}/{k[1]}": v for k, v in res["unmapped"].items()}, ensure_ascii=False))
    log(f"figures: {res['figures_ok']}/{res['figures']} stored locally")


def cmd_import_official(a) -> None:
    from pathlib import Path

    from . import analysis, official_pdf

    conn = connect()
    log = lambda m: print(m, flush=True)  # noqa: E731
    subjects = [x.strip().upper() for x in a.subjects.split(",") if x.strip()]
    official_pdf.run_import(conn, Path(a.folder), subjects, log, dry_run=a.dry_run)
    if not a.dry_run:
        for code in subjects:
            analysis.classify(conn, code, log)
        analysis.dedupe(conn, log)


def main() -> None:
    p = argparse.ArgumentParser(prog="ssc_worker")
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("run")
    sub.add_parser("once")
    sub.add_parser("status")
    r = sub.add_parser("register")
    r.add_argument("file")
    r.add_argument("--subject", required=True, choices=["MATH", "ENGLISH", "GA", "REASONING"])
    r.add_argument("--title")
    r.add_argument("--profile", default="auto")
    r.add_argument("--lang", default="eng")
    r.add_argument("--reprocess", action="store_true")
    ic = sub.add_parser("import-cgl", help="import SSC CGL PYQs from a local clone of the ssc-all-exam dataset")
    ic.add_argument("dataset", help="path to the cloned ssc-all-exam repository")
    ic.add_argument("--subjects", default="MATH,REAS,ENG", help="dataset subject codes: MATH, REAS, ENG, COMPUTER")
    ic.add_argument("--no-images", action="store_true", help="skip downloading figures (keeps remote links)")
    io = sub.add_parser("import-official", help="import SSC CGL Tier-I 'Official Paper' PDFs (one per shift) from a folder")
    io.add_argument("folder")
    io.add_argument("--subjects", default="GA", help="app subject codes to import: GA, REASONING, MATH, ENGLISH")
    io.add_argument("--dry-run", action="store_true")
    e = sub.add_parser("enqueue")
    e.add_argument("type", choices=list(HANDLERS))
    e.add_argument("--doc")
    e.add_argument("--params", default="{}")
    a = p.parse_args()
    if a.cmd == "run":
        loop(True)
    elif a.cmd == "once":
        loop(False)
    elif a.cmd == "status":
        cmd_status(a)
    elif a.cmd == "register":
        cmd_register(a)
    elif a.cmd == "import-cgl":
        cmd_import_cgl(a)
    elif a.cmd == "import-official":
        cmd_import_official(a)
    elif a.cmd == "enqueue":
        conn = connect()
        print(enqueue(conn, a.type, a.doc, json.loads(a.params)))


if __name__ == "__main__":
    main()
