(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* Year */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Page-load choreography */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      document.documentElement.classList.add('loaded');
    });
  });

  /* Mobile nav */
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  if (toggle && links) {
    function setMenu(open) {
      links.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    }
    toggle.addEventListener('click', function () {
      setMenu(!links.classList.contains('open'));
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setMenu(false);
    });
    document.addEventListener('click', function (event) {
      if (!links.classList.contains('open')) return;
      if (links.contains(event.target) || toggle.contains(event.target)) return;
      setMenu(false);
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
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  /* Active nav link tracking (home anchors only) */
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
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    sectionEls.forEach(function (s) { navIO.observe(s); });
  }

  /* Reveal on scroll with stagger */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  function reveal(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
  }
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        revealIO.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  } else {
    revealEls.forEach(reveal);
  }

  /* Count-up numbers */
  function runCounter(el) {
    var target = parseInt(el.dataset.count || '0', 10);
    var suffix = el.dataset.suffix || '';
    if (!target) return;
    if (reduceMotion) {
      el.textContent = String(target) + suffix;
      return;
    }
    var duration = 1300;
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = String(Math.round(target * eased)) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    var counterIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        if (!entry.target.dataset.done) {
          entry.target.dataset.done = '1';
          runCounter(entry.target);
        }
        counterIO.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) {
      var target = parseInt(el.dataset.count || '0', 10);
      if (target) el.textContent = '0' + (el.dataset.suffix || '');
      counterIO.observe(el);
    });
  }

  /* Play the queue — interactive triage widget (hero) */
  var ALERTS = [
    {
      source: 'cloudtrail · signin.amazonaws.com',
      level: 'rule 6e3c9a5d · MFAUsed: No',
      rule: 'AWS Console Login Without MFA',
      event: 'ConsoleLogin for IAMUser analyst from 203.0.113.10 — additionalEventData.MFAUsed = No, responseElements.ConsoleLogin = Success',
      src: '203.0.113.10',
      user: 'analyst',
      tech: 'T1078.004',
      model: 'true positive',
      extra: 'high · T1078.004',
      sevClass: 'sev-high',
      verdictKey: 'malicious',
      reason: 'Selection matched eventSource, eventName, additionalEventData.MFAUsed = No; dettest confirms the positive fixture matches and the MFAUsed = Yes near-miss does not.'
    },
    {
      source: 'cloudtrail · iam.amazonaws.com',
      level: 'rule 2e9c5a1d · filter_errors',
      rule: 'AWS CloudTrail Logging Stopped',
      event: 'StopLogging on trail-main returned errorCode = AccessDenied — the call failed and logging stayed on',
      src: '203.0.113.10',
      user: 'analyst',
      tech: 'T1685.002',
      model: 'false positive',
      extra: 'returns quiet',
      sevClass: 'sev-low',
      verdictKey: 'benign',
      reason: 'filter_errors excludes errorCode = AccessDenied before the selection counts; the negative fixture is the exact same call with the denied response.'
    },
    {
      source: 'sysmon · EventID 1',
      level: 'rule 6a8de1a2 · filter_mgmt',
      rule: 'PowerShell Encoded Command',
      event: 'powershell.exe -NoProfile -enc SQBFAFgA | ParentImage C:\\Windows\\CCM\\CcmExec.exe | User NT AUTHORITY\\SYSTEM',
      src: 'CORP\\jdoe',
      user: 'NT AUTHORITY\\SYSTEM',
      tech: 'T1059.001',
      model: 'accepted risk',
      extra: 'management filter',
      sevClass: 'sev-medium',
      verdictKey: 'benign',
      reason: 'The filter_mgmt exclusion covers CcmExec.exe and IntuneManagementExtension.exe running as SYSTEM; a user-launched encoded command still matches the positive fixture.'
    }
  ];
  var VERDICT_LABEL = { benign: 'Benign', suspicious: 'Suspicious', malicious: 'Malicious' };

  var qEls = {
    count: document.getElementById('queueCount'),
    source: document.getElementById('qSource'),
    level: document.getElementById('qLevel'),
    rule: document.getElementById('qRule'),
    event: document.getElementById('qEvent'),
    src: document.getElementById('qSrc'),
    user: document.getElementById('qUser'),
    tech: document.getElementById('qTech'),
    prompt: document.getElementById('qPrompt'),
    actions: document.getElementById('qActions'),
    compare: document.getElementById('qCompare'),
    you: document.getElementById('qYou'),
    model: document.getElementById('qModel'),
    sev: document.getElementById('qSev'),
    reason: document.getElementById('qReason'),
    judge: document.getElementById('qJudge'),
    next: document.getElementById('qNext'),
    nextLabel: document.getElementById('qNextLabel')
  };

  if (qEls.actions && qEls.rule) {
    var qIndex = 0;
    var qButtons = Array.prototype.slice.call(qEls.actions.querySelectorAll('button[data-verdict]'));

    var renderAlert = function () {
      var alert = ALERTS[qIndex];
      qEls.count.textContent = '0' + (qIndex + 1) + ' / 0' + ALERTS.length;
      qEls.source.textContent = alert.source;
      qEls.level.textContent = alert.level;
      qEls.rule.textContent = alert.rule;
      qEls.event.textContent = alert.event;
      qEls.src.textContent = alert.src;
      qEls.user.textContent = alert.user;
      qEls.tech.textContent = alert.tech;
      qEls.prompt.textContent = 'Your call — triage this alert.';
      qEls.compare.hidden = true;
      qEls.next.hidden = true;
      qEls.sev.className = 'q-sev';
      qButtons.forEach(function (btn) {
        btn.disabled = false;
        btn.classList.remove('is-picked');
      });
    };

    var answerAlert = function (choice) {
      var alert = ALERTS[qIndex];
      qButtons.forEach(function (btn) {
        btn.disabled = true;
        if (btn.dataset.verdict === choice) btn.classList.add('is-picked');
      });
      qEls.you.textContent = VERDICT_LABEL[choice] || choice;
      qEls.model.textContent = alert.model;
      qEls.sev.textContent = alert.extra;
      qEls.sev.className = 'q-sev ' + alert.sevClass;
      qEls.reason.textContent = alert.reason;
      var same = choice === alert.verdictKey;
      qEls.judge.textContent = same ? 'Same call as the rule — here is the one-line reason' : 'Different call from the rule — read the reason';
      qEls.prompt.textContent = 'Rule verdict, from the paired fixture.';
      qEls.compare.hidden = false;
      var last = qIndex === ALERTS.length - 1;
      qEls.nextLabel.textContent = last ? 'Start over' : 'Next alert';
      qEls.next.hidden = false;
    };

    qButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!btn.disabled) answerAlert(btn.dataset.verdict);
      });
    });

    qEls.next.addEventListener('click', function () {
      qIndex = qIndex === ALERTS.length - 1 ? 0 : qIndex + 1;
      renderAlert();
    });

    renderAlert();
  }

  /* Hero button scrolls to the pipeline section */
  var playQueue = document.getElementById('playQueue');
  if (playQueue) {
    playQueue.addEventListener('click', function () {
      var demo = document.getElementById('demo');
      if (demo) demo.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
  }

  /* Pointer tilt on project frames (subtle, pointer-fine only) */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.project-visual').forEach(function (visual) {
      var frame = visual.querySelector('.frame');
      if (!frame) return;
      visual.addEventListener('pointermove', function (event) {
        var rect = frame.getBoundingClientRect();
        var nx = (event.clientX - rect.left) / rect.width - 0.5;
        var ny = (event.clientY - rect.top) / rect.height - 0.5;
        frame.style.setProperty('--ry', (nx * 4).toFixed(2) + 'deg');
        frame.style.setProperty('--rx', (ny * -4).toFixed(2) + 'deg');
      });
      visual.addEventListener('pointerleave', function () {
        frame.style.setProperty('--ry', '0deg');
        frame.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* Copy email */
  var copyBtn = document.getElementById('copyEmail');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.dataset.email || '';
      var label = copyBtn.querySelector('span');
      var done = function () {
        if (!label) return;
        var prevText = label.textContent;
        label.textContent = 'Copied';
        setTimeout(function () { label.textContent = prevText; }, 1800);
      };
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
