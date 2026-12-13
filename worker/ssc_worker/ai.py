"""Optional Claude integration (only used when ANTHROPIC_API_KEY or an
`ant auth login` profile is available AND a job explicitly asks for it).

* vision_page(): read one page image and return structured questions/answers.
  Far more accurate than Tesseract on the photographed Kiran pages.
* draft_solution(): write a solution for a question that has none.

Everything produced here is stored with status GENERATED / EXTRACTED-by-AI
and must be verified — it is never marked verified automatically.
"""
from __future__ import annotations

import base64
import json
import os

MODEL = os.environ.get("ANTHROPIC_MODEL", "claude-opus-5-5")


def available() -> bool:
    try:
        import anthropic  # noqa: F401
    except ImportError:
        return False
    return True


def _client():
    import anthropic

    return anthropic.Anthropic()  # resolves ANTHROPIC_API_KEY or an `ant auth login` profile


def _text(resp) -> str:
    if resp.stop_reason == "refusal":
        raise RuntimeError("model declined the request")
    return "".join(b.text for b in resp.content if b.type == "text")


def _json(s: str):
    s = s.strip()
    if s.startswith("```"):
        s = s.split("\n", 1)[1].rsplit("```", 1)[0]
    return json.loads(s)


PAGE_PROMPT = """You are transcribing ONE page image from an Indian SSC exam PYQ book (Kiran publication).
It may be a photo of a two-page spread, rotated, in English or Hindi. Transcribe exactly what is printed — never
invent, complete or correct content. If something is unreadable write "[illegible]".

Return ONLY JSON:
{"chapter": string|null, "section": string|null,
 "questions": [{"number": int, "text": str, "options": [{"key":"1","text":str},...], "exam": str|null,
                "has_figure": bool}],
 "answers": [{"number": int, "key": "1"|"2"|"3"|"4"|null, "explanation": str|null}],
 "notes": str}
Use LaTeX ($...$) for mathematical expressions. "answers" covers answer keys or worked solutions printed on the page.
Keep the printed numbering. Include partial questions cut off at page edges with "notes" explaining."""


def vision_page(jpeg: bytes) -> dict:
    client = _client()
    resp = client.beta.messages.create(
        model=MODEL,
        max_tokens=16000,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        output_config={"effort": "medium"},
        messages=[{"role": "user", "content": [
            {"type": "image", "source": {"type": "base64", "media_type": "image/jpeg",
                                         "data": base64.b64encode(jpeg).decode()}},
            {"type": "text", "text": PAGE_PROMPT},
        ]}],
    )
    return _json(_text(resp))


SOLUTION_PROMPT = """Write an exam-oriented solution for this SSC CGL PYQ ({subject}).
Question: {text}
Options: {options}
Book answer key: {key}

Rules: be correct first. If the book key looks wrong, say so explicitly in "answer_check".
Return ONLY JSON: {{"answer": "1"|"2"|"3"|"4"|null, "answer_check": "agrees"|"disagrees"|"unsure",
"concept": str, "solution": str (markdown, step by step, LaTeX for maths), "short_method": str|null,
"traps": str|null}}"""


def draft_solution(subject: str, text: str, options: list[dict], key: str | None) -> dict:
    client = _client()
    with client.beta.messages.stream(
        model=MODEL,
        max_tokens=16000,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        output_config={"effort": "high"},
        messages=[{"role": "user", "content": SOLUTION_PROMPT.format(
            subject=subject, text=text, options=json.dumps(options, ensure_ascii=False), key=key or "unknown")}],
    ) as stream:
        resp = stream.get_final_message()
    return _json(_text(resp))
