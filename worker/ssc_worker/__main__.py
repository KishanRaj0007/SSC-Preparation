"""Entry point: loads .env files, prepares the Postgres driver, runs the CLI."""
import os
import sys
from pathlib import Path


def _load_env() -> None:
    here = Path(__file__).resolve().parent.parent
    for f in (here / ".env", here.parent / ".env"):
        if f.exists():
            for line in f.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))
    lsd = os.environ.get("LOCAL_STORAGE_DIR")
    if lsd and not Path(lsd).is_absolute():
        os.environ["LOCAL_STORAGE_DIR"] = str((here.parent / lsd).resolve())
    os.environ.setdefault("WORKER_CACHE_DIR", str(here / ".worker-cache"))


def _windows_libpq() -> None:
    # Some Windows machines (Smart App Control) block psycopg's bundled DLLs.
    # Fall back to the pure-Python driver + the libpq shipped with PostgreSQL.
    if os.name != "nt":
        return
    try:
        import psycopg  # noqa: F401
        return
    except ImportError:
        pass
    for base in sorted(Path(r"C:\Program Files\PostgreSQL").glob("*/bin"), reverse=True):
        os.environ["PATH"] = str(base) + os.pathsep + os.environ["PATH"]
        os.add_dll_directory(str(base))
        break
    os.environ["PSYCOPG_IMPL"] = "python"
    for m in [m for m in sys.modules if m.startswith("psycopg")]:
        del sys.modules[m]


_load_env()
_windows_libpq()
os.environ.setdefault("PYTHONIOENCODING", "utf-8")
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

from .main import main  # noqa: E402

main()
