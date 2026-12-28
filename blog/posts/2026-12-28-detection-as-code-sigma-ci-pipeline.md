---
title: How the detection-as-code CI pipeline works — Sigma to SPL, KQL and EQL
seo_title: Detection-as-code CI pipeline: Sigma to SPL, KQL and EQL
summary: Validation, conversion, offline evaluation and a coverage gate on every push — the exact five stages behind an 84-rule Sigma library.
date: 2026-12-28
tags: Detection Engineering, Sigma, CI/CD, MITRE ATT&CK
---

**Detection-as-code is the practice of keeping detection rules as versioned source with tests, conversions and CI gates.** This post walks through the pipeline behind the [Detection-as-Code project](/work/detection-as-code/): 84 Sigma rules, 84 positive and 84 negative fixtures, and 252 queries generated for Splunk SPL, Microsoft Sentinel KQL and Elastic EQL.

The whole pipeline is offline. You do not need a live SIEM to know that a rule validates, converts and matches its fixtures — you need a gate that fails when it does not.

## The five gates on every push

1. **Validate** — metadata lint checks UUID, tags and required fields, then `sigma check` validates every rule.
2. **Convert** — custom pySigma pipelines feed `sigma-cli` and emit each rule as SPL, KQL and EQL.
3. **Evaluate** — `dettest`, a custom offline evaluator, runs every rule against its positive and negative fixture.
4. **Coverage** — ATT&CK tags produce a coverage map; a deliberate scope file records gaps.
5. **Gate** — generated reports are checked for staleness; a stale or missing fixture fails CI.

## What each stage proved on the current library

| Stage | Result |
|---|---|
| Sigma rules | 84 across Windows/Sysmon, Linux auditd, AWS CloudTrail, Zeek and identity |
| Fixtures | 84 positive + 84 negative; 191 fixture events |
| Evaluation | 97/97 positive events matched, 0/94 negative events matched |
| Conversions | 84/84 SPL, 84/84 KQL, 84/84 EQL — 252 query files |
| Coverage | 59 MITRE ATT&CK techniques across 13 tactics; 44 rules mapped to 47 Atomic Red Team tests |
| CI | green in 3m13s on ubuntu-latest (commit `67ce517`) |

The gate is the point. A rule without a fixture does not reach `main`, and a conversion that breaks stops the pull request in three minutes instead of surfacing as a blind spot later.

## Why an offline evaluator instead of just YARA-like grep

Sigma rules are trees of selections, modifiers and filters. A naive evaluator silently ignores unsupported features and gives false confidence: the rule "passes" because the evaluator did not understand the condition. `dettest` is written to fail loudly on unsupported modifiers and field mappings so the test means what it claims.

## What this pipeline does and does not cover

The queries were reviewed for correctness but **not executed against live Splunk, Microsoft Sentinel or Elastic**; the Atomic Red Team mapping is a mapping, not an execution log. All numbers are measured offline from the repository. That limit is stated on the [case study](/work/detection-as-code/) as well.

## References

- [Sigma rule specification](https://github.com/SigmaHQ/sigma-specification) — the open format for detection rules
- [sigma-cli](https://github.com/SigmaHQ/sigma-cli) and [pySigma](https://github.com/SigmaHQ/pySigma) — conversion tooling
- [MITRE ATT&CK](https://attack.mitre.org/) — technique taxonomy
- [Atomic Red Team](https://github.com/redcanaryco/atomic-red-team) — test mapping source

Related: [testing 20 CloudTrail detections offline](/blog/cloudtrail-detection-lab-offline/) and the [Detection-as-Code case study](/work/detection-as-code/).
