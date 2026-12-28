---
title: Offline readiness scoring with GRC-as-code — ISO 27001, SOC 2, DPDP and CSF
seo_title: GRC-as-code: offline readiness across ISO 27001, SOC 2, DPDP, CSF
summary: 112 YAML controls, 36 cross-framework mappings and 57 check functions that turn compliance evidence into dated HTML gap reports and snapshot diffs.
date: 2026-12-28
tags: GRC, ISO 27001, SOC 2, NIST CSF, DPDP
---

**GRC-as-code turns governance, risk and compliance controls into versioned YAML evaluated by deterministic checks.** The [GRC-as-Code](/work/grc-as-code/) project carries 112 controls across ISO/IEC 27001:2022, SOC 2 TSC, India DPDP Act 2023 and NIST CSF 2.0, 36 cross-framework mappings and 57 check functions that write dated HTML gap reports with snapshot diffs.

It is a readiness and gap-assessment tool — not an audit or certification.

## Why YAML controls

Different frameworks ask the same question in different words. Writing each control once as YAML with a stable ID, an owner, a severity weight and a check reference lets one evidence fact satisfy several frameworks through explicit mappings.

## The catalogue in numbers

| Item | Count |
|---|---|
| Controls | 112 — ISO/IEC 27001:2022 (55), SOC 2 TSC (25), India DPDP Act 2023 (15), NIST CSF 2.0 (17) |
| Automation | 56 automated, 56 manual-evidence |
| Cross-framework mappings | 36 |
| Connectors | 9 read-only |
| Check functions | 57 implemented (32 referenced by the catalogue) |
| Tests | 111 pytest tests passing |

## Scoring on the two fixtures

| Fixture | Weighted score | Notes |
|---|---|---|
| Demo (deliberately misconfigured) | 36% (59/165) | 21 pass, 4 partial, 31 fail, 56 n/a; 5 critical and 26 high gaps |
| Clean | 100% (161/161) | all applicable controls pass |

Per-framework on the demo profile: ISO/IEC 27001:2022 42%, SOC 2 TSC 29%, India DPDP Act 2023 25%, NIST CSF 2.0 30%.

## The limit

Every number comes from clearly labelled offline fixture evidence. No live AWS, GitHub, Google Workspace or Microsoft 365 account was connected; the output is not an audit, certification or legal advice. See the [case study](/work/grc-as-code/) for the same limit.

## References

- [ISO/IEC 27001:2022](https://www.iso.org/standard/27001)
- [NIST Cybersecurity Framework 2.0](https://www.nist.gov/cyberframework) and [CSWP 29](https://csrc.nist.gov/pubs/cswp/29/the-nist-cybersecurity-framework-csf-20/final)
- [AICPA SOC 2 Trust Services Criteria](https://www.aicpa-cima.com/topic/audit-assurance/audit-and-assurance-greater-than-soc-2)
- [India DPDP Act 2023 (MeitY)](https://www.meity.gov.in/data-protection-framework)

Related: [rules-first helpdesk triage with BM25 and SLA timers](/blog/helpdesk-triage-bm25-sla/) and the [GRC-as-Code case study](/work/grc-as-code/).
