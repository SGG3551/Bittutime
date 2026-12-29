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
  let lastDateStr = "";

  // =========================================================================
  // A. SMOOTH LUXURY RACING SOUND ENGINE (LOW VOLUME, WARM EXHAUST)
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

  function playContinuousRacingSound(variant = "race") {
    const ctx = ensureAudio();
    if (!ctx || ctx.state !== "running") return false;
    stopContinuousRaceSound();

    const now = ctx.currentTime;
    const totalDur = 6.5;

    const oscWarm = ctx.createOscillator();
    const oscSub = ctx.createOscillator();
    const oscTurbo = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const masterGain = ctx.createGain();
    const turboGain = ctx.createGain();

    oscWarm.type = "triangle";
    oscSub.type = "sine";
    oscTurbo.type = "sine";

    const base = variant === "start" ? 50 : 62;

    oscWarm.frequency.setValueAtTime(base, now);
    oscWarm.frequency.exponentialRampToValueAtTime(base * 2.1, now + 1.8);
    oscWarm.frequency.exponentialRampToValueAtTime(base * 1.4, now + 2.05);
    oscWarm.frequency.exponentialRampToValueAtTime(base * 2.4, now + 4.1);
    oscWarm.frequency.exponentialRampToValueAtTime(base * 1.65, now + 4.35);
    oscWarm.frequency.exponentialRampToValueAtTime(base * 2.6, now + 6.3);

    oscSub.frequency.setValueAtTime(base * 0.5, now);
    oscSub.frequency.exponentialRampToValueAtTime(base * 1.05, now + 1.8);
    oscSub.frequency.exponentialRampToValueAtTime(base * 0.7, now + 2.05);
    oscSub.frequency.exponentialRampToValueAtTime(base * 1.2, now + 4.1);
    oscSub.frequency.exponentialRampToValueAtTime(base * 0.82, now + 4.35);
    oscSub.frequency.exponentialRampToValueAtTime(base * 1.3, now + 6.3);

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

  function playEngineIgnitionAndRun() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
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
        stopContinuousRaceSound();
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
  // B. TOP HEADER: SGG REVEAL + WEATHER PARTICLES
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
      wCtx.strokeStyle = "rgba(186, 230, 253, 0.34)";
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
  // C. PAGE 1: 12-HOUR CLOCK + TRANSFORMERS TRIGGER + PAGE 2 SLIDES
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

    const dKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
    if (clockDateEl && dKey !== lastDateStr) {
      lastDateStr = dKey;
      clockDateEl.textContent = now.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
    }
    clockRaf = requestAnimationFrame(tickClock);
  }
  function startClock() { if (!clockRaf) clockRaf = requestAnimationFrame(tickClock); }
  function stopClock() { if (clockRaf) { cancelAnimationFrame(clockRaf); clockRaf = null; } }
  startClock();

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