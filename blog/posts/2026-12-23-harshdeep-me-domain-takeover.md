---
title: I gave my portfolio its own domain — and hit a stale GitHub Pages takeover
seo_title: Stale GitHub Pages takeover on a new domain — Harshdeep Singh
summary: The free .me domain was the easy part. The hard part was a 2021 portfolio still answering at my new domain — and the TXT record that evicted it.
date: 2026-12-23
tags: GitHub Pages, DNS, Security, Building in public
---

I moved my portfolio to `https://harshdeep.me` this week. The site itself is still plain HTML, CSS and JavaScript with no build step and no trackers. The interesting part was everything around it: claiming a free `.me` domain through the GitHub Student Developer Pack, pointing it at GitHub Pages, and finding out that a completely different portfolio was already being served on my new domain.

This is the full sequence, including the failure.

## The setup

- Portfolio repo: static files on `main`, deployed by GitHub Pages.
- Domain: `harshdeep.me`, registered through Namecheap's education flow from the Student Pack.
- DNS: four `A` records on the apex and a `CNAME` for `www`.
- TLS: Let's Encrypt certificate issued by GitHub Pages.

The Namecheap flow created a `0xHarshdeep.github.io` repository and committed a `CNAME` file for `harshdeep.me` before I had even touched DNS. That part was convenient. The rest was a lesson in how long a custom-domain mapping can outlive its owner.

## DNS records

In Namecheap → Domain List → `harshdeep.me` → Manage → Advanced DNS, I added:

| Type | Host | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `0xharshdeep.github.io` |

The first draft of the `www` record pointed at `harshdeep.me` instead of `0xharshdeep.github.io`, which is a subtle way to make GitHub Pages unhappy. The values above are the corrected set. TTL 30 minutes or Automatic is fine.

## The new domain served an old portfolio

Once the `A` records propagated, I fetched the apex over HTTP and got back a 2021 portfolio:

> Harshdeep's Portfolio — Product Designer & Creative Developer

Last-Modified: November 2021. Different design, different copy, same domain.

Over HTTPS the certificate didn't exist yet, and the GitHub Pages API still reported `"cname": null`. I tried to set the custom domain through the API:

```bash
gh api -X PUT repos/0xHarshdeep/0xHarshdeep.github.io/pages \
  -f cname=harshdeep.me
```

It refused:

```text
Invalid cname: The custom domain `harshdeep.me` is already taken.
If you are the owner of this domain, check out verifying your custom domain.
```

The domain had been registered before. It expired, Namecheap re-registered it fresh today, but GitHub Pages still had the old custom-domain mapping sitting on someone else's old site. DNS pointing at GitHub Pages is not enough: GitHub routes requests by the `Host` header, and an old mapping can keep answering for as long as it exists.

## The fix: prove ownership with a TXT record

GitHub's domain verification does not touch DNS routing first — it asks you to prove control of the domain, then releases the mapping from the other account.

In GitHub: **profile Settings → Pages → Add a domain**, enter `harshdeep.me`. GitHub displays a TXT challenge like this:

```text
Host:  _github-pages-challenge-<username>
Value: <one-time verification token>
```

In my case:

| Type | Host | Value |
|---|---|---|
| TXT | `_github-pages-challenge-0xHarshdeep` | `<verification token>` |

After the TXT record resolved, I clicked **Verify** on that GitHub page. GitHub confirmed:

```text
Successfully verified harshdeep.me
```

That immediately released the stale mapping. Then the same Pages API call that had failed before worked, and HTTPS was enforced at the same time:

```bash
gh api -X PUT repos/0xHarshdeep/0xHarshdeep.github.io/pages \
  -F cname=harshdeep.me \
  -F https_enforced=true
```

Checking the Page state:

```bash
gh api repos/0xHarshdeep/0xHarshdeep.github.io/pages \
  --jq '{status,cname,https_enforced,cert:.https_certificate.state}'
```

```json
{"status":"built","cname":"harshdeep.me","https_enforced":true,"cert":"approved"}
```

The fresh TLS certificate was issued automatically. One last wrinkle: for a few minutes after the mapping changed, `http://harshdeep.me` kept serving the old 2021 page from edge cache while `https://harshdeep.me` already served the new portfolio. Once that cached response aged out, HTTP started returning `301` to HTTPS like it should.

## Locking the domain down

Getting the site live is half the job. The other half is making sure nobody else can serve on `harshdeep.me` or send mail as it:

| Control | State |
|---|---|
| GitHub Pages domain | `protected_domain_state: verified`, `https_enforced: true` |
| CAA | `0 issue "letsencrypt.org"` — only the CA GitHub Pages already uses |
| SPF + DKIM | Zoho Mail India (`include:zohomail.in`, `zmail._domainkey`) |
| DMARC | `v=DMARC1; p=quarantine; pct=100; rua=mailto:...` |
| Registrar | Namecheap Domain Lock ON, WHOIS privacy ON, auto-renew ON |

Two deliberate choices there. CAA is pinned to Let's Encrypt because that is the CA GitHub Pages issues with today; adding a second `issue` entry would let another CA mint certificates for the domain, which is the opposite of the point. DMARC sits at `p=quarantine` rather than `p=reject` while the mailbox is new — one stray sender should be quarantined and reported to `rua`, not silently bounced. Once the reports look clean, move it to `reject`.

DNSSEC is the one control I left off. It needs DS records at the registry and a working chain from Namecheap BasicDNS; the takeover risk was HTTPS/TLS issuance and stale Pages mappings, both of which are already covered. A half-configured DNSSEC chain breaks the whole domain, so it stays an optional step, not a checklist box.

Verification:

```bash
dig +short CAA harshdeep.me @1.1.1.1
# 0 issue "letsencrypt.org"

dig +short TXT _dmarc.harshdeep.me @1.1.1.1
# "v=DMARC1; p=quarantine; pct=100; rua=mailto:harshdeep.singh@harshdeep.me"

gh api repos/0xHarshdeep/0xHarshdeep.github.io/pages \
  --jq '{protected_domain_state,https_enforced}'
```

## What I'd check next time

1. **Verify the domain before pointing DNS at it.** The TXT challenge is quick, and it is the difference between "my site is live" and "someone else's site is live on my domain."
2. **Test all four combinations:** `http://` and `https://`, apex and `www`. A cached HTTP response on port 80 can hide a correct HTTPS deployment for the cache TTL.
3. **Check the Pages API state, not just DNS.** `cname` and `https_certificate.state` tell you what GitHub thinks is true.
4. **Keep the TXT record.** Removing it can let the domain be claimed elsewhere if the Pages site is ever detached.
5. **Pin certificate issuance with CAA.** A new domain with no CAA record lets any public CA issue for it; `0 issue "<your CA>"` closes that without touching the live site.
6. **Automate the boring checks.** This repo now runs a small integrity script plus Gitleaks and Semgrep on every push, so broken links, missing resumes or leaked secrets fail before deploy. The integrity script also scans the resume PDFs, since the phone number had quietly stayed there after I removed it from the site.

The portfolio is live at [harshdeep.me](https://harshdeep.me), the current security projects are under [selected work](/work/detection-as-code/) (detection-as-code, cloud threat lab, LLM agent guard, GRC-as-code and helpdesk triage), and this blog is generated by a small dependency-free Python script from Markdown files. Feed is at [/blog/feed.xml](/blog/feed.xml).
