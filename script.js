(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* Year */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Page-load choreography: flip .loaded on the next frame so CSS transitions fire */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      document.documentElement.classList.add('loaded');
    });
  });

  /* Mobile nav */
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* Scroll progress hairline */
  var progress = document.getElementById('progress');
  function updateProgress() {
    if (!progress) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    progress.style.width = Math.min(100, Math.max(0, pct)) + '%';
  }

  /* Parallax on project screenshots (subtle vertical drift against scroll) */
  var visualFrames = Array.prototype.slice.call(document.querySelectorAll('.project-visual'));
  function updateParallax() {
    if (reduceMotion) return;
    var vh = window.innerHeight;
    visualFrames.forEach(function (visual) {
      var frame = visual.querySelector('.frame');
      if (!frame) return;
      var rect = visual.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > vh + 200) return;
      var mid = rect.top + rect.height / 2;
      var delta = (mid - vh / 2) / vh; /* -1..1-ish */
      frame.style.setProperty('--py', (Math.max(-1, Math.min(1, delta)) * -18).toFixed(2) + 'px');
    });
  }

  var scrollQueued = false;
  function onScroll() {
    updateProgress();
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(function () {
      scrollQueued = false;
      updateParallax();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* Reveal on scroll — assign targets and stagger inside groups */
  var groups = document.querySelectorAll(
    '.stat, .sec-head, .fit-copy, .fit-result, .match-panel, .triage, .project-info, .project-visual, .about-grid > *, .ledger-row, .t-row, .rail-head, .resume-card, .contact-inner > *'
  );
  groups.forEach(function (el) {
    el.classList.add('reveal');
  });
  document.querySelectorAll('.stats-inner, .rail, .ledger, .timeline').forEach(function (parent) {
    var kids = parent.querySelectorAll(':scope > .reveal');
    kids.forEach(function (kid, i) {
      kid.style.setProperty('--d', Math.min(i * 80, 420) + 'ms');
    });
  });
  /* Alternate direction for about columns */
  document.querySelectorAll('.about-grid > .reveal').forEach(function (el, i) {
    el.style.setProperty('--d', (i * 140) + 'ms');
  });

  /* Count-up numbers — exponential ease-out */
  function formatNumber(n) { return n.toLocaleString('en-US'); }
  function runCounter(el) {
    var target = parseInt(el.dataset.count || '0', 10);
    var suffix = el.dataset.suffix || '';
    if (reduceMotion || !target) {
      el.textContent = formatNumber(target) + suffix;
      return;
    }
    var duration = 1400;
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p); /* expo.out */
      el.textContent = formatNumber(Math.round(target * eased)) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var revealEls = Array.prototype.slice.call(groups);
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        entry.target.querySelectorAll('[data-count]').forEach(function (counter) {
          if (!counter.dataset.done) {
            counter.dataset.done = '1';
            runCounter(counter);
          }
        });
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
    document.querySelectorAll('[data-count]').forEach(runCounter);
  }

  /* Active nav link tracking */
  var navAnchors = Array.prototype.slice.call(document.querySelectorAll('.nav-links a')).filter(function (a) {
    return (a.getAttribute('href') || '').charAt(0) === '#';
  });
  var sectionEls = navAnchors.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);
  if ('IntersectionObserver' in window && sectionEls.length) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navAnchors.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
    sectionEls.forEach(function (s) { navIO.observe(s); });
  }

  /* Pointer tilt on project frames (max 2.5deg, lerped back to rest) */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.project-visual').forEach(function (visual) {
      var frame = visual.querySelector('.frame');
      if (!frame) return;
      visual.addEventListener('pointermove', function (e) {
        var r = frame.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5;
        var ny = (e.clientY - r.top) / r.height - 0.5;
        frame.style.setProperty('--ry', (nx * 5).toFixed(2) + 'deg');
        frame.style.setProperty('--rx', (ny * -5).toFixed(2) + 'deg');
      });
      visual.addEventListener('pointerleave', function () {
        frame.style.setProperty('--ry', '0deg');
        frame.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* Resume rail (Uniquel-style scroll-snap carousel controls + drag) */
  var rail = document.getElementById('resumeRail');
  var prev = document.getElementById('railPrev');
  var next = document.getElementById('railNext');
  if (rail && prev && next) {
    function cardStep() {
      var card = rail.querySelector('.resume-card');
      if (!card) return 320;
      var styles = window.getComputedStyle(rail);
      var gap = parseFloat(styles.columnGap || styles.gap || '16') || 16;
      return card.getBoundingClientRect().width + gap;
    }
    function updateRailButtons() {
      var maxScroll = rail.scrollWidth - rail.clientWidth - 2;
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft >= maxScroll;
    }
    prev.addEventListener('click', function () {
      rail.scrollBy({ left: -cardStep(), behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    next.addEventListener('click', function () {
      rail.scrollBy({ left: cardStep(), behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    rail.addEventListener('scroll', updateRailButtons, { passive: true });
    window.addEventListener('resize', updateRailButtons);
    updateRailButtons();

    /* Vertical wheel -> horizontal scroll while the rail has room to move
       (pattern lifted from Uniquel's ScrollableCarousel component). */
    rail.addEventListener('wheel', function (event) {
      if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      var atStart = rail.scrollLeft <= 0;
      var atEnd = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1;
      if ((event.deltaY < 0 && atStart) || (event.deltaY > 0 && atEnd)) return;
      event.preventDefault();
      rail.scrollLeft += event.deltaY;
    }, { passive: false });

    /* Pointer drag to scroll */
    var drag = null;
    rail.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { x: e.clientX, left: rail.scrollLeft, moved: false };
      rail.classList.add('dragging');
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) drag.moved = true;
      rail.scrollLeft = drag.left - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!drag) return;
      drag = null;
      rail.classList.remove('dragging');
    });
  }

  /* Role matcher — recruiters pick a role, page highlights the matching resume + projects */
  var ROLES = {
    all: {
      projects: [1, 2, 3, 4, 5],
      resume: 'assets/resumes/harshdeep-singh-soc-security.pdf',
      blurb: 'Seven role-tuned resumes, one record. <strong>Pick a role</strong> to spotlight the best-fit projects and the resume built for it — or scroll on to see everything.'
    },
    soc: {
      projects: [1, 2, 3],
      resume: 'assets/resumes/harshdeep-singh-soc-security.pdf',
      blurb: 'Best fit: <strong>SOC Copilot</strong> and the <strong>SIEM/SOAR lab</strong> — alert triage, ATT&amp;CK-mapped detections and an automated responder.'
    },
    dfir: {
      projects: [3, 2],
      resume: 'assets/resumes/harshdeep-singh-dfir-ir.pdf',
      blurb: 'Best fit: the <strong>ransomware &amp; memory forensics workbench</strong> plus the SIEM/SOAR lab — Volatility 3, KAPE/Autopsy, YARA and NIST 800-61r2 reporting.'
    },
    devsecops: {
      projects: [4, 1],
      resume: 'assets/resumes/harshdeep-singh-devsecops-appsec.pdf',
      blurb: 'Best fit: the <strong>DevSecOps CI/CD pipeline</strong> and <strong>SOC Copilot</strong> — Gitleaks, Semgrep, Trivy and ZAP gates with CVSS v3.1 triage.'
    },
    network: {
      projects: [2, 3],
      resume: 'assets/resumes/harshdeep-singh-network-noc.pdf',
      blurb: 'Best fit: the <strong>SIEM/SOAR lab</strong> and <strong>DFIR workbench</strong> — Suricata, Wireshark, telemetry collection and firewall response.'
    },
    it: {
      projects: [2, 5],
      resume: 'assets/resumes/harshdeep-singh-it-appsupport.pdf',
      blurb: 'Best fit: the <strong>Outpost admin console</strong> and <strong>SIEM/SOAR lab</strong> — log reading, root-cause tracing, runbooks and operator guides.'
    },
    cs: {
      projects: [5],
      resume: 'assets/resumes/harshdeep-singh-customer-success.pdf',
      blurb: 'Best fit: the <strong>Outpost operations platform</strong> — a 20-page operator console, KPI dashboards, a 51 KB setup guide and reporting.'
    },
    ops: {
      projects: [5],
      resume: 'assets/resumes/harshdeep-singh-operations-ba.pdf',
      blurb: 'Best fit: the <strong>Outpost operations platform</strong> — SQL percentile analytics, payout reconciliation, CSV audits and process docs.'
    }
  };
  var chips = Array.prototype.slice.call(document.querySelectorAll('#roleChips .chip'));
  var matchOut = document.getElementById('matchOut');
  var matchLink = document.getElementById('matchLink');
  var projectEls = Array.prototype.slice.call(document.querySelectorAll('.project[data-pid]'));
  var resumeCards = Array.prototype.slice.call(document.querySelectorAll('.resume-card[data-role]'));
  function selectRole(role) {
    var data = ROLES[role];
    if (!data) return;
    chips.forEach(function (chip) {
      var on = chip.dataset.role === role;
      chip.classList.toggle('is-active', on);
      chip.setAttribute('aria-pressed', String(on));
    });
    if (matchOut) matchOut.innerHTML = data.blurb;
    if (matchLink) matchLink.href = data.resume;
    projectEls.forEach(function (el) {
      var pid = parseInt(el.dataset.pid, 10);
      el.classList.toggle('is-dim', data.projects.indexOf(pid) === -1);
    });
    resumeCards.forEach(function (card) {
      var picked = card.dataset.role === role;
      card.classList.toggle('is-picked', picked);
      if (picked && rail) {
        var targetLeft = card.offsetLeft - rail.offsetLeft - 8;
        rail.scrollTo({ left: targetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    });
  }
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () { selectRole(chip.dataset.role); });
  });
  if (chips.length) selectRole('all');

  /* Interactive triage demo */
  var ALERTS = [
    {
      source: 'Sysmon · Event ID 1',
      event: 'WINWORD.EXE spawns <code>powershell.exe -enc SQBFAFgA…</code> and writes <code>%TEMP%\\update.ps1</code>.',
      answer: 'malicious',
      explain: '<strong>Malicious — T1059.001.</strong> Office spawning encoded PowerShell is a classic macro dropper. Contain the host, capture memory, then decode the payload.'
    },
    {
      source: 'Wazuh · Auth log',
      event: '14 failed SSH logins for <code>admin</code> from 203.0.113.44, then one successful login from the same IP at 03:12.',
      answer: 'malicious',
      explain: '<strong>Malicious — T1110 → T1078.</strong> A successful login after a burst of failures points to credential compromise. Disable the account, revoke keys, block the source.'
    },
    {
      source: 'Suricata · TLS',
      event: 'A known backup agent connects to <code>backup.internal:443</code> at 02:00 from a host with an approved change ticket.',
      answer: 'benign',
      explain: '<strong>Benign — approved change.</strong> Matches the maintenance window and expected destination. Close with a note, no escalation.'
    }
  ];
  var triageSource = document.getElementById('triageSource');
  var triageEvent = document.getElementById('triageEvent');
  var triageActions = document.getElementById('triageActions');
  var triageResult = document.getElementById('triageResult');
  var triageNext = document.getElementById('triageNext');
  var triageScore = document.getElementById('triageScore');
  if (triageSource && triageEvent && triageActions && triageResult && triageNext && triageScore) {
    var tIndex = 0, tCalled = 0, tCorrect = 0;
    var verdictButtons = Array.prototype.slice.call(triageActions.querySelectorAll('button'));
    function renderAlert() {
      var alert = ALERTS[tIndex];
      triageSource.textContent = alert.source;
      triageEvent.innerHTML = alert.event;
      triageResult.textContent = '';
      triageNext.hidden = true;
      verdictButtons.forEach(function (btn) {
        btn.disabled = false;
        btn.classList.remove('is-right', 'is-wrong');
      });
    }
    function answer(choice) {
      var alert = ALERTS[tIndex];
      var ok = choice === alert.answer;
      tCalled += 1;
      if (ok) tCorrect += 1;
      verdictButtons.forEach(function (btn) {
        btn.disabled = true;
        if (btn.dataset.verdict === alert.answer) btn.classList.add('is-right');
        else if (btn.dataset.verdict === choice) btn.classList.add('is-wrong');
      });
      triageResult.innerHTML = (ok ? 'Called it. ' : 'Not quite. ') + alert.explain;
      triageScore.textContent = tCorrect + ' / ' + tCalled + ' called right';
      var last = tIndex === ALERTS.length - 1;
      triageNext.hidden = false;
      triageNext.innerHTML = (last ? 'Play again' : 'Next alert') + ' <svg class="ico"><use href="#i-arrow"/></svg>';
    }
    verdictButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!btn.disabled) answer(btn.dataset.verdict);
      });
    });
    triageNext.addEventListener('click', function () {
      if (tIndex === ALERTS.length - 1) {
        tIndex = 0; tCalled = 0; tCorrect = 0;
        triageScore.textContent = '0 / 3 called';
      } else {
        tIndex += 1;
      }
      renderAlert();
    });
    renderAlert();
  }

  /* In-browser JD fit scanner */
  var FIT_ROLES = {
    soc: {
      label: 'SOC / Security',
      terms: [
        ['soc', 'SOC'], ['siem', 'SIEM'], ['security operations', 'Security operations'],
        ['wazuh', 'Wazuh'], ['suricata', 'Suricata'], ['sysmon', 'Sysmon'], ['edr', 'EDR'],
        ['soar', 'SOAR'], ['detection', 'Detection rules'], ['triage', 'Alert triage'],
        ['mitre', 'MITRE ATT&CK'], ['incident response', 'Incident response'],
        ['log analysis', 'Log analysis'], ['nist', 'NIST 800-61'], ['sigma', 'Sigma rules'],
        ['threat hunting', 'Threat hunting'], ['security analyst', 'Security analyst'],
        ['alert', 'Alert handling']
      ]
    },
    dfir: {
      label: 'DFIR / Incident Response',
      terms: [
        ['dfir', 'DFIR'], ['digital forensics', 'Digital forensics'], ['forensics', 'Forensics'],
        ['volatility', 'Volatility 3'], ['autopsy', 'Autopsy'], ['kape', 'KAPE'], ['yara', 'YARA'],
        ['memory analysis', 'Memory analysis'], ['memory', 'Memory artefacts'],
        ['chain of custody', 'Chain of custody'], ['evtx', 'EVTX'], ['prefetch', 'Prefetch'],
        ['malware', 'Malware analysis'], ['threat intelligence', 'Threat intelligence'],
        ['ioc', 'IOC enrichment'], ['incident response', 'Incident response'], ['nist', 'NIST 800-61']
      ]
    },
    devsecops: {
      label: 'DevSecOps / AppSec',
      terms: [
        ['devsecops', 'DevSecOps'], ['appsec', 'AppSec'], ['application security', 'Application security'],
        ['ci/cd', 'CI/CD'], ['github actions', 'GitHub Actions'], ['gitleaks', 'Gitleaks'],
        ['semgrep', 'Semgrep'], ['trivy', 'Trivy'], ['owasp', 'OWASP'], ['zap', 'OWASP ZAP'],
        ['sast', 'SAST'], ['dast', 'DAST'], ['sca', 'SCA'], ['vulnerability', 'Vulnerability triage'],
        ['vulnerabilities', 'Vulnerability triage'], ['cvss', 'CVSS v3.1'], ['docker', 'Docker'],
        ['container', 'Container security'], ['pci', 'PCI-DSS'], ['nist', 'NIST 800-53']
      ]
    },
    network: {
      label: 'Network / NOC',
      terms: [
        ['network', 'Networking'], ['noc', 'NOC'], ['tcp/ip', 'TCP/IP'], ['dns', 'DNS'],
        ['http', 'HTTP'], ['wireshark', 'Wireshark'], ['firewall', 'Firewall response'],
        ['suricata', 'Suricata'], ['packet', 'Packet analysis'], ['packets', 'Packet analysis'],
        ['routing', 'Routing'], ['switching', 'Switching'], ['telemetry', 'Telemetry'],
        ['monitoring', 'Monitoring'], ['ids', 'IDS'], ['ips', 'IPS']
      ]
    },
    it: {
      label: 'IT / Application Support',
      terms: [
        ['technical support', 'Technical support'], ['application support', 'Application support'],
        ['it support', 'IT support'], ['troubleshooting', 'Troubleshooting'], ['runbook', 'Runbooks'],
        ['runbooks', 'Runbooks'], ['root cause', 'Root-cause analysis'], ['ticketing', 'Ticketing'],
        ['sla', 'SLAs'], ['documentation', 'Documentation'], ['log', 'Log reading'],
        ['python', 'Python'], ['sql', 'SQL'], ['bash', 'Bash'], ['powershell', 'PowerShell']
      ]
    },
    cs: {
      label: 'Customer Success',
      terms: [
        ['customer success', 'Customer success'], ['support', 'Support'], ['documentation', 'Documentation'],
        ['dashboard', 'Dashboards'], ['kpi', 'KPIs'], ['kpis', 'KPIs'], ['reporting', 'Reporting'],
        ['stakeholder', 'Stakeholder communication'], ['training', 'Training & guides'],
        ['guide', 'Setup guides'], ['coordination', 'Cross-functional coordination'],
        ['communication', 'Communication']
      ]
    },
    ops: {
      label: 'Operations / Business Analysis',
      terms: [
        ['operations', 'Operations'], ['business analysis', 'Business analysis'],
        ['business analyst', 'Business analysis'], ['sql', 'SQL'], ['csv', 'CSV audits'],
        ['reporting', 'Reporting'], ['kpi', 'KPIs'], ['kpis', 'KPIs'], ['analytics', 'Analytics'],
        ['percentile', 'Percentile analytics'], ['reconciliation', 'Reconciliation'],
        ['process', 'Process docs'], ['documentation', 'Documentation'],
        ['stakeholder', 'Stakeholders'], ['dashboard', 'Dashboards']
      ]
    }
  };

  var SAMPLE_JDS = {
    soc: 'We are hiring a SOC Analyst (L1/L2) to monitor alerts in our SIEM, triage incidents and write detection rules mapped to MITRE ATT&CK. You will investigate endpoint alerts with EDR tooling, support incident response using NIST 800-61, and improve alert handling. Familiarity with Wazuh, Suricata, Sysmon and log analysis is a plus.',
    devsecops: 'DevSecOps / Application Security Intern: help build CI/CD security gates in GitHub Actions, run SAST and DAST (Semgrep, Trivy, OWASP ZAP), triage vulnerabilities using CVSS, manage container security in Docker and align controls to OWASP Top 10 and PCI-DSS.'
  };

  var jdInput = document.getElementById('jdInput');
  var jdRun = document.getElementById('jdRun');
  var jdClear = document.getElementById('jdClear');
  var fitResult = document.getElementById('fitResult');
  var fitSamples = Array.prototype.slice.call(document.querySelectorAll('.fit-samples .chip'));

  function jdContains(jd, term) {
    var escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp('(?:^|[^a-z0-9])' + escaped + '(?:$|[^a-z0-9])', 'i').test(jd);
  }

  function analyseJD(text) {
    var jd = ' ' + text.toLowerCase().replace(/\s+/g, ' ') + ' ';
    var ranked = Object.keys(FIT_ROLES).map(function (key) {
      var role = FIT_ROLES[key];
      var seen = {};
      var matched = [];
      var missing = [];
      role.terms.forEach(function (pair) {
        var label = pair[1];
        if (seen[label]) return;
        seen[label] = true;
        if (jdContains(jd, pair[0])) matched.push(label);
        else missing.push(label);
      });
      var total = matched.length + missing.length;
      return {
        key: key,
        label: role.label,
        matched: matched,
        missing: missing,
        pct: total ? Math.round((matched.length / total) * 100) : 0
      };
    });
    ranked.sort(function (a, b) {
      return b.pct - a.pct || b.matched.length - a.matched.length;
    });
    return ranked;
  }

  function renderFit(text) {
    if (!fitResult) return;
    var clean = (text || '').trim();
    if (clean.length < 20) {
      fitResult.innerHTML = '<div class="fit-error"><strong>Need a bit more text.</strong> Paste the role responsibilities or requirements — even two or three lines is enough to scan.</div>';
      return;
    }
    var ranked = analyseJD(clean);
    var top = ranked[0];
    if (!top.matched.length) {
      fitResult.innerHTML = '<div class="fit-error"><strong>No concrete overlap found in that text.</strong> Try pasting the requirements section, or pick a role from the fast-track chips above.</div>';
      return;
    }
    var roleData = ROLES[top.key];
    var runner = ranked[1];
    var matchedChips = top.matched.map(function (m) { return '<span>' + m + '</span>'; }).join('');
    var gapChips = top.missing.slice(0, 6).map(function (m) { return '<span>' + m + '</span>'; }).join('');
    var projectTitles = (roleData ? roleData.projects : []).map(function (pid) {
      var el = document.querySelector('.project[data-pid="' + pid + '"] h3');
      return el ? '<a class="text-link" href="#work">' + el.textContent + ' <svg class="ico"><use href="#i-arrow"/></svg></a>' : '';
    }).filter(Boolean);
    var resumeHref = roleData ? roleData.resume : 'assets/resumes/harshdeep-singh-soc-security.pdf';

    fitResult.innerHTML =
      '<div class="fit-verdict">' +
        '<span class="fit-verdict-label">Best-fit role</span>' +
        '<h3>' + top.label + '</h3>' +
        '<div class="fit-score"><strong>' + top.pct + '%</strong><span>' + top.matched.length + ' of ' + (top.matched.length + top.missing.length) + ' core signals found in this posting</span></div>' +
        '<div class="fit-bar"><span id="fitBarFill"></span></div>' +
        (runner && runner.pct > 0 ? '<p class="fit-runner">Also relevant: <strong>' + runner.label + '</strong> · ' + runner.pct + '%</p>' : '') +
        '<p class="fit-note">Plain keyword scan against this page — no model, no upload, nothing leaves your browser. Treat it as a quick map, not a verdict.</p>' +
        '<div class="fit-group"><span class="mono-label">Matched in the JD</span><div class="tags">' + matchedChips + '</div></div>' +
        (gapChips ? '<div class="fit-group"><span class="mono-label">In my kit, not mentioned in the JD</span><div class="tags">' + gapChips + '</div></div>' : '') +
        '<div class="fit-actions">' +
          '<a class="btn btn-solid" href="' + resumeHref + '" download>Download ' + top.label + ' resume <svg class="ico"><use href="#i-download"/></svg></a>' +
        '</div>' +
        '<div class="fit-group"><span class="mono-label">Best-fit work</span>' + projectTitles.join('') + '</div>' +
      '</div>';

    var fill = document.getElementById('fitBarFill');
    if (fill) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { fill.style.width = top.pct + '%'; });
      });
    }
  }

  if (jdRun && jdInput && fitResult) {
    jdRun.addEventListener('click', function () { renderFit(jdInput.value); });
    if (jdClear) {
      jdClear.addEventListener('click', function () {
        jdInput.value = '';
        fitResult.innerHTML = '<div class="fit-empty"><span class="mono-label">Output</span><p>Your fit read lands here: best-fit role, matched signals, and the exact resume to download.</p></div>';
        jdInput.focus();
      });
    }
    fitSamples.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var sample = SAMPLE_JDS[chip.dataset.sample];
        if (!sample) return;
        jdInput.value = sample;
        renderFit(sample);
      });
    });
  }

  /* Copy email */
  var copyBtn = document.getElementById('copyEmail');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.dataset.email || '';
      var label = copyBtn.querySelector('span');
      function done() {
        if (!label) return;
        var prevText = label.textContent;
        label.textContent = 'Copied';
        setTimeout(function () { label.textContent = prevText; }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done).catch(function () {
          window.location.href = 'mailto:' + email;
        });
      } else {
        window.location.href = 'mailto:' + email;
      }
    });
  }
})();
