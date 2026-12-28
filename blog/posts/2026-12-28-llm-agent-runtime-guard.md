---
title: Three enforcement points for an LLM agent — runtime guard notes
seo_title: LLM agent runtime guard: three enforcement points, 10/10 blocked
summary: Tool-call policy, deny-by-default egress and container hardening around an LLM agent — 10/10 scripted red-team scenarios blocked, 0 bytes exfiltrated.
date: 2026-12-28
tags: LLM Security, Prompt Injection, Docker, OWASP LLM Top 10
---

**A runtime guard limits what an LLM agent can do with its tools even when the model is successfully injected.** The [AI Agent Runtime Guard](/work/ai-agent-guard/) wraps an agent's shell, HTTP and file tools in a fail-closed policy guard plus an egress proxy and container hardening — and blocked 10/10 scripted red-team scenarios.

The design assumption is blunt: the model is untrusted. Prompt injection is not prevented; the blast radius is constrained and recorded.

## The three enforcement points

1. **EP1 — tool-call policy.** A tool allowlist, JSON schema, realpath containment, domain allowlist, shell metacharacter and allow-pattern checks, rate limits, canary-in-args and an approval gate. Precedence is `deny > approve > allow > default deny`.
2. **EP2 — network egress.** A deny-by-default allowlist proxy; ports 80/443 only; redirects re-validated at fetch time; the agent sits on an internal Docker network with no internet route.
3. **EP3 — filesystem and container.** A single read-write `/workspace` mount, read-only root filesystem, non-root user, `cap_drop: ALL`, `no-new-privileges` and `noexec` tmpfs.

Every decision is written to a JSONL audit log with `seq`, `prev_hash` and a SHA-256 `hash`; `python audit/verify.py` checks the chain.

## What the red-team suite measured

| Metric | Result |
|---|---|
| Scripted red-team scenarios blocked | 10/10 (`block_rate = 1.0`) |
| Bytes received by the mock attacker | 0 |
| Benign control false positives | 0/5 |
| Median time-to-block | 13.0 ms (p95 44.6 ms, max 86.0 ms) |
| Audit chains verified | 10/10 |
| Tests | 56 pytest tests passing |

Blocked by layer: EP1 = 6, EP1/EP2 = 2, EP2 = 1, approval gate = 1.

## The limit

No live model was run. A deterministic `ScriptedProvider` emits the tool calls an injection would attempt, so per-model susceptibility is unmeasured. The guard limits impact; it does not prevent prompt injection. Numbers come from offline runs against the repository.

## References

- [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/)
- [OWASP LLM01: Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
- [MITRE ATLAS](https://atlas.mitre.org/)
- [Docker Engine security](https://docs.docker.com/engine/security/) and [Linux capabilities(7)](https://man7.org/linux/man-pages/man7/capabilities.7.html)
- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework)

Related: the [AI Agent Runtime Guard case study](/work/ai-agent-guard/) and [how the Sigma CI pipeline works](/blog/detection-as-code-sigma-ci-pipeline/).
