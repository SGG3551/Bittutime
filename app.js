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
  const wCtx = weatherCanvas.getContext("2d");

  const pageDotsWrap = document.getElementById("page-dots");
  const pageDots = Array.from(document.querySelectorAll(".p-dot"));
  const scrollUpBtn = document.getElementById("scroll-up-btn");
  const scrollDownBtn = document.getElementById("scroll-down-btn");
  const decoyView = document.getElementById("decoy-view");
  const vSections = Array.from(document.querySelectorAll(".v-section"));
  const tfBgSlides = Array.from(document.querySelectorAll(".tf-bg-slide"));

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
  // A. SMOOTH WARM SPORTS CAR SOUND ENGINE (BROWN NOISE + SUB-SINE, LOW VOLUME)
  // =========================================================================
  let audioCtx = null;
  let masterComp = null;
  let noiseBuf = null;
  let activePullNodes = null;
  let engineRunning = false;
  let entrySoundPlayed = false;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      masterComp = audioCtx.createDynamicsCompressor();
      masterComp.threshold.value = -18;
      masterComp.ratio.value = 6;
      masterComp.connect(audioCtx.destination);

      // Warm brown-noise buffer for natural exhaust air rumble (no electronic buzz)
      const len = audioCtx.sampleRate * 2;
      noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.025 * white) / 1.025;
        data[i] = last * 2.8;
      }
    }
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function stopContinuousRaceSound() {
    if (!activePullNodes) return;
    try {
      const now = audioCtx.currentTime;
      activePullNodes.masterGain.gain.cancelScheduledValues(now);
      activePullNodes.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
      setTimeout(() => {
        try {
          activePullNodes.sub1.stop();
          activePullNodes.sub2.stop();
          activePullNodes.noise.stop();
        } catch {}
        activePullNodes = null;
      }, 250);
    } catch {
      activePullNodes = null;
    }
    engineRunning = false;
    engineStartBtn.classList.remove("engine-on");
    engineBtnState.textContent = "START";
  }

  // Smooth ~6.8-second continuous multi-gear acceleration pull at gentle, non-loud volume
  function playContinuousRacePull(mode = "race") {
    const ctx = ensureAudio();
    if (!ctx || ctx.state !== "running") return false;
    stopContinuousRaceSound();

    const now = ctx.currentTime;
    const dur = 6.8;

    const sub1 = ctx.createOscillator();
    const sub2 = ctx.createOscillator();
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    noise.loop = true;

    sub1.type = "sine";
    sub2.type = "triangle";

    const lpOsc = ctx.createBiquadFilter();
    lpOsc.type = "lowpass";
    lpOsc.frequency.value = 210; // Cuts all harsh buzz above 210Hz

    const bpNoise = ctx.createBiquadFilter();
    bpNoise.type = "bandpass";
    bpNoise.Q.value = 1.4;

    const masterGain = ctx.createGain();
    const oscGain = ctx.createGain();
    const noiseGain = ctx.createGain();

    oscGain.gain.value = 0.065;   // Soft, warm sub-bass
    noiseGain.gain.value = 0.085; // Smooth exhaust air rumble

    // Multi-gear acceleration frequencies (different pitch profile for Engine Start vs Entry)
    const fBase = mode === "ignition" ? 42 : 48;
    const gears = [
      [0.0, fBase],
      [1.15, fBase * 1.95],
      [1.3, fBase * 1.45],
      [2.65, fBase * 2.15],
      [2.82, fBase * 1.6],
      [4.35, fBase * 2.3],
      [4.52, fBase * 1.75],
      [6.4, fBase * 2.45],
      [dur, fBase * 1.35]
    ];

    sub1.frequency.setValueAtTime(gears[0][1], now);
    sub2.frequency.setValueAtTime(gears[0][1] * 1.5, now);
    bpNoise.frequency.setValueAtTime(gears[0][1] * 2.2, now);

    for (let i = 1; i < gears.length; i++) {
      const [t, f] = gears[i];
      sub1.frequency.linearRampToValueAtTime(f, now + t);
      sub2.frequency.linearRampToValueAtTime(f * 1.5, now + t);
      bpNoise.frequency.linearRampToValueAtTime(f * 2.4, now + t);
    }

    // Gentle fade-in and fade-out envelope (never loud)
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.85, now + 0.35);
    masterGain.gain.setValueAtTime(0.85, now + dur - 0.8);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    sub1.connect(lpOsc);
    sub2.connect(lpOsc);
    lpOsc.connect(oscGain);
    oscGain.connect(masterGain);

    noise.connect(bpNoise);
    bpNoise.connect(noiseGain);
    noiseGain.connect(masterGain);

    masterGain.connect(masterComp);

    sub1.start(now); sub2.start(now); noise.start(now);
    sub1.stop(now + dur + 0.05); sub2.stop(now + dur + 0.05); noise.stop(now + dur + 0.05);

    activePullNodes = { sub1, sub2, noise, masterGain };
    if (mode === "ignition") {
      engineRunning = true;
      engineStartBtn.classList.add("engine-on");
      engineBtnState.textContent = "STOP";
    }
    setTimeout(() => {
      if (activePullNodes && activePullNodes.masterGain === masterGain) {
        activePullNodes = null;
        engineRunning = false;
        engineStartBtn.classList.remove("engine-on");
        engineBtnState.textContent = "START";
      }
    }, dur * 1000 + 80);

    return true;
  }

  // Soft warm throttle tap for Page 3 Calculator / Tools
  function playSoftCarBlip(brand = "mercedes") {
    const ctx = ensureAudio();
    if (!ctx || ctx.state !== "running") return;
    const now = ctx.currentTime;
    const dur = 0.14;
    const o = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o.type = "sine";
    const f0 = brand === "bmw" ? 64 : 52;
    o.frequency.setValueAtTime(f0, now);
    o.frequency.exponentialRampToValueAtTime(f0 * 1.65, now + dur * 0.5);
    o.frequency.exponentialRampToValueAtTime(f0, now + dur);
    lp.type = "lowpass"; lp.frequency.value = 200;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.06, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    o.connect(lp); lp.connect(g); g.connect(masterComp);
    o.start(now); o.stop(now + dur + 0.02);
  }

  engineStartBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    entrySoundPlayed = true;
    if (engineRunning) stopContinuousRaceSound();
    else playContinuousRacePull("ignition");
  });

  function tryAutoRaceOnEntry() {
    if (entrySoundPlayed || !isLocked) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    if (ctx.state === "running") {
      entrySoundPlayed = true;
      playContinuousRacePull("race");
    } else {
      ctx.resume().then(() => {
        if (!entrySoundPlayed && isLocked) {
          entrySoundPlayed = true;
          playContinuousRacePull("race");
        }
      }).catch(() => {});
    }
  }
  window.addEventListener("load", tryAutoRaceOnEntry);
  ["pointerdown", "keydown", "touchstart"].forEach((evt) => {
    document.addEventListener(evt, () => {
      ensureAudio();
      if (!entrySoundPlayed && isLocked) tryAutoRaceOnEntry();
    }, { once: true });
  });

  // =========================================================================
  // B. TOP HEADER: SGG REVEAL + WEATHER PARTICLES + PAGE 2 TRANSFORMERS SLIDESHOW
  // =========================================================================
  sggBtn.addEventListener("click", () => sggFullname.classList.toggle("open"));

  let tfSlideIdx = 0;
  setInterval(() => {
    if (!isLocked || tfBgSlides.length === 0) return;
    tfSlideIdx = (tfSlideIdx + 1) % tfBgSlides.length;
    tfBgSlides.forEach((s, i) => s.classList.toggle("active", i === tfSlideIdx));
  }, 5000);

  let activeWeather = "rainy";
  let particles = [], snowDriftPile = [], sunRayAngle = 0;

  function resizeWeatherCanvas() {
    weatherCanvas.width = window.innerWidth;
    weatherCanvas.height = window.innerHeight;
    initParticles();
  }

  function initParticles() {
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
    if (!isLocked) return;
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
      wCtx.fillStyle = "rgba(240, 249, 255, 0.8)";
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

  window.addEventListener("resize", resizeWeatherCanvas);
  resizeWeatherCanvas();
  requestAnimationFrame(renderWeatherLoop);

  // =========================================================================
  // C. PAGE 1: 12-HOUR CLOCK + MILLISECONDS + TRANSFORMERS TRIGGER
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

    clockHmEl.textContent = `${h12}:${m}`;
    clockSecEl.textContent = `:${s}`;
    clockAmpmEl.textContent = ampm;
    clockMsEl.textContent = ms;
    clockDateEl.textContent = now.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
    clockRaf = requestAnimationFrame(tickClock);
  }
  function startClock() { if (!clockRaf) clockRaf = requestAnimationFrame(tickClock); }
  function stopClock() { if (clockRaf) { cancelAnimationFrame(clockRaf); clockRaf = null; } }
  startClock();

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

  // =========================================================================
  // D. VERTICAL SCROLL UP/DOWN + CONTINUOUS SOUND ON PAGE 2
  // =========================================================================
  function goToPage(idx) {
    currentPageIdx = Math.max(0, Math.min(vSections.length - 1, idx));
    vSections[currentPageIdx].scrollIntoView({ behavior: "smooth" });
  }

  scrollUpBtn.addEventListener("click", () => goToPage(currentPageIdx - 1));
  scrollDownBtn.addEventListener("click", () => goToPage(currentPageIdx + 1));
  pageDots.forEach((dot) => dot.addEventListener("click", () => goToPage(Number(dot.dataset.page) || 0)));

  let prevSectionIdx = 0;
  decoyView.addEventListener("scroll", () => {
    currentPageIdx = Math.round(decoyView.scrollTop / (window.innerHeight || 1));
    pageDots.forEach((d, i) => d.classList.toggle("active", i === currentPageIdx));
    if (currentPageIdx !== prevSectionIdx) {
      prevSectionIdx = currentPageIdx;
      if (currentPageIdx === 1) {
        playContinuousRacePull("race");
      }
    }
  }, { passive: true });

  document.querySelectorAll(".h-arrow").forEach((btn) => {
    btn.addEventListener("click", () => {
      const track = document.getElementById(btn.dataset.scrollTarget);
      if (!track) return;
      const dir = Number(btn.dataset.dir) || 1;
      track.scrollBy({ left: dir * track.clientWidth, behavior: "smooth" });
    });
  });

  // =========================================================================
  // E. PAGE 3 TOOLS (SOFT MERCEDES / BMW SOUNDS ON CLICK, KEYPAD & HOVER)
  // =========================================================================
  let lastHoverSound = 0;
  document.querySelectorAll(".tool-hover-sound, #calc-widget").forEach((w) => {
    w.addEventListener("mouseenter", () => {
      const now = Date.now();
      if (now - lastHoverSound > 550) {
        lastHoverSound = now;
        playSoftCarBlip(Math.random() > 0.5 ? "bmw" : "mercedes");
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
    playSoftCarBlip(k === "=" ? "mercedes" : "bmw");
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

  calcWidget.addEventListener("click", () => {
    calcFocused = true;
    calcWidget.classList.add("kb-active");
    calcKbBadge.textContent = "Keyboard Active";
    calcWidget.focus();
  });
  calcWidget.addEventListener("blur", (e) => {
    if (e.relatedTarget && calcWidget.contains(e.relatedTarget)) return;
    calcFocused = false;
    calcWidget.classList.remove("kb-active");
    calcKbBadge.textContent = "Click to type";
  });

  document.querySelectorAll(".ck").forEach((btn) => {
    btn.addEventListener("click", () => handleCalcKey(btn.dataset.k));
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("hidden")) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") stepLightbox(-1);
      else if (e.key === "ArrowRight") stepLightbox(1);
      return;
    }
    if (!unlockModal.classList.contains("hidden")) {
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
    compassNeedle.style.transform = `rotate(${d}deg)`;
    compassReadout.textContent = `${d}° ${dirs[Math.round(d / 45) % 8]}`;
    compassSlider.value = d;
  }
  compassSlider.addEventListener("input", () => setCompassHeading(Number(compassSlider.value)));
  function handleOrientation(e) {
    const h = typeof e.webkitCompassHeading === "number" ? e.webkitCompassHeading : (typeof e.alpha === "number" ? 360 - e.alpha : null);
    if (h !== null) setCompassHeading(h);
  }
  compassSensorBtn.addEventListener("click", async () => {
    playSoftCarBlip("bmw");
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      try { const p = await DeviceOrientationEvent.requestPermission(); if (p === "granted") window.addEventListener("deviceorientation", handleOrientation, true); } catch {}
    } else if ("ondeviceorientationabsolute" in window) {
      window.addEventListener("deviceorientationabsolute", handleOrientation, true);
    } else {
      window.addEventListener("deviceorientation", handleOrientation, true);
    }
    showToast("Compass sensor active (or use slider)");
  });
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

  function renderTimer() { timerDisplay.textContent = `${String(Math.floor(timerRem / 60)).padStart(2, "0")}:${String(timerRem % 60).padStart(2, "0")}`; }
  document.querySelectorAll(".timer-presets [data-sec]").forEach((b) => {
    b.addEventListener("click", () => {
      playSoftCarBlip("bmw");
      clearInterval(timerInterval); timerInterval = null; timerStartBtn.textContent = "Start";
      timerRem = Number(b.dataset.sec) || 60;
      timerMinInp.value = Math.floor(timerRem / 60); timerSecInp.value = timerRem % 60;
      renderTimer();
    });
  });
  [timerMinInp, timerSecInp].forEach((inp) => inp.addEventListener("change", () => {
    if (timerInterval) return;
    timerRem = Math.max(0, (Number(timerMinInp.value) || 0) * 60 + Math.min(59, Number(timerSecInp.value) || 0));
    renderTimer();
  }));
  timerStartBtn.addEventListener("click", () => {
    playSoftCarBlip("mercedes");
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; timerStartBtn.textContent = "Start"; return; }
    if (timerRem <= 0) timerRem = Math.max(1, (Number(timerMinInp.value) || 0) * 60 + (Number(timerSecInp.value) || 0));
    timerStartBtn.textContent = "Pause";
    timerInterval = setInterval(() => {
      timerRem--; renderTimer();
      if (timerRem <= 0) {
        clearInterval(timerInterval); timerInterval = null; timerStartBtn.textContent = "Start";
        playSoftCarBlip("bmw"); showToast("Timer finished!");
      }
    }, 1000);
  });
  timerResetBtn.addEventListener("click", () => {
    playSoftCarBlip("bmw");
    clearInterval(timerInterval); timerInterval = null; timerStartBtn.textContent = "Start";
    timerRem = (Number(timerMinInp.value) || 0) * 60 + (Number(timerSecInp.value) || 0);
    renderTimer();
  });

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
    try {
      weatherDescEl.textContent = "Loading...";
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`);
      const d = await r.json(); const cur = d.current;
      weatherTempEl.textContent = `${Math.round(cur.temperature_2m)}°C`;
      weatherDescEl.textContent = `${label} • ${wmoText(cur.weather_code)}`;
      weatherMetaEl.textContent = `Wind: ${cur.wind_speed_10m} km/h • Humidity: ${cur.relative_humidity_2m}%`;
    } catch { weatherDescEl.textContent = "Weather unavailable offline"; }
  }
  weatherForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const city = weatherCityInp.value.trim(); if (!city) return;
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
      const d = await r.json();
      if (!d.results?.length) { weatherDescEl.textContent = "City not found"; return; }
      fetchWeatherCoords(d.results[0].latitude, d.results[0].longitude, d.results[0].name);
    } catch { weatherDescEl.textContent = "Search failed"; }
  });
  weatherLocBtn.addEventListener("click", () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => fetchWeatherCoords(pos.coords.latitude, pos.coords.longitude, "My Location"),
      () => fetchWeatherCoords(17.385, 78.4867, "Hyderabad")
    );
  });
  fetchWeatherCoords(17.385, 78.4867, "Hyderabad");

  // =========================================================================
  // F. UNLOCK MODAL, SUPABASE CLOUD DRIVE & VIEWER (PASSWORD: 3551)
  // =========================================================================
  function closeUnlockModal() {
    passphraseInput.value = ""; unlockEnvNote.style.display = "none";
    unlockModal.classList.add("hidden"); unlockModal.setAttribute("aria-hidden", "true");
  }
  unlockClose.addEventListener("click", closeUnlockModal);
  unlockModal.addEventListener("click", (e) => { if (e.target === unlockModal) closeUnlockModal(); });

  function shakeInput() {
    passphraseInput.value = ""; passphraseInput.classList.remove("shake");
    void passphraseInput.offsetWidth; passphraseInput.classList.add("shake"); passphraseInput.focus();
  }
  passphraseInput.addEventListener("animationend", () => passphraseInput.classList.remove("shake"));

  async function sha256Hex(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0