"""Database helpers. The schema is owned by Prisma (prisma/schema.prisma);
the worker talks to the same tables with plain SQL."""
from __future__ import annotations

import json
import os
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone

import psycopg
from psycopg.rows import dict_row


def new_id() -> str:
    # Prisma uses cuid(); any unique string is valid. Prefix keeps them recognisable.
    return "w" + uuid.uuid4().hex[:24]


def now() -> datetime:
    return datetime.now(timezone.utc)


def _dsn() -> str:
    dsn = os.environ.get("DIRECT_URL") or os.environ.get("DATABASE_URL")
    if not dsn:
        raise SystemExit("DATABASE_URL (or DIRECT_URL) is not set")
    # psycopg does not understand Prisma-specific query params
    for p in ("pgbouncer=true", "connection_limit=1", "schema=public"):
        dsn = dsn.replace("&" + p, "").replace("?" + p + "&", "?").replace("?" + p, "")
    return dsn


def connect() -> psycopg.Connection:
    return psycopg.connect(_dsn(), row_factory=dict_row, autocommit=False)


@contextmanager
def tx(conn: psycopg.Connection):
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise


def jdump(v) -> str:
    return json.dumps(v, ensure_ascii=False)
