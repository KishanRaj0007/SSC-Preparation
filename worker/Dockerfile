# Background worker for PDF ingestion (OCR, parsing, classification, dedupe).
# Runs anywhere that can keep a process alive: a home PC, a small VPS, Railway, Fly.io, Render…
#   docker build -t ssc-worker ./worker
#   docker run -d --restart unless-stopped --env-file .env ssc-worker
FROM python:3.13-slim

# Tesseract with English + Hindi language data (Hindi is needed for the Hindi-medium Maths book)
RUN apt-get update \
 && apt-get install -y --no-install-recommends tesseract-ocr tesseract-ocr-eng tesseract-ocr-hin libpq5 \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY ssc_worker ./ssc_worker

ENV PYTHONUNBUFFERED=1 WORKER_CACHE_DIR=/tmp/ssc-cache
CMD ["python", "-m", "ssc_worker", "run"]
