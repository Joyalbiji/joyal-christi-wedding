(() => {
  const WEDDING_ISO = "2027-04-26T11:00:00+05:30";
  const RSVP_STORAGE_KEY = "joyal_christi_demo_rsvp";

  const coverOverlay = document.getElementById("coverOverlay");
  const openInviteBtn = document.getElementById("openInviteBtn");
  const calendarBtn = document.getElementById("calendarBtn");

  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  const statusEl = document.getElementById("countdownStatus");

  const rsvpForm = document.getElementById("rsvpForm");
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
      successSummary.textContent = `Your demo RSVP is recorded for ${guestLabel}. We look forward to celebrating with you on 26 April 2027 in Parakode, Adoor.`;
    } else {
      successSummary.textContent =
        "Your demo RSVP has been recorded as unable to attend. Thank you for sending your warm wishes to Joyal & Christi.";
    }

    rsvpForm.hidden = true;
    rsvpSuccess.hidden = false;
  }

  rsvpForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formError.hidden = true;

    const name = document.getElementById("guestName").value.trim();
    const attendance = attendanceSelect.value;
    const guests = guestCountSelect.value;
    const note = document.getElementById("guestNote").value.trim();

    if (!name) {
      formError.textContent = "Please enter your name before sending your RSVP.";
      formError.hidden = false;
      document.getElementById("guestName").focus();
      return;
    }

    const payload = { name, attendance, guests, note };
    saveRsvp(payload);
    showRsvpConfirmation(payload);
  });

  editRsvpBtn.addEventListener("click", () => {
    rsvpSuccess.hidden = true;
    rsvpForm.hidden = false;
  });

  const existingRsvp = loadRsvp();
  if (existingRsvp && existingRsvp.name) {
    document.getElementById("guestName").value = existingRsvp.name;
    attendanceSelect.value = existingRsvp.attendance || "attending";
    guestCountSelect.value = existingRsvp.guests || "2";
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
