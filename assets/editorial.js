/* Progressive enhancements for the editorial site. No trackers, no cookies. */
(function () {
  "use strict";

  var PACKAGES = {
    "Review session": {
      gloss: 'from <span class="Intake-module__HT8f0G__defPrice">$49</span> · about a week',
      body: "A written scope for what to build, with a fixed price for each phase. The fee comes off the first phase."
    },
    "Detection pack": {
      gloss: 'from <span class="Intake-module__HT8f0G__defPrice">$149</span> · 1–2 weeks',
      body: "Sigma rules with positive and negative fixtures, converted to Splunk SPL, Sentinel KQL and Elastic EQL, with a coverage note."
    },
    "Ongoing help": {
      gloss: 'from <span class="Intake-module__HT8f0G__defPrice">$149</span>/month',
      body: "Ongoing work on a site or tool I built or scoped. Pause or cancel any month."
    },
    "Website": {
      gloss: 'from <span class="Intake-module__HT8f0G__defPrice">$99</span> · 1–2 weeks',
      body: "A small static portfolio or business site on custom HTML and CSS. Price agreed on the intro call."
    },
    "Not sure": {
      gloss: "tell me what fits",
      body: "Describe the problem and I’ll reply with what I would build, what it would cost and what it would not cover."
    }
  };

  function wireIntake() {
    var form = document.querySelector(".Intake-module__HT8f0G__intake");
    if (!form) return;

    var def = form.querySelector(".Intake-module__HT8f0G__def");
    var radios = form.querySelectorAll('input[name="start"]');

    function renderDef(value) {
      var item = PACKAGES[value] || PACKAGES["Not sure"];
      if (!def) return;
      def.innerHTML =
        '<div class="">' +
        '<p class="Intake-module__HT8f0G__defHead"><b>' + value + '</b></p>' +
        '<p class="Intake-module__HT8f0G__defGloss">' + item.gloss + '</p>' +
        '<p class="Intake-module__HT8f0G__defBody">' + item.body + '</p>' +
        '</div>';
    }

    radios.forEach(function (radio) {
      radio.addEventListener("change", function () {
        if (radio.checked) renderDef(radio.value);
      });
    });

    var checked = form.querySelector('input[name="start"]:checked');
    if (checked) renderDef(checked.value);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var data = new FormData(form);
      if (data.get("_gotcha")) return;
      var lines = [
        "Name: " + (data.get("name") || ""),
        "Email: " + (data.get("email") || ""),
        "Starting with: " + (data.get("start") || "Not sure"),
        "Budget: " + (data.get("budget") || ""),
        "Company or field: " + (data.get("company") || ""),
        "Timeline: " + (data.get("timeline") || ""),
        "",
        "What I’m building:",
        data.get("brief") || ""
      ];
      var note = form.querySelector(".Intake-module__HT8f0G__sendNote");
      if (note) {
        note.textContent = "Opening your email app. If nothing opens, write to harshdeep@harshdeep.me.";
      }
      window.location.href =
        "mailto:harshdeep@harshdeep.me?subject=" +
        encodeURIComponent("Project inquiry from " + (data.get("name") || "the site")) +
        "&body=" +
        encodeURIComponent(lines.join("\n"));
    });
  }

  function wireShoulder() {
    var links = Array.prototype.slice.call(
      document.querySelectorAll(".Shoulder-module__K9b5RG__thumb a[href^='#']")
    );
    if (!links.length || !("IntersectionObserver" in window)) return;
    var map = {};
    var targets = [];
    links.forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      var el = document.getElementById(id);
      if (el) {
        map[id] = link;
        targets.push(el);
      }
    });
    if (!targets.length) return;
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            links.forEach(function (link) {
              link.removeAttribute("aria-current");
            });
            var link = map[entry.target.id];
            if (link) link.setAttribute("aria-current", "true");
          }
        });
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 }
    );
    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  function init() {
    wireIntake();
    wireShoulder();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
