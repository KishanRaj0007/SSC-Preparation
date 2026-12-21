"""Helpers shared by the sub-pattern taxonomies of Reasoning, English, GA and Computer.

Rule syntax is the worker's (any / all / none, "re:" = regex on lower-cased question text + options JSON);
`first`, `wide` and `fallback` are explained in worker/ssc_worker/analysis.py (class Ranker).
"""
from __future__ import annotations


def rx(s: str) -> str:
    # the worker lower-cases every rule, which would turn \\W into \\w
    return "re:" + s.replace(r"\W", r"[^\w]").replace(r"\S", r"[^\s]").replace(r"\D", r"[^\d]")


class Tax:
    def __init__(self, subject: str):
        self.subject, self.chapters = subject, []

    def chapter(self, slug, parent, pats):
        """parent: slug of an existing broad pattern, or (slug, name, description, approach) to create one."""
        old = isinstance(parent, str)
        self.chapters.append({"slug": slug, "parent": parent if old else None,
                              "parentNew": None if old else list(parent), "patterns": pats})


def S(slug, name, any_=None, all_=None, none=None, first=False, wide=False, last=False, parent=None, d="", a=""):
    def lst(v):
        return [rx(v)] if isinstance(v, str) else [rx(x) for x in v]
    rules = {}
    if any_: rules["any"] = lst(any_)
    if all_: rules["all"] = lst(all_)
    if none: rules["none"] = lst(none)
    if first: rules["first"] = True
    if wide: rules["wide"] = True
    if last: rules["fallback"] = True
    if last and not any_ and not all_: rules["any"] = ["re:^"]
    out = {"slug": slug, "name": name, "rules": rules, "description": d, "approach": a}
    if parent: out["parent"] = parent
    return out
