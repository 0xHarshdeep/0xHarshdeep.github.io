/* Progressive enhancements for the editorial site. No trackers, no cookies. */
(function () {
  "use strict";

  var EMAIL = "harshdeep@harshdeep.me";

  function wireIntake() {
    var form = document.querySelector(".Intake-module__HT8f0G__intake");
    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var data = new FormData(form);
      if (data.get("_gotcha")) return;

      var name = String(data.get("name") || "").trim();
      var email = String(data.get("email") || "").trim();
      var subject = String(data.get("subject") || "").trim();
      var message = String(data.get("message") || "").trim();
      if (!name || !email || !message) {
        form.reportValidity();
        return;
      }

      var mailSubject = subject || ("Message from " + name + " via harshdeep.me");
      var lines = [
        "Name: " + name,
        "Email: " + email,
        "",
        "Message:",
        message
      ];
      var note = form.querySelector(".Intake-module__HT8f0G__sendNote");
      if (note) {
        note.textContent = "Opening your email app. If nothing opens, write to " + EMAIL + ".";
      }
      window.location.href =
        "mailto:" + EMAIL +
        "?subject=" + encodeURIComponent(mailSubject) +
        "&body=" + encodeURIComponent(lines.join("\n"));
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
