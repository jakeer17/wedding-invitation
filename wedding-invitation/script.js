/**
 * Luxury Islamic Reception Invitation — Khaza Mohiddin M & S. Muskan
 * Pure Vanilla JavaScript (Tap-to-Reveal Gate, HTML5 Canvas Scratch, Reception Countdown, RSVP localStorage, Audio)
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigationAndHero();
  initMusicToggle();
  initScratchCard();
  initCountdown();
  initRsvpForm();
});

/* ==========================================================================
   1. TAP TO REVEAL GATE & QUICK NAVIGATION
   ========================================================================== */
function initNavigationAndHero() {
  const openBtn = document.getElementById('openInvitationBtn');
  const invitationMain = document.getElementById('invitationMain');
  const scratchSection = document.getElementById('scratch-section');
  const backToTopBtn = document.getElementById('backToTopBtn');
  const navToggle = document.getElementById('navToggle');
  const navDrawer = document.getElementById('quickNavDrawer');
  let isRevealed = false;

  if (openBtn && invitationMain) {
    openBtn.addEventListener('click', () => {
      if (!isRevealed) {
        isRevealed = true;
        document.body.classList.remove('invitation-locked');
        invitationMain.removeAttribute('hidden');
        invitationMain.classList.add('is-unlocked');
        if (navToggle) navToggle.removeAttribute('hidden');

        // Start scroll-reveal observer now that main sections are visible
        initScrollReveal();
      }

      if (scratchSection) {
        requestAnimationFrame(() => {
          scratchSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    });
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (navToggle && navDrawer) {
    navToggle.addEventListener('click', (event) => {
      event.stopPropagation();
      const isHidden = navDrawer.hasAttribute('hidden');
      if (isHidden) {
        navDrawer.removeAttribute('hidden');
        navToggle.setAttribute('aria-expanded', 'true');
      } else {
        navDrawer.setAttribute('hidden', '');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });

    navDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navDrawer.setAttribute('hidden', '');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (event) => {
      if (!navDrawer.hasAttribute('hidden') && !navDrawer.contains(event.target) && event.target !== navToggle) {
        navDrawer.setAttribute('hidden', '');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
}

/* ==========================================================================
   2. OPTIONAL BACKGROUND MUSIC (USER-INITIATED ONLY — NO AUTOPLAY)
   ========================================================================== */
function initMusicToggle() {
  const audio = document.getElementById('bgMusic');
  const toggleBtn = document.getElementById('musicToggle');
  const label = document.getElementById('musicLabel');

  if (!audio || !toggleBtn || !label) return;

  audio.volume = 0.4;

  const setUiState = (playing) => {
    toggleBtn.classList.toggle('is-playing', playing);
    toggleBtn.setAttribute('aria-pressed', String(playing));
    toggleBtn.setAttribute('aria-label', playing ? 'Pause background music' : 'Play background music');
    label.textContent = playing ? 'Music On' : 'Music Off';
  };

  toggleBtn.addEventListener('click', async () => {
    if (audio.paused) {
      try {
        await audio.play();
        setUiState(true);
      } catch {
        setUiState(false);
      }
    } else {
      audio.pause();
      setUiState(false);
    }
  });
}

/* ==========================================================================
   3. SCROLL REVEAL ANIMATIONS (INTERSECTION OBSERVER)
   ========================================================================== */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   4. SCRATCH TO REVEAL HEART (HTML5 CANVAS)
   ========================================================================== */
function initScratchCard() {
  const canvas = document.getElementById('scratchCanvas');
  const progressBar = document.getElementById('scratchProgressBar');
  const statusText = document.getElementById('scratchStatusText');
  const continueBtn = document.getElementById('continueAfterScratchBtn');
  const skipBtn = document.getElementById('skipScratchBtn');
  const invitationCardSection = document.getElementById('invitation-card');

  if (!canvas) return;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  const width = canvas.width;
  const height = canvas.height;
  let isScratching = false;
  let isCompleted = false;
  let lastPoint = null;
  let checkThrottle = 0;

  function drawHeartFoil() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = '#F2DDD9';
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2 + 12;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy + 118);
    ctx.bezierCurveTo(cx - 145, cy + 28, cx - 155, cy - 92, cx - 72, cy - 118);
    ctx.bezierCurveTo(cx - 26, cy - 132, cx, cy - 95, cx, cy - 72);
    ctx.bezierCurveTo(cx, cy - 95, cx + 26, cy - 132, cx + 72, cy - 118);
    ctx.bezierCurveTo(cx + 155, cy - 92, cx + 145, cy + 28, cx, cy + 118);
    ctx.closePath();

    const grad = ctx.createLinearGradient(40, 30, width - 40, height - 30);
    grad.addColorStop(0, '#DFB5A7');
    grad.addColorStop(0.35, '#B87968');
    grad.addColorStop(0.7, '#D5A767');
    grad.addColorStop(1, '#9E6152');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 4;
    ctx.strokeStyle = '#E8CC8F';
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 245, 224, 0.38)';
    const flecks = [
      [135, 110, 3], [225, 105, 2.5], [170, 145, 2],
      [115, 175, 2.5], [245, 170, 3], [185, 225, 2.5],
      [150, 200, 2], [215, 205, 2]
    ];
    flecks.forEach(([fx, fy, fr]) => {
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#FFF9F6';
    ctx.textAlign = 'center';
    ctx.font = '600 20px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Scratch Here', cx, cy - 10);
    ctx.font = '400 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255, 248, 244, 0.9)';
    ctx.fillText('Swipe or drag to reveal', cx, cy + 16);
    ctx.restore();
  }

  drawHeartFoil();

  function getCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * width,
      y: ((clientY - rect.top) / rect.height) * height
    };
  }

  function scratchAt(point) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 44;

    ctx.beginPath();
    if (lastPoint) {
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
    } else {
      ctx.arc(point.x, point.y, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    lastPoint = point;
  }

  function measureScratchedPercent() {
    const sampleX = 50;
    const sampleY = 50;
    const sampleW = 260;
    const sampleH = 240;
    const imageData = ctx.getImageData(sampleX, sampleY, sampleW, sampleH).data;
    let cleared = 0;
    let total = 0;

    for (let i = 3; i < imageData.length; i += 16) {
      total++;
      if (imageData[i] < 40) {
        cleared++;
      }
    }

    const percent = Math.min(100, Math.round((cleared / Math.max(1, total)) * 100));
    if (progressBar) progressBar.style.width = `${percent}%`;
    if (statusText && !isCompleted) {
      statusText.textContent = `Scratch the heart to reveal (${percent}%)`;
    }

    if (percent >= 42 && !isCompleted) {
      completeReveal();
    }
  }

  function completeReveal() {
    isCompleted = true;
    canvas.classList.add('is-faded');
    if (progressBar) progressBar.style.width = '100%';
    if (statusText) statusText.textContent = 'Alhamdulillah — Reception Revealed!';
    if (continueBtn) continueBtn.classList.add('is-shown');
    if (skipBtn) skipBtn.style.display = 'none';
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (isCompleted) return;
    isScratching = true;
    canvas.setPointerCapture(e.pointerId);
    lastPoint = null;
    scratchAt(getCanvasCoords(e.clientX, e.clientY));
    measureScratchedPercent();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isScratching || isCompleted) return;
    scratchAt(getCanvasCoords(e.clientX, e.clientY));
    checkThrottle++;
    if (checkThrottle % 4 === 0) {
      measureScratchedPercent();
    }
  });

  const endScratch = () => {
    if (!isScratching) return;
    isScratching = false;
    lastPoint = null;
    if (!isCompleted) measureScratchedPercent();
  };

  canvas.addEventListener('pointerup', endScratch);
  canvas.addEventListener('pointercancel', endScratch);

  if (skipBtn) {
    skipBtn.addEventListener('click', completeReveal);
  }

  if (continueBtn && invitationCardSection) {
    continueBtn.addEventListener('click', () => {
      invitationCardSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
}

/* ==========================================================================
   5. RECEPTION COUNTDOWN TIMER (22 DECEMBER 2026 AT 1:30 PM IST)
   ========================================================================== */
function initCountdown() {
  const daysEl = document.getElementById('cdDays');
  const hoursEl = document.getElementById('cdHours');
  const minsEl = document.getElementById('cdMinutes');
  const secsEl = document.getElementById('cdSeconds');
  const gridEl = document.getElementById('countdownGrid');
  const completeMsg = document.getElementById('countdownCompleteMsg');

  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  // Reception Date: Tuesday, 22 December 2026 at 1:30 PM (Ballari, India Standard Time +05:30)
  const receptionDate = new Date('2026-12-22T13:30:00+05:30').getTime();

  function pad(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function updateTimer() {
    const now = Date.now();
    const diff = receptionDate - now;

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      secsEl.textContent = '00';
      if (gridEl) gridEl.style.opacity = '0.55';
      if (completeMsg) completeMsg.removeAttribute('hidden');
      return false;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minsEl.textContent = pad(minutes);
    secsEl.textContent = pad(seconds);
    return true;
  }

  if (updateTimer()) {
    const timerId = setInterval(() => {
      if (!updateTimer()) {
        clearInterval(timerId);
      }
    }, 1000);
  }
}

/* ==========================================================================
   6. RSVP FORM VALIDATION & LOCALSTORAGE PERSISTENCE
   ========================================================================== */
function initRsvpForm() {
  const STORAGE_KEY = 'khaza_muskan_wedding_rsvps_v1';
  const form = document.getElementById('rsvpForm');
  const nameInput = document.getElementById('guestName');
  const phoneInput = document.getElementById('guestPhone');
  const countInput = document.getElementById('guestCount');
  const messageInput = document.getElementById('guestMessage');

  const nameErr = document.getElementById('guestNameError');
  const phoneErr = document.getElementById('guestPhoneError');
  const countErr = document.getElementById('guestCountError');

  const successBox = document.getElementById('rsvpSuccessBox');
  const successText = document.getElementById('rsvpSuccessText');
  const savedWrapper = document.getElementById('savedRsvpsWrapper');
  const savedList = document.getElementById('savedRsvpsList');
  const clearBtn = document.getElementById('clearRsvpsBtn');

  if (!form || !nameInput || !phoneInput || !countInput) return;

  function readStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function writeStorage(entries) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
      return true;
    } catch {
      return false;
    }
  }

  function renderSavedEntries() {
    if (!savedWrapper || !savedList) return;
    const entries = readStorage();
    savedList.innerHTML = '';

    if (!entries.length) {
      savedWrapper.setAttribute('hidden', '');
      return;
    }

    savedWrapper.removeAttribute('hidden');
    entries.forEach((entry) => {
      const li = document.createElement('li');
      li.className = 'saved-rsvp-item';

      const strong = document.createElement('strong');
      strong.textContent = entry.name;

      const meta = document.createElement('span');
      meta.textContent = ` — Attending: ${entry.attending} (${entry.guests} guest${entry.guests > 1 ? 's' : ''}) • ${entry.phone}`;

      li.appendChild(strong);
      li.appendChild(meta);

      if (entry.message) {
        const msgP = document.createElement('p');
        msgP.textContent = `“${entry.message}”`;
        msgP.style.marginTop = '0.25rem';
        msgP.style.fontStyle = 'italic';
        li.appendChild(msgP);
      }

      savedList.appendChild(li);
    });
  }

  function setError(input, errEl, message) {
    if (errEl) errEl.textContent = message;
    input.classList.toggle('has-error', Boolean(message));
  }

  function validateForm() {
    let valid = true;
    const nameVal = nameInput.value.trim();
    const phoneVal = phoneInput.value.trim();
    const digitsOnly = phoneVal.replace(/\D/g, '');
    const countVal = Number(countInput.value);

    if (nameVal.length < 2) {
      setError(nameInput, nameErr, 'Please enter your full name (at least 2 characters).');
      valid = false;
    } else {
      setError(nameInput, nameErr, '');
    }

    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      setError(phoneInput, phoneErr, 'Please enter a valid phone number (7–15 digits).');
      valid = false;
    } else {
      setError(phoneInput, phoneErr, '');
    }

    if (!Number.isInteger(countVal) || countVal < 1 || countVal > 20) {
      setError(countInput, countErr, 'Please enter a guest count between 1 and 20.');
      valid = false;
    } else {
      setError(countInput, countErr, '');
    }

    return valid;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const attendingRadio = form.querySelector('input[name="attending"]:checked');
    const attending = attendingRadio ? attendingRadio.value : 'Yes';

    const entry = {
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),
      attending,
      guests: Number(countInput.value),
      message: messageInput ? messageInput.value.trim() : '',
      savedAt: new Date().toISOString()
    };

    const existing = readStorage();
    existing.unshift(entry);
    const savedOk = writeStorage(existing);

    if (successBox && successText) {
      successBox.removeAttribute('hidden');
      successText.textContent = savedOk
        ? `Thank you, ${entry.name}! Your RSVP (${entry.attending}, ${entry.guests} guest${entry.guests > 1 ? 's' : ''}) has been saved in this browser's local storage.`
        : `Thank you, ${entry.name}! Your RSVP details were validated (browser storage is currently unavailable).`;
    }

    renderSavedEntries();
    form.reset();
    countInput.value = '1';
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      renderSavedEntries();
      if (successBox) successBox.setAttribute('hidden', '');
    });
  }

  renderSavedEntries();
}
