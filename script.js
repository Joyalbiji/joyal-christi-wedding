(() => {
  const WEDDING_ISO = "2027-04-26T11:00:00+05:30";
  const RSVP_STORAGE_KEY = "joyal_christi_demo_rsvp";
  const RSVP_ENDPOINT =
    "https://script.google.com/macros/s/AKfycbzdK6PZM5Ovw9tDLu_hrpV0bDgXbKs-NkmsK4S190e9P5rxyfBn0Om4RBUJGJns8UNiXQ/exec";

  const coverOverlay = document.getElementById("coverOverlay");
  const openInviteBtn = document.getElementById("openInviteBtn");
  const calendarBtn = document.getElementById("calendarBtn");
  const musicToggleBtn = document.getElementById("musicToggleBtn");
  const musicLabel = document.getElementById("musicLabel");

  // Sweet Wedding Melody (Web Audio API gentle harp / music-box Canon progression)
  const NOTES = {
    D3: 146.83,
    Fs3: 185.0,
    G3: 196.0,
    A3: 220.0,
    B3: 246.94,
    Cs4: 277.18,
    D4: 293.66,
    E4: 329.63,
    Fs4: 369.99,
    G4: 392.0,
    A4: 440.0,
    B4: 493.88,
    Cs5: 554.37,
    D5: 587.33,
    E5: 659.25,
    Fs5: 739.99,
  };

  // 32 gentle steps (0.48s each -> ~15.3s seamless romantic loop)
  const MELODY_STEPS = [
    [NOTES.D3, NOTES.Fs5],
    [NOTES.A3],
    [NOTES.D4, NOTES.E5],
    [NOTES.Fs4],
    [NOTES.A3, NOTES.D5],
    [NOTES.E4],
    [NOTES.A4, NOTES.Cs5],
    [NOTES.Cs5],
    [NOTES.B3, NOTES.D5],
    [NOTES.Fs4],
    [NOTES.B4, NOTES.B4],
    [NOTES.D5],
    [NOTES.Fs3, NOTES.A4],
    [NOTES.Cs4],
    [NOTES.Fs4, NOTES.Fs4],
    [NOTES.A4],
    [NOTES.G3, NOTES.G4],
    [NOTES.D4],
    [NOTES.G4, NOTES.B4],
    [NOTES.B4],
    [NOTES.D3, NOTES.A4],
    [NOTES.A3],
    [NOTES.D4, NOTES.Fs4],
    [NOTES.Fs4],
    [NOTES.G3, NOTES.G4],
    [NOTES.D4],
    [NOTES.G4, NOTES.D5],
    [NOTES.B4],
    [NOTES.A3, NOTES.Cs5],
    [NOTES.E4],
    [NOTES.A4, NOTES.E5],
    [NOTES.Cs5],
  ];

  let audioCtx = null;
  let masterGain = null;
  let melodyTimer = null;
  let stepIndex = 0;
  let isPlaying = false;
  let userMuted = false;

  function initAudioEngine() {
    if (audioCtx) return true;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;

    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.24;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1650;

    const delay = audioCtx.createDelay();
    delay.delayTime.value = 0.34;
    const delayGain = audioCtx.createGain();
    delayGain.gain.value = 0.18;

    filter.connect(masterGain);
    filter.connect(delay);
    delay.connect(delayGain);
    delayGain.connect(masterGain);
    masterGain.connect(audioCtx.destination);
    masterGain.inputNode = filter;
    return true;
  }

  function playSoftNote(freq, duration = 2.1, gainLevel = 0.22) {
    if (!audioCtx || !masterGain || !masterGain.inputNode) return;
    const now = audioCtx.currentTime;

    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const env = audioCtx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, now);

    const osc2Gain = audioCtx.createGain();
    osc2Gain.gain.value = 0.14;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainLevel, now + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(env);
    osc2.connect(osc2Gain);
    osc2Gain.connect(env);
    env.connect(masterGain.inputNode);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  function updateMusicButtonUI() {
    if (!musicToggleBtn || !musicLabel) return;
    musicToggleBtn.classList.toggle("is-playing", isPlaying);
    musicToggleBtn.setAttribute("aria-pressed", String(isPlaying));
    musicLabel.textContent = isPlaying ? "Music On" : "Play";
  }

  function scheduleMelodyStep() {
    if (!isPlaying) return;
    const chord = MELODY_STEPS[stepIndex % MELODY_STEPS.length];
    chord.forEach((freq, idx) => {
      const level = idx === 0 ? 0.18 : 0.15;
      playSoftNote(freq, idx === 0 ? 2.4 : 1.9, level);
    });
    stepIndex = (stepIndex + 1) % MELODY_STEPS.length;
  }

  function startMelody() {
    if (!initAudioEngine()) return;
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    if (isPlaying) return;
    isPlaying = true;
    updateMusicButtonUI();
    scheduleMelodyStep();
    melodyTimer = window.setInterval(scheduleMelodyStep, 480);
  }

  function stopMelody() {
    isPlaying = false;
    if (melodyTimer) {
      window.clearInterval(melodyTimer);
      melodyTimer = null;
    }
    updateMusicButtonUI();
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener("click", () => {
      if (isPlaying) {
        userMuted = true;
        stopMelody();
      } else {
        userMuted = false;
        startMelody();
      }
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && isPlaying) {
      stopMelody();
    } else if (!document.hidden && !userMuted && coverOverlay.classList.contains("is-hidden")) {
      startMelody();
    }
  });

  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  const statusEl = document.getElementById("countdownStatus");

  const rsvpForm = document.getElementById("rsvpForm");
  const rsvpSubmitBtn = document.getElementById("rsvpSubmitBtn");
  const rsvpSuccess = document.getElementById("rsvpSuccess");
  const successTitle = document.getElementById("successTitle");
  const successSummary = document.getElementById("successSummary");
  const editRsvpBtn = document.getElementById("editRsvpBtn");
  const formError = document.getElementById("formError");
  const attendanceSelect = document.getElementById("attendance");
  const guestCountSelect = document.getElementById("guestCount");

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function finishOpening() {
    coverOverlay.classList.add("is-hidden");
    document.body.classList.remove("locked");
    window.scrollTo({ top: 0, behavior: "auto" });
    revealVisibleElements();
  }

  function openInvitation() {
    openInviteBtn.disabled = true;
    if (!userMuted) {
      startMelody();
    }
    if (prefersReducedMotion) {
      finishOpening();
      return;
    }

    coverOverlay.classList.add("is-unfolding");
    window.setTimeout(finishOpening, 1250);
  }

  openInviteBtn.addEventListener("click", openInvitation);

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function updateCountdown() {
    const target = new Date(WEDDING_ISO).getTime();
    const now = Date.now();
    const diff = target - now;

    if (diff <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      statusEl.textContent = "The celebration day has arrived!";
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = String(days);
    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);
    statusEl.textContent = "";
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  function downloadCalendarEvent() {
    const icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Joyal & Christi//Wedding Invitation//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:joyal-christi-20270426@wedding-invite-demo",
      "DTSTAMP:20261203T053000Z",
      "DTSTART:20270426T053000Z",
      "DTEND:20270426T090000Z",
      "SUMMARY:Wedding of Joyal & Christi",
      "LOCATION:Mor Aphrem Jacobite Syrian Orthodox Church\\, Parakode\\, Adoor",
      "DESCRIPTION:Holy Matrimony at Mor Aphrem Jacobite Syrian Orthodox Church (11:00 AM IST)\\, followed by reception at Mor Aphrem Parish Hall\\, Parakode (12:30 PM onwards).",
      "END:VEVENT",
      "END:VCALENDAR",
    ];

    const blob = new Blob([icsLines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Joyal-and-Christi-Wedding.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  calendarBtn.addEventListener("click", downloadCalendarEvent);

  function syncGuestCountState() {
    const isDeclining = attendanceSelect.value === "declining";
    guestCountSelect.disabled = isDeclining;
  }

  attendanceSelect.addEventListener("change", syncGuestCountState);
  syncGuestCountState();

  function saveRsvp(data) {
    try {
      localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  }

  function loadRsvp() {
    try {
      const raw = localStorage.getItem(RSVP_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function showRsvpConfirmation(data) {
    const attending = data.attendance === "attending";
    successTitle.textContent = attending
      ? `Thank you, ${data.name}!`
      : `We will miss you, ${data.name}`;

    if (attending) {
      const guestLabel = data.guests === "1" ? "1 guest" : `${data.guests} guests`;
      successSummary.textContent = `Your RSVP has been sent for ${guestLabel}. We look forward to celebrating with you on 26 April 2027 in Parakode, Adoor.`;
    } else {
      successSummary.textContent =
        "Your RSVP has been sent. Thank you for sending your warm wishes to Joyal & Christi.";
    }

    rsvpForm.hidden = true;
    rsvpSuccess.hidden = false;
  }

  rsvpForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    formError.hidden = true;

    const name = document.getElementById("guestName").value.trim();
    const attendance = attendanceSelect.value;
    const guests = attendance === "attending" ? guestCountSelect.value : "0";
    const note = document.getElementById("guestNote").value.trim();

    if (!name) {
      formError.textContent = "Please enter your name before sending your RSVP.";
      formError.hidden = false;
      document.getElementById("guestName").focus();
      return;
    }

    const payload = { name, attendance, guests, note };
    if (rsvpSubmitBtn) {
      rsvpSubmitBtn.disabled = true;
      rsvpSubmitBtn.textContent = "Sending RSVP...";
    }

    try {
      const response = await fetch(RSVP_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json();
      if (result.status !== "ok") {
        throw new Error("Unexpected response from RSVP sheet");
      }

      saveRsvp(payload);
      showRsvpConfirmation(payload);
    } catch {
      formError.textContent =
        "Could not save your RSVP right now. Please check your internet connection and try again.";
      formError.hidden = false;
    } finally {
      if (rsvpSubmitBtn) {
        rsvpSubmitBtn.disabled = false;
        rsvpSubmitBtn.textContent = "Send RSVP";
      }
    }
  });

  editRsvpBtn.addEventListener("click", () => {
    rsvpSuccess.hidden = true;
    rsvpForm.hidden = false;
  });

  const existingRsvp = loadRsvp();
  if (existingRsvp && existingRsvp.name) {
    document.getElementById("guestName").value = existingRsvp.name;
    attendanceSelect.value = existingRsvp.attendance || "attending";
    guestCountSelect.value =
      existingRsvp.guests && existingRsvp.guests !== "0" ? existingRsvp.guests : "2";
    document.getElementById("guestNote").value = existingRsvp.note || "";
    syncGuestCountState();
    showRsvpConfirmation(existingRsvp);
  }

  const revealTargets = Array.from(document.querySelectorAll(".reveal"));

  function revealVisibleElements() {
    revealTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add("is-visible");
      }
    });
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  }
})();
