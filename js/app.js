(function () {
  "use strict";

  var TARGET_UTC = Date.UTC(2026, 11, 31, 23, 0, 0);
  var helloLine = document.getElementById("helloLine");
  var countdownCard = document.getElementById("countdownCard");
  var countdownLabel = document.getElementById("countdownLabel");
  var countdownNote = document.getElementById("countdownNote");
  var cdHours = document.getElementById("cdHours");
  var cdMinutes = document.getElementById("cdMinutes");
  var cdSeconds = document.getElementById("cdSeconds");
  var reveal = document.getElementById("reveal");
  var finaleBtn = document.getElementById("finaleBtn");
  var soundToggle = document.getElementById("soundToggle");
  var wishForm = document.getElementById("wishForm");
  var wishInput = document.getElementById("wishInput");
  var lanterns = document.getElementById("lanterns");
  var confettiRoot = document.getElementById("confetti");
  var flash = document.getElementById("flash");
  var flashText = document.getElementById("flashText");
  var celebrating = false;
  var lastSecond = null;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function sanitizeName(raw) {
    if (!raw) return "";
    var value = String(raw);
    try {
      value = decodeURIComponent(value);
    } catch (err) {
      /* already decoded or malformed */
    }
    if (/[<>]/.test(value) || /script/i.test(value)) return "";
    value = value.replace(/[&"'`]/g, "");
    value = value.replace(/[^\p{L}\p{M}0-9 .'\-]/gu, "");
    value = value.replace(/\s+/g, " ").trim();
    if (value.length > 32) value = value.slice(0, 32).trim();
    return value;
  }

  function sanitizeWish(raw) {
    var value = String(raw || "").replace(/\s+/g, " ").trim();
    value = value.replace(/[<>]/g, "");
    if (value.length > 80) value = value.slice(0, 80);
    return value;
  }

  function applyName() {
    var params = new URLSearchParams(window.location.search);
    var name = sanitizeName(params.get("name") || "");
    if (!name) return;
    helloLine.hidden = false;
    helloLine.textContent = "Hallo " + name + "!";
    document.title = "Hallo " + name + "! Es guets Neus 2027";
  }

  function remainingMs() {
    return TARGET_UTC - Date.now();
  }

  function showCelebration(fromMidnight) {
    if (celebrating) return;
    celebrating = true;
    document.body.classList.add("is-celebrating");
    countdownCard.hidden = true;
    reveal.hidden = false;
    flash.hidden = true;
    if (window.NYSky) window.NYSky.setCelebrating(true);
    burstConfetti();
    if (fromMidnight && window.NYAudio) window.NYAudio.sparkle();
  }

  function updateCountdown() {
    var left = remainingMs();
    if (left <= 0) {
      showCelebration(lastSecond !== null);
      return;
    }
    var total = Math.floor(left / 1000);
    var hours = Math.floor(total / 3600);
    var minutes = Math.floor((total % 3600) / 60);
    var seconds = total % 60;
    cdHours.textContent = pad(hours);
    cdMinutes.textContent = pad(minutes);
    cdSeconds.textContent = pad(seconds);
    if (total <= 10 && total !== lastSecond) {
      flash.hidden = false;
      flashText.textContent = String(total);
    } else if (total > 10) {
      flash.hidden = true;
    }
    lastSecond = total;
  }

  function burstConfetti() {
    if (reduced) return;
    var colors = ["#e4c37a", "#f6e2ae", "#f6efe2", "#c4963d", "#9eb6e0", "#fff4d6"];
    var i;
    for (i = 0; i < 70; i++) {
      var piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = Math.random() * 100 + "%";
      piece.style.background = colors[i % colors.length];
      piece.style.animationDuration = 2.8 + Math.random() * 2.4 + "s";
      piece.style.animationDelay = Math.random() * 0.6 + "s";
      piece.style.transform = "rotate(" + Math.random() * 180 + "deg)";
      confettiRoot.appendChild(piece);
    }
    window.setTimeout(function () {
      confettiRoot.innerHTML = "";
    }, 6200);
  }

  function launchLantern(text) {
    var node = document.createElement("div");
    node.className = "lantern";
    node.style.setProperty("--drift", Math.round((Math.random() - 0.5) * 80) + "px");
    var body = document.createElement("span");
    body.className = "lantern-body";
    body.textContent = text;
    node.appendChild(body);
    lanterns.appendChild(node);
    window.setTimeout(function () {
      if (node.parentNode) node.parentNode.removeChild(node);
    }, reduced ? 2400 : 7600);
    if (window.NYSky) {
      window.NYSky.launchAt(window.innerWidth * (0.35 + Math.random() * 0.3), window.innerHeight * 0.28);
    }
  }

  function isUiTarget(el) {
    return !!(el && el.closest && el.closest("button, input, a, label, form, .letter, .wish, .countdown-card, .reveal, .topbar, .actions"));
  }

  applyName();
  updateCountdown();
  window.setInterval(updateCountdown, 250);

  if (remainingMs() <= 0) {
    countdownLabel.textContent = "Das neue Jahr hat begonnen";
    countdownNote.textContent = "Willkommen 2027, schön dass du da bist.";
    showCelebration(false);
  }

  finaleBtn.addEventListener("click", function () {
    if (window.NYSky) window.NYSky.finale();
    if (celebrating) burstConfetti();
  });

  soundToggle.addEventListener("click", function () {
    var next = soundToggle.getAttribute("aria-pressed") !== "true";
    soundToggle.setAttribute("aria-pressed", next ? "true" : "false");
    soundToggle.setAttribute("aria-label", next ? "Klang ausschalten" : "Klang einschalten");
    soundToggle.querySelector(".sound-label").textContent = next ? "Klang an" : "Klang aus";
    if (window.NYAudio) window.NYAudio.setEnabled(next);
  });

  wishForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var wish = sanitizeWish(wishInput.value);
    if (!wish) {
      wishInput.focus();
      return;
    }
    launchLantern(wish);
    wishInput.value = "";
  });

  window.addEventListener("pointerdown", function (event) {
    if (event.button && event.button !== 0) return;
    if (isUiTarget(event.target)) return;
    if (window.NYSky) window.NYSky.launchAt(event.clientX, event.clientY);
  });
})();
