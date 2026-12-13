"""Object storage: local folder (development) or any S3-compatible bucket
(Cloudflare R2, Backblaze B2, AWS S3, MinIO). Mirrors src/lib/storage.ts."""
from __future__ import annotations

import os
import shutil
from pathlib import Path


class Storage:
    def __init__(self) -> None:
        self.driver = os.environ.get("STORAGE_DRIVER", "local")
        if self.driver == "s3":
            import boto3  # noqa: WPS433

            self.bucket = os.environ["S3_BUCKET"]
            self.s3 = boto3.client(
                "s3",
                endpoint_url=os.environ.get("S3_ENDPOINT") or None,
                region_name=os.environ.get("S3_REGION", "auto"),
                aws_access_key_id=os.environ["S3_ACCESS_KEY_ID"],
                aws_secret_access_key=os.environ["S3_SECRET_ACCESS_KEY"],
            )
        else:
            base = os.environ.get("LOCAL_STORAGE_DIR", "./.localdb/storage")
            self.root = Path(base).resolve()
            self.root.mkdir(parents=True, exist_ok=True)

    # -- local cache of large source files ---------------------------------
    def fetch_to_file(self, key: str, cache_dir: Path) -> Path:
        """Return a local path for the object (downloads once, then cached)."""
        if self.driver != "s3":
            return self.root / key
        cache_dir.mkdir(parents=True, exist_ok=True)
        dest = cache_dir / key.replace("/", "__")
        if not dest.exists():
            tmp = dest.with_suffix(".part")
            self.s3.download_file(self.bucket, key, str(tmp))
            tmp.replace(dest)
        return dest

    def put_bytes(self, key: str, data: bytes, content_type: str) -> None:
        if self.driver == "s3":
            self.s3.put_object(Bucket=self.bucket, Key=key, Body=data, ContentType=content_type)
        else:
            p = self.root / key
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(data)

    def put_file(self, key: str, path: Path, content_type: str) -> None:
        if self.driver == "s3":
            self.s3.upload_file(str(path), self.bucket, key, ExtraArgs={"ContentType": content_type})
        else:
            p = self.root / key
            p.parent.mkdir(parents=True, exist_ok=True)
            if p.resolve() != Path(path).resolve():
                shutil.copyfile(path, p)

    def exists(self, key: str) -> bool:
        if self.driver == "s3":
            try:
                self.s3.head_object(Bucket=self.bucket, Key=key)
                return True
            except Exception:  # noqa: BLE001
                return False
        return (self.root / key).exists()
