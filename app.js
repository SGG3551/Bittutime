// =========================================================================
// 1. SUPABASE CONFIGURATION & FIXED PASSWORD HASH (3551):
// =========================================================================
const SUPABASE_URL = "https://ynutnrpcleetfeizmneo.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_pYgVSZav5LqForKOuR2v_w_48Qzri32";
const BUCKET_NAME = "shared-gallery";

const PASSWORD_SALT = "stealth_vault_2026:";
const FIXED_PASSWORD_HASH = "12c528a98cfdaa8507005e87dab5f15b5fea54aa3034b8e4103d4b4fa2f10d68"; // 3551
const PBKDF2_ITERATIONS = 150000;
const MAX_CLOUD_FILE_BYTES = 48 * 1024 * 1024;

(() => {
  const topHeader = document.getElementById("top-header");
  const sggBtn = document.getElementById("sgg-btn");
  const sggFullname = document.getElementById("sgg-fullname");
  const weatherBtns = Array.from(document.querySelectorAll(".w-btn"));
  const weatherCanvas = document.getElementById("weather-canvas");
  const sunnyOrb = document.getElementById("sunny-orb");
  const wCtx = weatherCanvas ? weatherCanvas.getContext("2d") : null;

  const pageDotsWrap = document.getElementById("page-dots");
  const pageDots = Array.from(document.querySelectorAll(".p-dot"));
  const scrollUpBtn = document.getElementById("scroll-up-btn");
  const scrollDownBtn = document.getElementById("scroll-down-btn");
  const decoyView = document.getElementById("decoy-view");
  const vSections = Array.from(document.querySelectorAll(".v-section"));
  const tfSlides = Array.from(document.querySelectorAll(".p2-tf-slide"));

  const clockHmEl = document.getElementById("clock-hm");
  const clockSecEl = document.getElementById("clock-sec");
  const clockAmpmEl = document.getElementById("clock-ampm");
  const clockMsEl = document.getElementById("clock-ms");
  const clockDateEl = document.getElementById("clock-date");
  const engineStartBtn = document.getElementById("engine-start-btn");
  const engineBtnState = document.getElementById("engine-btn-state");
  const cornerTrigger = document.getElementById("corner-trigger");

  const unlockModal = document.getElementById("unlock-modal");
  const unlockClose = document.getElementById("unlock-close");
  const unlockForm = document.getElementById("unlock-form");
  const passphraseInput = document.getElementById("passphrase-input");
  const unlockBtn = document.getElementById("unlock-btn");
  const unlockEnvNote = document.getElementById("unlock-env-note");

  const galleryView = document.getElementById("gallery-view");
  const setupBanner = document.getElementById("setup-banner");
  const syncBadge = document.getElementById("sync-badge");
  const searchInput = document.getElementById("search-input");
  const refreshBtn = document.getElementById("refresh-btn");
  const downloadAllBtn = document.getElementById("download-all-btn");
  const lockBtn = document.getElementById("lock-btn");

  const photoInput = document.getElementById("photo-input");
  const videoInput = document.getElementById("video-input");
  const audioInput = document.getElementById("audio-input");
  const addPhotoBtn = document.getElementById("add-photo-btn");
  const addVideoBtn = document.getElementById("add-video-btn");
  const addAudioBtn = document.getElementById("add-audio-btn");
  const uploadFolderSelect = document.getElementById("upload-folder-select");
  const newFolderBtn = document.getElementById("new-folder-btn");
  const folderTabsEl = document.getElementById("folder-tabs");
  const photoCountEl = document.getElementById("photo-count");
  const photoGridWrap = document.getElementById("photo-grid-wrap");

  const lightbox = document.getElementById("lightbox");
  const lbStage = document.getElementById("lb-stage");
  const lbCounter = document.getElementById("lb-counter");
  const lbFilename = document.getElementById("lb-filename");
  const lbAutoplay = document.getElementById("lb-autoplay");
  const lbDownload = document.getElementById("lb-download");
  const lbClose = document.getElementById("lb-close");
  const lbPrev = document.getElementById("lb-prev");
  const lbNext = document.getElementById("lb-next");
  const lbImg = document.getElementById("lb-img");
  const lbVideo = document.getElementById("lb-video");
  const lbAudioBox = document.getElementById("lb-audio-box");
  const lbAudioTitle = document.getElementById("lb-audio-title");
  const lbAudio = document.getElementById("lb-audio");

  const uploadPanel = document.getElementById("upload-panel");
  const upLabel = document.getElementById("up-label");
  const upPct = document.getElementById("up-pct");
  const upFill = document.getElementById("up-fill");
  const toastStack = document.getElementById("toast-stack");

  let isLocked = true, currentPageIdx = 0;
  let sb = null, vaultId = null, sessionKey = null, realtimeChannel = null;
  let allCloudItems = [], filteredItems = [], activeFolderFilter = "ALL";
  let lbIndex = 0, autoplayTimer = null, lastTapTime = 0, clockRaf = null;

  // =========================================================================
  // A. SMOOTH LUXURY RACING SOUND ENGINE (LOW VOLUME, WARM EXHAUST, NO HARSH BUZZ)
  // =========================================================================
  let audioCtx = null;
  let engineRunning = false;
  let entrySoundPlayed = false;
  let activeRaceNodes = [];

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function stopContinuousRaceSound() {
    activeRaceNodes.forEach((n) => { try { n.stop(); } catch {} });
    activeRaceNodes = [];
  }

  // Smooth, warm, low-volume 6.5-second multi-gear racing acceleration
  function playContinuousRacingSound(variant = "race") {
    const ctx = ensureAudio();
    if (!ctx || ctx.state !== "running") return false;
    stopContinuousRacingSound();

    const now = ctx.currentTime;
    const totalDur = 6.5;

    const oscWarm = ctx.createOscillator();
    const oscSub = ctx.createOscillator();
    const oscTurbo = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const masterGain = ctx.createGain();
    const turboGain = ctx.createGain();

    // Warm sine + triangle blend avoids buzzy sawtooth harshness
    oscWarm.type = "triangle";
    oscSub.type = "sine";
    oscTurbo.type = "sine";

    const base = variant === "start" ? 50 : 62;

    // 3 smooth gear shifts over 6.5 seconds
    oscWarm.frequency.setValueAtTime(base, now);
    oscWarm.frequency.exponentialRampToValueAtTime(base * 2.1, now + 1.8);  // Gear 1
    oscWarm.frequency.exponentialRampToValueAtTime(base * 1.4, now + 2.05); // Shift
    oscWarm.frequency.exponentialRampToValueAtTime(base * 2.4, now + 4.1);  // Gear 2
    oscWarm.frequency.exponentialRampToValueAtTime(base * 1.65, now + 4.35);// Shift
    oscWarm.frequency.exponentialRampToValueAtTime(base * 2.6, now + 6.3);  // Gear 3

    oscSub.frequency.setValueAtTime(base * 0.5, now);
    oscSub.frequency.exponentialRampToValueAtTime(base * 1.05, now + 1.8);
    oscSub.frequency.exponentialRampToValueAtTime(base * 0.7, now + 2.05);
    oscSub.frequency.exponentialRampToValueAtTime(base * 1.2, now + 4.1);
    oscSub.frequency.exponentialRampToValueAtTime(base * 0.82, now + 4.35);
    oscSub.frequency.exponentialRampToValueAtTime(base * 1.3, now + 6.3);

    // Subtle soft turbo whistle
    oscTurbo.frequency.setValueAtTime(340, now);
    oscTurbo.frequency.exponentialRampToValueAtTime(760, now + 1.8);
    oscTurbo.frequency.exponentialRampToValueAtTime(480, now + 2.05);
    oscTurbo.frequency.exponentialRampToValueAtTime(860, now + 4.1);
    oscTurbo.frequency.exponentialRampToValueAtTime(540, now + 4.35);
    oscTurbo.frequency.exponentialRampToValueAtTime(920, now + 6.3);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(190, now);
    filter.frequency.linearRampToValueAtTime(360, now + 4.0);
    filter.frequency.linearRampToValueAtTime(280, now + totalDur);

    // Gentle comfortable volume (never loud/ugly)
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.075, now + 0.35);
    masterGain.gain.setValueAtTime(0.07, now + 5.3);
    masterGain.gain.exponentialRampToValueAtTime(0.0008, now + totalDur);

    turboGain.gain.value = 0.008;

    oscWarm.connect(filter);
    oscSub.connect(filter);
    oscTurbo.connect(turboGain);
    turboGain.connect(masterGain);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    oscWarm.start(now); oscSub.start(now); oscTurbo.start(now);
    oscWarm.stop(now + totalDur + 0.05);
    oscSub.stop(now + totalDur + 0.05);
    oscTurbo.stop(now + totalDur + 0.05);

    activeRaceNodes = [oscWarm, oscSub, oscTurbo];
    return true;
  }

  // Distinct smooth Engine Ignition + Luxury Acceleration (for bottom-left Engine Start button)
  function playEngineIgnitionAndRun() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Soft starter pulses
    [0, 0.16, 0.32].forEach((off) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(48, now + off);
      o.frequency.linearRampToValueAtTime(64, now + off + 0.11);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.06, now + off + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.13);
      o.connect(g); g.connect(ctx.destination);
      o.start(now + off); o.stop(now + off + 0.14);
    });
    setTimeout(() => { if (engineRunning) playContinuousRacingSound("start"); }, 460);
  }

  // Short crisp smooth shift blip for Page 3 tools (Calculator / Timer / Compass)
  function playSoftShiftBlip(brand = "mercedes") {
    const ctx = ensureAudio();
    if (!ctx || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const dur = 0.16;
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "triangle";
    const startF = brand === "bmw" ? 88 : 66;
    o.frequency.setValueAtTime(startF, now);
    o.frequency.exponentialRampToValueAtTime(startF * 1.65, now + dur * 0.5);
    o.frequency.exponentialRampToValueAtTime(startF * 1.1, now + dur);

    f.type = "lowpass"; f.frequency.value = 320;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.055, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    o.connect(f); f.connect(g); g.connect(ctx.destination);
    o.start(now); o.stop(now + dur + 0.02);
  }

  if (engineStartBtn) {
    engineStartBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      entrySoundPlayed = true;
      if (engineRunning) {
        engineRunning = false;
        engineStartBtn.classList.remove("engine-on");
        if (engineBtnState) engineBtnState.textContent = "START";
        stopContinuousRacingSound();
      } else {
        engineRunning = true;
        engineStartBtn.classList.add("engine-on");
        if (engineBtnState) engineBtnState.textContent = "STOP";
        playEngineIgnitionAndRun();
      }
    });
  }

  function tryPlayEntryRaceSound() {
    if (entrySoundPlayed || !isLocked) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    if (ctx.state === "running") {
      entrySoundPlayed = true;
      playContinuousRacingSound("race");
    } else {
      ctx.resume().then(() => {
        if (!entrySoundPlayed && isLocked) {
          entrySoundPlayed = true;
          playContinuousRacingSound("race");
        }
      }).catch(() => {});
    }
  }
  window.addEventListener("load", tryPlayEntryRaceSound);
  ["pointerdown", "keydown", "touchstart"].forEach((evt) => {
    document.addEventListener(evt, () => {
      ensureAudio();
      if (!entrySoundPlayed && isLocked) tryPlayEntryRaceSound();
    }, { once: true });
  });

  // =========================================================================
  // B. TOP HEADER: SGG REVEAL + WEATHER PARTICLES (RAINY / SUNNY / WINTER)
  // =========================================================================
  if (sggBtn && sggFullname) {
    sggBtn.addEventListener("click", () => sggFullname.classList.toggle("open"));
  }

  let activeWeather = "rainy";
  let particles = [], snowDriftPile = [], sunRayAngle = 0;

  function resizeWeatherCanvas() {
    if (!weatherCanvas) return;
    weatherCanvas.width = window.innerWidth;
    weatherCanvas.height = window.innerHeight;
    initParticles();
  }

  function initParticles() {
    if (!weatherCanvas) return;
    particles = [];
    const w = weatherCanvas.width, h = weatherCanvas.height;
    if (activeWeather === "rainy") {
      for (let i = 0; i < 120; i++) particles.push({ x: Math.random() * w, y: Math.random() * h, len: 14 + Math.random() * 14, sp: 11 + Math.random() * 8 });
    } else if (activeWeather === "winter") {
      for (let i = 0; i < 90; i++) particles.push({ x: Math.random() * w, y: Math.random() * h, r: 1.5 + Math.random() * 3, vy: 0.9 + Math.random() * 1.4, vx: (Math.random() - 0.5) * 0.7 });
      snowDriftPile = new Array(Math.ceil(w / 10)).fill(2);
    } else {
      for (let i = 0; i < 42; i++) particles.push({ x: Math.random() * w, y: Math.random() * h, r: 1.2 + Math.random() * 2.5, a: Math.random() * 6.28, vx: 0.15 + Math.random() * 0.25, vy: -0.15 + Math.random() * 0.3 });
    }
  }

  function renderWeatherLoop() {
    if (!isLocked || !wCtx || !weatherCanvas) return;
    const w = weatherCanvas.width, h = weatherCanvas.height;
    wCtx.clearRect(0, 0, w, h);

    if (activeWeather === "rainy") {
      wCtx.strokeStyle = "rgba(186, 230, 253, 0.36)";
      wCtx.lineWidth = 1.2;
      wCtx.beginPath();
      for (const p of particles) {
        wCtx.moveTo(p.x, p.y); wCtx.lineTo(p.x - 3, p.y + p.len);
        p.x -= 1.2; p.y += p.sp;
        if (p.y > h) { p.y = -20; p.x = Math.random() * (w + 40); }
      }
      wCtx.stroke();
    } else if (activeWeather === "winter") {
      wCtx.fillStyle = "rgba(240, 249, 255, 0.82)";
      for (const p of particles) {
        wCtx.beginPath(); wCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); wCtx.fill();
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.35; p.y += p.vy;
        if (p.y >= h - 4) {
          const idx = Math.max(0, Math.min(snowDriftPile.length - 1, Math.floor(p.x / 10)));
          if (snowDriftPile[idx] < 16) snowDriftPile[idx] += 0.25;
          p.y = -8; p.x = Math.random() * w;
        }
      }
      wCtx.fillStyle = "rgba(224, 242, 254, 0.28)";
      for (let i = 0; i < snowDriftPile.length; i++) wCtx.fillRect(i * 10, h - snowDriftPile[i], 11, snowDriftPile[i]);
    } else {
      sunRayAngle += 0.004;
      const sx = w * 0.84, sy = 40;
      [2.25, 2.48, 2.72, 2.95, 3.18].forEach((baseA, idx) => {
        const a = baseA + Math.sin(sunRayAngle + idx) * 0.035;
        const spread = 0.065 + (idx % 2) * 0.03;
        const len = Math.max(w, h) * 1.4;
        const grad = wCtx.createLinearGradient(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
        grad.addColorStop(0, "rgba(254, 240, 138, 0.14)");
        grad.addColorStop(0.45, "rgba(251, 191, 36, 0.05)");
        grad.addColorStop(1, "rgba(251, 191, 36, 0)");
        wCtx.fillStyle = grad;
        wCtx.beginPath(); wCtx.moveTo(sx, sy);
        wCtx.lineTo(sx + Math.cos(a - spread) * len, sy + Math.sin(a - spread) * len);
        wCtx.lineTo(sx + Math.cos(a + spread) * len, sy + Math.sin(a + spread) * len);
        wCtx.closePath(); wCtx.fill();
      });

      [
        { t: 0.22, r: 34, c: "rgba(254, 240, 138, 0.09)" },
        { t: 0.38, r: 18, c: "rgba(251, 146, 60, 0.11)" },
        { t: 0.56, r: 52, c: "rgba(125, 211, 252, 0.07)" },
        { t: 0.72, r: 24, c: "rgba(253, 224, 71, 0.08)" }
      ].forEach((fl) => {
        wCtx.fillStyle = fl.c;
        wCtx.beginPath(); wCtx.arc(sx - fl.t * (w * 0.68), sy + fl.t * (h * 0.68), fl.r, 0, Math.PI * 2); wCtx.fill();
      });

      for (const p of particles) {
        p.a += 0.025; p.x += p.vx; p.y += p.vy;
        if (p.x > w) p.x = 0; if (p.y > h) p.y = 0; if (p.y < 0) p.y = h;
        wCtx.fillStyle = `rgba(254, 240, 138, ${0.18 + Math.abs(Math.sin(p.a)) * 0.32})`;
        wCtx.beginPath(); wCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); wCtx.fill();
      }
    }
    requestAnimationFrame(renderWeatherLoop);
  }

  weatherBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeWeather = btn.dataset.weather;
      document.documentElement.setAttribute("data-weather", activeWeather);
      weatherBtns.forEach((b) => b.classList.toggle("active", b === btn));
      initParticles();
    });
  });

  if (weatherCanvas && wCtx) {
    window.addEventListener("resize", resizeWeatherCanvas);
    resizeWeatherCanvas();
    requestAnimationFrame(renderWeatherLoop);
  }

  // =========================================================================
  // C. PAGE 1: 12-HOUR CLOCK (SMALL SECONDS) + TRANSFORMERS TRIGGER + PAGE 2 SLIDES
  // =========================================================================
  function tickClock() {
    if (!isLocked) { clockRaf = null; return; }
    const now = new Date();
    const rawH = now.getHours();
    const h12 = String(rawH % 12 || 12).padStart(2, "0");
    const m = String(now.getMinutes()).padStart(2, "0");
    const s = String(now.getSeconds()).padStart(2, "0");
    const ms = "." + String(now.getMilliseconds()).padStart(3, "0");
    const ampm = rawH >= 12 ? "PM" : "AM";

    if (clockHmEl) clockHmEl.textContent = `${h12}:${m}`;
    if (clockSecEl) clockSecEl.textContent = `:${s}`;
    if (clockAmpmEl) clockAmpmEl.textContent = ampm;
    if (clockMsEl) clockMsEl.textContent = ms;
    if (clockDateEl) clockDateEl.textContent = now.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
    clockRaf = requestAnimationFrame(tickClock);
  }
  function startClock() { if (!clockRaf) clockRaf = requestAnimationFrame(tickClock); }
  function stopClock() { if (clockRaf) { cancelAnimationFrame(clockRaf); clockRaf = null; } }
  startClock();

  // Cycle 5 Transformers background pictures on Page 2 every 5 seconds
  let p2TfIdx = 0;
  if (tfSlides.length > 1) {
    setInterval(() => {
      if (!isLocked) return;
      p2TfIdx = (p2TfIdx + 1) % tfSlides.length;
      tfSlides.forEach((el, i) => el.classList.toggle("active", i === p2TfIdx));
    }, 5000);
  }

  if (cornerTrigger) {
    cornerTrigger.addEventListener("click", (e) => {
      e.preventDefault();
      cornerTrigger.classList.remove("tf-animating");
      void cornerTrigger.offsetWidth;
      cornerTrigger.classList.add("tf-animating");

      const now = Date.now();
      if (lastTapTime !== 0 && now - lastTapTime <= 1000) {
        lastTapTime = 0;
        passphraseInput.value = "";
        unlockEnvNote.style.display = "none";
        unlockModal.classList.remove("hidden");
        unlockModal.setAttribute("aria-hidden", "false");
        requestAnimationFrame(() => passphraseInput.focus());
      } else {
        lastTapTime = now;
      }
    });
  }

  // =========================================================================
  // D. VERTICAL SCROLL UP/DOWN + PAGE 2 RACING SOUND
  // =========================================================================
  function goToPage(idx) {
    currentPageIdx = Math.max(0, Math.min(vSections.length - 1, idx));
    vSections[currentPageIdx]?.scrollIntoView({ behavior: "smooth" });
  }

  if (scrollUpBtn) scrollUpBtn.addEventListener("click", () => goToPage(currentPageIdx - 1));
  if (scrollDownBtn) scrollDownBtn.addEventListener("click", () => goToPage(currentPageIdx + 1));
  pageDots.forEach((dot) => dot.addEventListener("click", () => goToPage(Number(dot.dataset.page) || 0)));

  let prevSectionIdx = 0;
  if (decoyView) {
    decoyView.addEventListener("scroll", () => {
      currentPageIdx = Math.round(decoyView.scrollTop / (window.innerHeight || 1));
      pageDots.forEach((d, i) => d.classList.toggle("active", i === currentPageIdx));
      if (currentPageIdx !== prevSectionIdx) {
        prevSectionIdx = currentPageIdx;
        if (currentPageIdx === 1) {
          playContinuousRacingSound("race");
        }
      }
    }, { passive: true });
  }

  document.querySelectorAll(".h-arrow").forEach((btn) => {
    btn.addEventListener("click", () => {
      const track = document.getElementById(btn.dataset.scrollTarget);
      if (!track) return;
      const dir = Number(btn.dataset.dir) || 1;
      track.scrollBy({ left: dir * track.clientWidth, behavior: "smooth" });
    });
  });

  // =========================================================================
  // E. PAGE 3 TOOLS (SOFT ENGINE SHIFT BLIPS ON CLICK, KEYPAD & HOVER)
  // =========================================================================
  let lastHoverSound = 0;
  document.querySelectorAll(".tool-hover-sound, #calc-widget").forEach((w) => {
    w.addEventListener("mouseenter", () => {
      const now = Date.now();
      if (now - lastHoverSound > 450) {
        lastHoverSound = now;
        playSoftShiftBlip(Math.random() > 0.5 ? "bmw" : "mercedes");
      }
    });
  });

  const calcWidget = document.getElementById("calc-widget");
  const calcKbBadge = document.getElementById("calc-kb-badge");
  const calcExprEl = document.getElementById("calc-expr");
  const calcResEl = document.getElementById("calc-res");
  let calcStr = "", calcFocused = false;

  function evalCalc(expr) {
    const clean = expr.replace(/[^0-9+\-*/.%()]/g, "");
    if (!clean) return "0";
    try {
      const val = Function(`"use strict"; return (${clean});`)();
      if (typeof val === "number" && isFinite(val)) return String(Number(val.toPrecision(10)));
      return "Error";
    } catch { return "Error"; }
  }

  function handleCalcKey(k) {
    playSoftShiftBlip(k === "=" ? "mercedes" : "bmw");
    if (k === "C") { calcStr = ""; calcExprEl.textContent = "0"; calcResEl.textContent = "0"; }
    else if (k === "BS") { calcStr = calcStr.slice(0, -1); calcExprEl.textContent = calcStr || "0"; }
    else if (k === "=") {
      const res = evalCalc(calcStr);
      calcResEl.textContent = res;
      if (res !== "Error") calcStr = res;
    } else {
      calcStr += k;
      calcExprEl.textContent = calcStr;
      if (/[0-9)]$/.test(calcStr)) {
        const preview = evalCalc(calcStr);
        if (preview !== "Error") calcResEl.textContent = preview;
      }
    }
  }

  if (calcWidget) {
    calcWidget.addEventListener("click", () => {
      calcFocused = true;
      calcWidget.classList.add("kb-active");
      if (calcKbBadge) calcKbBadge.textContent = "Keyboard Active";
      calcWidget.focus();
    });
    calcWidget.addEventListener("blur", (e) => {
      if (e.relatedTarget && calcWidget.contains(e.relatedTarget)) return;
      calcFocused = false;
      calcWidget.classList.remove("kb-active");
      if (calcKbBadge) calcKbBadge.textContent = "Click to type";
    });
  }

  document.querySelectorAll(".ck").forEach((btn) => {
    btn.addEventListener("click", () => handleCalcKey(btn.dataset.k));
  });

  document.addEventListener("keydown", (e) => {
    if (lightbox && !lightbox.classList.contains("hidden")) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") stepLightbox(-1);
      else if (e.key === "ArrowRight") stepLightbox(1);
      return;
    }
    if (unlockModal && !unlockModal.classList.contains("hidden")) {
      if (e.key === "Escape") closeUnlockModal();
      return;
    }
    if (!isLocked) return;
    if (e.target && e.target.matches("input, textarea")) return;

    if (calcFocused || currentPageIdx === 2) {
      if (/^[0-9+\-*/.%()]$/.test(e.key)) { e.preventDefault(); handleCalcKey(e.key); return; }
      if (e.key === "Enter" || e.key === "=") { e.preventDefault(); handleCalcKey("="); return; }
      if (e.key === "Backspace") { e.preventDefault(); handleCalcKey("BS"); return; }
      if (e.key === "Escape" || e.key.toLowerCase() === "c") { handleCalcKey("C"); return; }
    }

    if (e.key === "ArrowDown") { e.preventDefault(); goToPage(currentPageIdx + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); goToPage(currentPageIdx - 1); }
  });

  // Compass
  const compassNeedle = document.getElementById("compass-needle");
  const compassReadout = document.getElementById("compass-readout");
  const compassSlider = document.getElementById("compass-slider");
  const compassSensorBtn = document.getElementById("compass-sensor-btn");

  function setCompassHeading(deg) {
    const d = Math.round(((deg % 360) + 360) % 360);
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    if (compassNeedle) compassNeedle.style.transform = `rotate(${d}deg)`;
    if (compassReadout) compassReadout.textContent = `${d}° ${dirs[Math.round(d / 45) % 8]}`;
    if (compassSlider) compassSlider.value = d;
  }
  if (compassSlider) compassSlider.addEventListener("input", () => setCompassHeading(Number(compassSlider.value)));
  function handleOrientation(e) {
    const h = typeof e.webkitCompassHeading === "number" ? e.webkitCompassHeading : (typeof e.alpha === "number" ? 360 - e.alpha : null);
    if (h !== null) setCompassHeading(h);
  }
  if (compassSensorBtn) {
    compassSensorBtn.addEventListener("click", async () => {
      playSoftShiftBlip("bmw");
      if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
        try { const p = await DeviceOrientationEvent.requestPermission(); if (p === "granted") window.addEventListener("deviceorientation", handleOrientation, true); } catch {}
      } else if ("ondeviceorientationabsolute" in window) {
        window.addEventListener("deviceorientationabsolute", handleOrientation, true);
      } else {
        window.addEventListener("deviceorientation", handleOrientation, true);
      }
      showToast("Compass sensor active (or use slider)");
    });
  }
  if ("ondeviceorientation" in window && typeof DeviceOrientationEvent?.requestPermission !== "function") {
    window.addEventListener("deviceorientation", handleOrientation, true);
  }

  // Timer
  const timerDisplay = document.getElementById("timer-display");
  const timerMinInp = document.getElementById("timer-min");
  const timerSecInp = document.getElementById("timer-sec");
  const timerStartBtn = document.getElementById("timer-start");
  const timerResetBtn = document.getElementById("timer-reset");
  let timerRem = 300, timerInterval = null;

  function renderTimer() { if (timerDisplay) timerDisplay.textContent = `${String(Math.floor(timerRem / 60)).padStart(2, "0")}:${String(timerRem % 60).padStart(2, "0")}`; }
  document.querySelectorAll(".timer-presets [data-sec]").forEach((b) => {
    b.addEventListener("click", () => {
      playSoftShiftBlip("bmw");
      clearInterval(timerInterval); timerInterval = null; if (timerStartBtn) timerStartBtn.textContent = "Start";
      timerRem = Number(b.dataset.sec) || 60;
      if (timerMinInp) timerMinInp.value = Math.floor(timerRem / 60);
      if (timerSecInp) timerSecInp.value = timerRem % 60;
      renderTimer();
    });
  });
  [timerMinInp, timerSecInp].forEach((inp) => inp && inp.addEventListener("change", () => {
    if (timerInterval) return;
    timerRem = Math.max(0, (Number(timerMinInp.value) || 0) * 60 + Math.min(59, Number(timerSecInp.value) || 0));
    renderTimer();
  }));
  if (timerStartBtn) {
    timerStartBtn.addEventListener("click", () => {
      playSoftShiftBlip("mercedes");
      if (timerInterval) { clearInterval(timerInterval); timerInterval = null; timerStartBtn.textContent = "Start"; return; }
      if (timerRem <= 0) timerRem = Math.max(1, (Number(timerMinInp?.value) || 0) * 60 + (Number(timerSecInp?.value) || 0));
      timerStartBtn.textContent = "Pause";
      timerInterval = setInterval(() => {
        timerRem--; renderTimer();
        if (timerRem <= 0) {
          clearInterval(timerInterval); timerInterval = null; timerStartBtn.textContent = "Start";
          playSoftShiftBlip("bmw"); showToast("Timer finished!");
        }
      }, 1000);
    });
  }
  if (timerResetBtn) {
    timerResetBtn.addEventListener("click", () => {
      playSoftShiftBlip("bmw");
      clearInterval(timerInterval); timerInterval = null; if (timerStartBtn) timerStartBtn.textContent = "Start";
      timerRem = (Number(timerMinInp?.value) || 0) * 60 + (Number(timerSecInp?.value) || 0);
      renderTimer();
    });
  }

  // Weather Widget
  const weatherForm = document.getElementById("weather-form");
  const weatherCityInp = document.getElementById("weather-city-input");
  const weatherLocBtn = document.getElementById("weather-loc-btn");
  const weatherTempEl = document.getElementById("weather-temp");
  const weatherDescEl = document.getElementById("weather-desc");
  const weatherMetaEl = document.getElementById("weather-meta");

  function wmoText(c) {
    if (c === 0) return "Clear Sky";
    if (c <= 3) return "Partly Cloudy";
    if (c <= 48) return "Foggy";
    if (c <= 67) return "Rain";
    if (c <= 77) return "Snow";
    if (c <= 82) return "Showers";
    return "Thunderstorm";
  }
  async function fetchWeatherCoords(lat, lon, label) {
    if (!weatherDescEl) return;
    try {
      weatherDescEl.textContent = "Loading...";
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`);
      const d = await r.json(); const cur = d.current;
      if (weatherTempEl) weatherTempEl.textContent = `${Math.round(cur.temperature_2m)}°C`;
      weatherDescEl.textContent = `${label} • ${wmoText(cur.weather_code)}`;
      if (weatherMetaEl) weatherMetaEl.textContent = `Wind: ${cur.wind_speed_10m} km/h • Humidity: ${cur.relative_humidity_2m}%`;
    } catch { weatherDescEl.textContent = "Weather unavailable offline"; }
  }
  if (weatherForm) {
    weatherForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const city = weatherCityInp?.value.trim(); if (!city) return;
      try {
        const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
        const d = await r.json();
        if (!d.results?.length) { weatherDescEl.textContent = "City not found"; return; }
        fetchWeatherCoords(d.results[0].latitude, d.results[0].longitude, d.results[0].name);
      } catch { weatherDescEl.textContent = "Search failed"; }
    });
  }
  if (weatherLocBtn) {
    weatherLocBtn.addEventListener("click", () => {
      if (!navigator.geolocation) return;
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeatherCoords(pos.coords.latitude, pos.coords.longitude, "My Location"),
        () => fetchWeatherCoords(17.385, 78.4867, "Hyderabad")
      );
    });
  }
  fetchWeatherCoords(17.385, 78.4867, "Hyderabad");

  // =========================================================================
  // F. UNLOCK MODAL, SUPABASE CLOUD DRIVE & VIEWER (PASSWORD: 3551)
  // =========================================================================
  function closeUnlockModal() {
    if (!unlockModal) return;
    passphraseInput.value = ""; unlockEnvNote.style.display = "none";
    unlockModal.classList.add("hidden"); unlockModal.setAttribute("aria-hidden", "true");
  }
  if (unlockClose) unlockClose.addEventListener("click", closeUnlockModal);
  if (unlockModal) unlockModal.addEventListener("click", (e) => { if (e.target === unlockModal) closeUnlockModal(); });

  function shakeInput() {
    passphraseInput.value = ""; passphraseInput.classList.remove("shake");
    void passphraseInput.offsetWidth; passphraseInput.classList.add("shake"); passphraseInput.focus();
  }
  if (passphraseInput) passphraseInput.addEventListener("animationend", () => passphraseInput.classList.remove("shake"));

  async function sha256Hex(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  async function deriveSessionKey(password) {
    const enc = new TextEncoder();
    const km = await crypto.subtle.importKey("raw", enc.encode(password), { name: "PBKDF2" }, false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: enc.encode("shared_cloud_gallery_aes_salt_2026"), iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
      km, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
    );
  }
  function bytesToHex(bytes) { return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join(""); }
  function hexToBytes(hex) {
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    return out;
  }
  function getMediaKind(mime, name) {
    const t = (mime || "").toLowerCase(), n = (name || "").toLowerCase();
    if (t.startsWith("image/") || /\.(jpe?g|png|webp|gif|bmp|svg|avif)$/.test(n)) return "photo";
    if (t.startsWith("video/") || /\.(mp4|webm|mov|mkv|avi|m4v)$/.test(n)) return "video";
    if (t.startsWith("audio/") || /\.(mp3|wav|m4a|ogg|aac|flac|opus)$/.test(n)) return "audio";
    return "photo";
  }

  async function prepareBytes(file, kind) {
    if (kind !== "photo" || file.type === "image/gif" || file.size <= 3 * 1024 * 1024) {
      return { bytes: await file.arrayBuffer(), mime: file.type || "application/octet-stream" };
    }
    return new Promise((resolve) => {
      const u = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(u);
        const maxD = 2048; let { width, height } = img;
        if (width <= maxD && height <= maxD && file.size <= 4 * 1024 * 1024) {
          file.arrayBuffer().then((b) => resolve({ bytes: b, mime: file.type || "image/jpeg" })); return;
        }
        if (width > height && width > maxD) { height = Math.round((height * maxD) / width); width = maxD; }
        else if (height > maxD) { width = Math.round((width * maxD) / height); height = maxD; }
        const c = document.createElement("canvas"); c.width = width; c.height = height;
        c.getContext("2d").drawImage(img, 0, 0, width, height);
        c.toBlob(async (b) => {
          c.width = 0; c.height = 0;
          resolve(b ? { bytes: await b.arrayBuffer(), mime: "image/jpeg" } : { bytes: await file.arrayBuffer(), mime: file.type || "image/jpeg" });
        }, "image/jpeg", 0.86);
      };
      img.onerror = async () => { URL.revokeObjectURL(u); resolve({ bytes: await file.arrayBuffer(), mime: file.type || "image/jpeg" }); };
      img.src = u;
    });
  }

  async function encryptMediaFile(file, kind) {
    const { bytes, mime } = await prepareBytes(file, kind);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cipherBuf = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, sessionKey, bytes);
    return { ivHex: bytesToHex(iv), cipherBlob: new Blob([cipherBuf], { type: "application/octet-stream" }), mime, size: cipherBuf.byteLength };
  }

  async function downloadAndDecryptRow(row) {
    const { data, error } = await sb.storage.from(BUCKET_NAME).download(row.storage_path);
    if (error) throw error;
    const plainBuf = await crypto.subtle.decrypt({ name: "AES-GCM", iv: hexToBytes(row.iv_hex) }, sessionKey, await data.arrayBuffer());
    return URL.createObjectURL(new Blob([plainBuf], { type: row.mime_type || "application/octet-stream" }));
  }

  function isSupabaseConfigured() {
    return SUPABASE_URL.startsWith("https://") && SUPABASE_ANON_KEY.length > 20 && !SUPABASE_URL.includes("PASTE_YOUR");
  }

  if (unlockForm) {
    unlockForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      unlockEnvNote.style.display = "none";
      if (!window.crypto || !window.crypto.subtle) {
        unlockEnvNote.textContent = "Requires HTTPS, localhost, or desktop file://.";
        unlockEnvNote.style.display = "block";
        return;
      }
      const entered = passphraseInput.value;
      if (!entered) { shakeInput(); return; }

      unlockBtn.disabled = true; unlockBtn.textContent = "Unlocking..."; passphraseInput.disabled = true;
      try {
        const h = await sha256Hex(PASSWORD_SALT + entered);
        if (h !== FIXED_PASSWORD_HASH) { passphraseInput.disabled = false; shakeInput(); return; }

        sessionKey = await deriveSessionKey(entered);
        vaultId = await sha256Hex("vault_namespace_2026:" + entered);
        passphraseInput.value = "";

        isLocked = false;
        stopClock(); stopContinuousRacingSound();
        if (engineStartBtn) { engineRunning = false; engineStartBtn.classList.remove("engine-on"); if (engineBtnState) engineBtnState.textContent = "START"; }
        closeUnlockModal();
        decoyView?.classList.add("hidden"); topHeader?.classList.add("hidden");
        pageDotsWrap?.classList.add("hidden"); weatherCanvas?.classList.add("hidden");
        sunnyOrb?.classList.add("hidden");
        galleryView.classList.remove("hidden"); galleryView.setAttribute("aria-hidden", "false");

        if (!isSupabaseConfigured() || typeof window.supabase === "undefined") {
          setupBanner.classList.remove("hidden");
          syncBadge.innerHTML = `<span class="sync-dot" style="background:#ef4444"></span>Not Configured`;
          renderFoldersAndGrid(); return;
        }

        setupBanner.classList.add("hidden");
        sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        await syncFromCloud();
        subscribeRealtime();
      } catch (err) {
        unlockEnvNote.textContent = err.message || "Could not unlock.";
        unlockEnvNote.style.display = "block";
      } finally {
        unlockBtn.disabled = false; unlockBtn.textContent = "Unlock"; passphraseInput.disabled = false;
      }
    });
  }

  async function syncFromCloud() {
    if (isLocked || !sb) return;
    syncBadge.innerHTML = `<span class="sync-dot" style="background:#facc15"></span>Syncing...`;
    const { data, error } = await sb.from("shared_gallery").select("*").eq("vault_id", vaultId).order("created_at", { ascending: true });
    if (error) { showToast("Sync error: " + error.message); syncBadge.innerHTML = `<span class="sync-dot" style="background:#ef4444"></span>Sync Error`; return; }

    const prevMap = new Map(allCloudItems.map((x) => [x.id, x]));
    const nextList = [];
    for (const row of (data || [])) {
      const prev = prevMap.get(row.id);
      const kind = getMediaKind(row.mime_type, row.file_name);
      if (prev) nextList.push(prev);
      else if (kind === "photo") { try { nextList.push({ ...row, kind, url: await downloadAndDecryptRow(row) }); } catch {} }
      else nextList.push({ ...row, kind, url: null });
    }
    const keep = new Set(nextList.map((x) => x.id));
    for (const old of allCloudItems) if (!keep.has(old.id) && old.url) URL.revokeObjectURL(old.url);
    allCloudItems = nextList;
    syncBadge.innerHTML = `<span class="sync-dot"></span>Live Sync`;
    renderFoldersAndGrid();
  }

  function subscribeRealtime() {
    if (!sb || realtimeChannel) return;
    realtimeChannel = sb.channel("shared-gallery-live").on(
      "postgres_changes",
      { event: "*", schema: "public", table: "shared_gallery", filter: `vault_id=eq.${vaultId}` },
      async (payload) => {
        if (isLocked) return;
        if (payload.eventType === "INSERT" && payload.new) {
          const row = payload.new;
          if (allCloudItems.some((x) => x.id === row.id)) return;
          const kind = getMediaKind(row.mime_type, row.file_name);
          let url = null;
          if (kind === "photo") { try { url = await downloadAndDecryptRow(row); } catch { return; } }
          allCloudItems.push({ ...row, kind, url });
          renderFoldersAndGrid(); showToast("New file synced!");
        } else if (payload.eventType === "DELETE" && payload.old) {
          const idx = allCloudItems.findIndex((x) => x.id === payload.old.id);
          if (idx !== -1) {
            if (allCloudItems[idx].url) URL.revokeObjectURL(allCloudItems[idx].url);
            allCloudItems.splice(idx, 1); renderFoldersAndGrid();
          }
        }
      }
    ).subscribe();
  }

  async function uploadFiles(fileList, forcedKind = null) {
    if (isLocked || !sb) return;
    const files = Array.from(fileList); if (!files.length) return;
    const folderName = uploadFolderSelect.value || "Shared Gallery";
    uploadPanel.classList.add("show");
    let uploaded = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > MAX_CLOUD_FILE_BYTES) { showToast(`${file.name} exceeds 48 MB limit`); continue; }
      const kind = forcedKind || getMediaKind(file.type, file.name);
      const pct = Math.round((i / files.length) * 100);
      upLabel.textContent = `Uploading ${i + 1} of ${files.length}...`;
      upPct.textContent = `${pct}%`; upFill.style.width = `${pct}%`;

      try {
        const { ivHex, cipherBlob, mime, size } = await encryptMediaFile(file, kind);
        const path = `${vaultId}/${crypto.randomUUID()}.bin`;
        const { error: upErr } = await sb.storage.from(BUCKET_NAME).upload(path, cipherBlob, { contentType: "application/octet-stream", upsert: false });
        if (upErr) throw upErr;

        const cleanName = file.name && file.name !== "image.png" ? file.name : `${kind}_${Date.now()}`;
        const { data: inserted, error: dbErr } = await sb.from("shared_gallery").insert([{
          vault_id: vaultId, folder_name: folderName, storage_path: path, iv_hex: ivHex, file_name: cleanName, mime_type: mime, file_size: size
        }]).select().single();
        if (dbErr) throw dbErr;

        if (inserted && !allCloudItems.some((x) => x.id === inserted.id)) {
          let url = null;
          if (kind === "photo") {
            const plainBuf = await crypto.subtle.decrypt({ name: "AES-GCM", iv: hexToBytes(ivHex) }, sessionKey, await cipherBlob.arrayBuffer());
            url = URL.createObjectURL(new Blob([plainBuf], { type: mime }));
          }
          allCloudItems.push({ ...inserted, kind, url });
        }
        uploaded++;
      } catch (err) { showToast("Upload failed: " + (err.message || "Error")); }
    }
    upPct.textContent = "100%"; upFill.style.width = "100%";
    setTimeout(() => { uploadPanel.classList.remove("show"); upFill.style.width = "0%"; }, 600);
    renderFoldersAndGrid();
    if (uploaded) showToast(`Uploaded ${uploaded} file(s) to "${folderName}"`);
  }

  async function ensureDecryptedUrl(item) {
    if (item.url) return item.url;
    item.url = await downloadAndDecryptRow(item);
    return item.url;
  }

  async function triggerDownload(item) {
    if (!item) return;
    try {
      if (!item.url) showToast(`Decrypting ${item.file_name}...`);
      const u = await ensureDecryptedUrl(item);
      const a = document.createElement("a"); a.href = u; a.download = item.file_name || "file"; a.click();
    } catch (err) { showToast("Download failed: " + (err.message || "Error")); }
  }

  if (downloadAllBtn) {
    downloadAllBtn.addEventListener("click", async () => {
      if (!filteredItems.length) { showToast("No files to download"); return; }
      showToast(`Downloading ${filteredItems.length} file(s)...`);
      for (let i = 0; i < filteredItems.length; i++) {
        await triggerDownload(filteredItems[i]);
        if (i < filteredItems.length - 1) await new Promise((r) => setTimeout(r, 300));
      }
    });
  }

  async function deleteCloudItem(item) {
    if (!sb || isLocked || !confirm(`Delete "${item.file_name}" for all devices?`)) return;
    await sb.storage.from(BUCKET_NAME).remove([item.storage_path]);
    const { error } = await sb.from("shared_gallery").delete().eq("id", item.id);
    if (error) { showToast("Delete error: " + error.message); return; }
    const idx = allCloudItems.findIndex((x) => x.id === item.id);
    if (idx !== -1) { if (allCloudItems[idx].url) URL.revokeObjectURL(allCloudItems[idx].url); allCloudItems.splice(idx, 1); }
    renderFoldersAndGrid(); showToast("Deleted");
  }

  function renderFoldersAndGrid() {
    const dynamicFolders = new Set(["Shared Gallery", "Family & Friends", "Trips", "Important"]);
    allCloudItems.forEach((x) => { if (x.folder_name) dynamicFolders.add(x.folder_name); });

    const curTarget = uploadFolderSelect.value || "Shared Gallery";
    uploadFolderSelect.innerHTML = "";
    dynamicFolders.forEach((f) => {
      const opt = document.createElement("option");
      opt.value = f; opt.textContent = `Save to: ${f}`;
      if (f === curTarget) opt.selected = true;
      uploadFolderSelect.appendChild(opt);
    });

    folderTabsEl.innerHTML = "";
    const tabNames = ["ALL", ...Array.from(dynamicFolders)];
    if (!tabNames.includes(activeFolderFilter)) activeFolderFilter = "ALL";
    tabNames.forEach((name) => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = `folder-tab ${activeFolderFilter === name ? "active" : ""}`;
      btn.textContent = name === "ALL" ? "All Items" : name;
      btn.addEventListener("click", () => { activeFolderFilter = name; renderFoldersAndGrid(); });
      folderTabsEl.appendChild(btn);
    });

    const q = searchInput.value.trim().toLowerCase();
    filteredItems = activeFolderFilter === "ALL" ? allCloudItems : allCloudItems.filter((x) => x.folder_name === activeFolderFilter);
    if (q) filteredItems = filteredItems.filter((x) => (x.file_name || "").toLowerCase().includes(q));

    photoCountEl.textContent = `${filteredItems.length} ${filteredItems.length === 1 ? "item" : "items"}`;
    photoGridWrap.innerHTML = "";

    if (!filteredItems.length) {
      const empty = document.createElement("div"); empty.className = "empty-state";
      empty.textContent = isSupabaseConfigured() ? "No files here yet. Upload from any device!" : "Configure Supabase keys in app.js.";
      photoGridWrap.appendChild(empty); return;
    }

    const grid = document.createElement("div"); grid.className = "photo-grid";
    filteredItems.forEach((item, idx) => {
      const card = document.createElement("div"); card.className = "photo-card";
      const wrap = document.createElement("div"); wrap.className = "thumb-wrap";
      wrap.addEventListener("click", () => openLightbox(idx));

      if (item.kind === "photo" && item.url) {
        const img = document.createElement("img"); img.src = item.url; img.alt = item.file_name || ""; img.loading = "lazy"; wrap.appendChild(img);
      } else {
        const tile = document.createElement("div"); tile.className = "media-tile";
        tile.innerHTML = item.kind === "video" ? "🎬<span>VIDEO • PLAY</span>" : "🎵<span>AUDIO • PLAY</span>";
        wrap.appendChild(tile);
      }
      const seq = document.createElement("span"); seq.className = "seq-badge"; seq.textContent = `#${idx + 1}`;
      const tp = document.createElement("span"); tp.className = "type-badge"; tp.textContent = item.kind;
      wrap.append(seq, tp);

      const body = document.createElement("div"); body.className = "card-body";
      const nm = document.createElement("div"); nm.className = "card-name"; nm.textContent = item.file_name || "File";
      const mt = document.createElement("div"); mt.className = "card-meta"; mt.textContent = `${item.folder_name} • ${new Date(item.created_at).toLocaleDateString()}`;
      const act = document.createElement("div"); act.className = "card-actions";
      const dl = document.createElement("button"); dl.type = "button"; dl.className = "c-btn"; dl.textContent = "⬇ Download";
      dl.addEventListener("click", (e) => { e.stopPropagation(); triggerDownload(item); });
      const rm = document.createElement("button"); rm.type = "button"; rm.className = "c-btn danger"; rm.textContent = "Delete";
      rm.addEventListener("click", (e) => { e.stopPropagation(); deleteCloudItem(item); });
      act.append(dl, rm); body.append(nm, mt, act); card.append(wrap, body); grid.appendChild(card);
    });
    photoGridWrap.appendChild(grid);
  }

  function openLightbox(idx) {
    if (!filteredItems.length) return;
    lbIndex = idx; lightbox.classList.remove("hidden"); lightbox.setAttribute("aria-hidden", "false");
    renderLightbox();
  }
  function stopPlayers() {
    lbVideo.pause(); lbVideo.removeAttribute("src"); lbVideo.load();
    lbAudio.pause(); lbAudio.removeAttribute("src"); lbAudio.load();
  }
  function closeLightbox() {
    if (autoplayTimer) { clearInterval(autoplayTimer); autoplayTimer = null; }
    lbAutoplay.textContent = "▶ Auto Loop"; stopPlayers();
    lbImg.classList.add("hidden"); lbVideo.classList.add("hidden"); lbAudioBox.classList.add("hidden");
    lbImg.removeAttribute("src"); lightbox.classList.add("hidden"); lightbox.setAttribute("aria-hidden", "true");
  }
  async function renderLightbox() {
    const item = filteredItems[lbIndex]; if (!item) return;
    stopPlayers(); lbImg.classList.add("hidden"); lbVideo.classList.add("hidden"); lbAudioBox.classList.add("hidden");
    lbCounter.textContent = `${lbIndex + 1} / ${filteredItems.length}`; lbFilename.textContent = item.file_name || "";
    const multi = filteredItems.length > 1;
    lbPrev.style.display = multi ? "block" : "none"; lbNext.style.display = multi ? "block" : "none";
    lbAutoplay.style.display = item.kind === "photo" ? "inline-flex" : "none";

    if (item.kind === "photo") {
      const u = await ensureDecryptedUrl(item);
      if (filteredItems[lbIndex]?.id !== item.id || lightbox.classList.contains("hidden")) return;
      lbImg.src = u; lbImg.classList.remove("hidden");
    } else if (item.kind === "video") {
      lbFilename.textContent = `${item.file_name} (Loading...)`;
      const u = await ensureDecryptedUrl(item);
      if (filteredItems[lbIndex]?.id !== item.id || lightbox.classList.contains("hidden")) return;
      lbFilename.textContent = item.file_name; lbVideo.src = u; lbVideo.classList.remove("hidden"); lbVideo.play().catch(() => {});
    } else {
      lbAudioTitle.textContent = `${item.file_name} (Loading...)`; lbAudioBox.classList.remove("hidden");
      const u = await ensureDecryptedUrl(item);
      if (filteredItems[lbIndex]?.id !== item.id || lightbox.classList.contains("hidden")) return;
      lbAudioTitle.textContent = item.file_name; lbAudio.src = u; lbAudio.play().catch(() => {});
    }
  }
  function stepLightbox(d) { if (filteredItems.length > 1) { lbIndex = (lbIndex + d + filteredItems.length) % filteredItems.length; renderLightbox(); } }

  if (lbAutoplay) lbAutoplay.addEventListener("click", () => {
    if (autoplayTimer) { clearInterval(autoplayTimer); autoplayTimer = null; lbAutoplay.textContent = "▶ Auto Loop"; }
    else { lbAutoplay.textContent = "❚❚ Pause"; autoplayTimer = setInterval(() => stepLightbox(1), 2600); }
  });
  if (lbDownload) lbDownload.addEventListener("click", () => { if (filteredItems[lbIndex]) triggerDownload(filteredItems[lbIndex]); });
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => stepLightbox(-1));
  if (lbNext) lbNext.addEventListener("click", () => stepLightbox(1));
  if (lbStage) lbStage.addEventListener("click", (e) => { if (e.target === lbStage) closeLightbox(); });

  function lockAndHide() {
    isLocked = true; closeLightbox();
    if (realtimeChannel && sb) { sb.removeChannel(realtimeChannel); realtimeChannel = null; }
    sessionKey = null; vaultId = null;
    for (const item of allCloudItems) if (item.url) URL.revokeObjectURL(item.url);
    allCloudItems = []; filteredItems = []; photoGridWrap.innerHTML = ""; passphraseInput.value = "";
    galleryView.classList.add("hidden"); galleryView.setAttribute("aria-hidden", "true");
    decoyView.classList.remove("hidden"); topHeader.classList.remove("hidden");
    pageDotsWrap.classList.remove("hidden"); weatherCanvas.classList.remove("hidden");
    if (sunnyOrb) sunnyOrb.classList.remove("hidden");
    startClock(); requestAnimationFrame(renderWeatherLoop);
    decoyView.scrollTo({ top: 0 });
  }
  if (lockBtn) lockBtn.addEventListener("click", lockAndHide);

  if (addPhotoBtn) addPhotoBtn.addEventListener("click", () => photoInput.click());
  if (addVideoBtn) addVideoBtn.addEventListener("click", () => videoInput.click());
  if (addAudioBtn) addAudioBtn.addEventListener("click", () => audioInput.click());
  if (photoInput) photoInput.addEventListener("change", async () => { if (photoInput.files.length) await uploadFiles(photoInput.files, "photo"); photoInput.value = ""; });
  if (videoInput) videoInput.addEventListener("change", async () => { if (videoInput.files.length) await uploadFiles(videoInput.files, "video"); videoInput.value = ""; });
  if (audioInput) audioInput.addEventListener("change", async () => { if (audioInput.files.length) await uploadFiles(audioInput.files, "audio"); audioInput.value = ""; });

  if (newFolderBtn) newFolderBtn.addEventListener("click", () => {
    const name = prompt("Enter new shared folder name:");
    if (!name || !name.trim()) return;
    const clean = name.trim();
    const opt = document.createElement("option"); opt.value = clean; opt.textContent = `Save to: ${clean}`;
    uploadFolderSelect.appendChild(opt); uploadFolderSelect.value = clean; activeFolderFilter = clean;
    renderFoldersAndGrid();
  });

  window.addEventListener("dragover", (e) => { if (!isLocked) e.preventDefault(); });
  window.addEventListener("drop", async (e) => {
    if (isLocked) return;
    e.preventDefault();
    if (e.dataTransfer?.files?.length) await uploadFiles(e.dataTransfer.files);
  });

  document.addEventListener("paste", async (e) => {
    if (isLocked || (e.target && e.target.matches("input, select, textarea"))) return;
    const cd = e.clipboardData; if (!cd) return;
    const files = [];
    if (cd.items) for (const it of cd.items) if (it.kind === "file") { const f = it.getAsFile(); if (f) files.push(f); }
    if (!files.length && cd.files?.length) for (const f of cd.files) files.push(f);
    if (files.length) { e.preventDefault(); await uploadFiles(files); }
  });

  if (searchInput) searchInput.addEventListener("input", () => renderFoldersAndGrid());
  if (refreshBtn) refreshBtn.addEventListener("click", () => syncFromCloud());
  document.addEventListener("visibilitychange", () => { if (!isLocked && document.visibilityState === "visible") syncFromCloud(); });

  let touchX = 0;
  if (lightbox) {
    lightbox.addEventListener("touchstart", (e) => { if (e.touches.length === 1) touchX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener("touchend", (e) => {
      if (e.changedTouches.length === 1) {
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 55) stepLightbox(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  function showToast(msg) {
    if (!toastStack) return;
    const el = document.createElement("div"); el.className = "toast"; el.textContent = msg;
    toastStack.appendChild(el); setTimeout(() => el.remove(), 2600);
  }
})();