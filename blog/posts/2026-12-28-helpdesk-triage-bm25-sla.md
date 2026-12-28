---
title: Rules-first helpdesk triage with BM25 and SLA timers
seo_title: Helpdesk triage: rules-first classifier, BM25 KB search, SLA timers
summary: FastAPI intake, a rules-first 12-category classifier, BM25 knowledge-base suggestions, SLA breach-risk scoring and a monthly dashboard, on 400 synthetic tickets.
date: 2026-12-28
tags: FastAPI, BM25, IT Service Management, Python
---

**A rules-first helpdesk triage pipeline classifies tickets, suggests knowledge-base articles and tracks SLA clocks without calling an LLM.** The [Helpdesk AI Triage & SLA Analytics Bot](/work/helpdesk-triage/) does exactly that on 400 synthetic tickets — and 0 of 400 triaged tickets needed the LLM fallback.

## The pipeline in five steps

1. **Intake** — offline `.eml` folder or IMAP plus a FastAPI form; parses and normalises, dedupes thread replies, strips quoted text, records attachment metadata, flags suspicious attachments and detects reopens within 7 days.
2. **Classify** — a rules-first engine over 12 categories and 4 priorities; an optional local LLM fallback is wired in but disabled for this run.
3. **KB suggest** — a BM25 index returns the top-3 knowledge-base articles.
4. **SLA** — due times on a business calendar with breach-risk scoring; queue routing by service and user.
5. **Report** — JSONL store and event log, HTML dashboard, static monthly report, ServiceNow CSV and Jira dry-run payloads.

## What the numbers say

| Check | Result |
|---|---|
| Category accuracy (193-ticket test split) | 100% (macro-F1 1.000) |
| KB top-1 / top-3 | 98.5% / 100% |
| Priority accuracy | 70.5%, 100% within one level, 100% P1 recall |
| Median triage latency | 1.1 ms |
| March 2026 report (400 tickets) | 82.7% SLA compliance, 36 min median first response, 23.8 h median resolution, 8.9% reopen |
| Out-of-distribution sanity check | 15% on 40 OOD tickets |
| Hand-written sanity set | 90.3% on 31 tickets |
| Tests | 120 pytest tests passing |

The 15% OOD figure is the honest failure mode of a keyword classifier; it is reported next to the 100% split number rather than hidden.

## The limit

All metrics are on synthetic tickets and a hand-written sanity set from a rules-only run (`LLM_ENABLED=false`). No Ollama or real LLM was used; the numbers show pipeline correctness, not production accuracy. See the [case study](/work/helpdesk-triage/).

## References

- [FastAPI documentation](https://fastapi.tiangolo.com/)
- [Okapi BM25](https://en.wikipedia.org/wiki/Okapi_BM25)
- [rank_bm25](https://github.com/dorianbrown/rank_bm25)
- [ServiceNow documentation](https://docs.servicenow.com/)

Related: [offline readiness scoring with GRC-as-code](/blog/grc-as-code-offline-readiness/) and the [Helpdesk AI Triage case study](/work/helpdesk-triage/).
