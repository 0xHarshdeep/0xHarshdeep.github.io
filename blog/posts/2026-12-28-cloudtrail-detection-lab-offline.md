---
title: Testing 20 CloudTrail detections offline — a Terraform lab without an AWS bill
seo_title: Testing 20 CloudTrail detections offline — Terraform lab notes
summary: Seven Terraform modules, 20 CloudTrail rules in three query dialects and an IAM privilege-escalation analyzer — verified on a synthetic corpus with no AWS account.
date: 2026-12-28
tags: Cloud Security, AWS CloudTrail, IAM, Terraform, Detection Engineering
---

**A CloudTrail detection lab tests AWS attack rules against recorded or synthetic events instead of a live account.** The [Cloud Threat Detection Lab on AWS](/work/cloud-threat-lab/) does that with seven Terraform modules, 20 detection rules and an IAM privilege-escalation analyzer — all verified offline.

## Why offline first

Cloud attack testing normally means a real account, real spend and real risk. The lab is designed the other way around: Terraform defines a free-tier sandbox with a $5 budget alarm and a safety check that refuses mutating calls against the wrong account, while detection evaluation runs locally on a 56-record synthetic attack corpus.

## What lives in the lab

- **Infrastructure** — seven Terraform modules: `logging`, `iam-sandbox`, `s3-sandbox`, `network`, `detection-lambda`, `guardduty` and `budget`.
- **Detections** — 20 CloudTrail rules in `catalog.yaml`, each emitted as CloudWatch Logs Insights, Microsoft Sentinel KQL and Splunk SPL.
- **IAM analyzer** — reads `aws iam get-account-authorization-details` JSON and models 20 escalation primitives (P1–P20), wildcard policy matching, trust policies and PassRole plus service combinations.
- **Attack scripts** — Stratus Red Team, Pacu and manual CLI scenarios.

## The numbers on the synthetic corpus

| Check | Result |
|---|---|
| CloudTrail rules on attack records | 20/20 matched (56-record synthetic corpus) |
| CloudTrail rules on benign records | 0/20 matched (21 records) |
| IAM analyzer | 5 immediate admin paths across 7 principals (3 users, 4 roles, 1 group) |
| Tests | 17 passing — 8 analyzer, 3 normalizer, 6 detection |
| Terraform | `fmt` and `validate` passed on all seven modules offline |

## What an IAM path looks like

The analyzer reports paths such as `lab-role-mid → lab-role-admin` via P19 AssumeRole, and `lab-dev → lab-role-admin` in three hops. Each path carries the evidence (policy statement, principal, primitive) and a remediation hint. The fixture is a hand-written scrubbed mirror of the IAM module — not an account export.

## The limits, stated up front

No AWS account was connected: the Terraform was validated offline, not applied, and no live CloudTrail evidence was collected. Detection results come from a synthetic corpus. The analyzer fixture is a scrubbed mirror, not real account data. See the [case study](/work/cloud-threat-lab/) for the same limit in context.

## References

- [AWS CloudTrail User Guide](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html)
- [CloudTrail event reference](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference.html)
- [CloudWatch Logs Insights query syntax](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_QuerySyntax.html)
- [Terraform AWS provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [Rhino Security Labs: AWS IAM privilege escalation methods](https://rhinosecuritylabs.com/aws/aws-privilege-escalation-methods-mitigation/)
- [Stratus Red Team](https://github.com/DataDog/stratus-red-team) and [Pacu](https://github.com/RhinoSecurityLabs/pacu)

Related: [how the Sigma CI pipeline works](/blog/detection-as-code-sigma-ci-pipeline/) and the [Cloud Threat Detection Lab case study](/work/cloud-threat-lab/).
