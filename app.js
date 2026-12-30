// =========================================================================
// 1. SUPABASE CONFIGURATION & UNIFIED PASSWORD SYSTEM (DEFAULT: 355123022683):
// =========================================================================
const SUPABASE_URL = "https://ynutnrpcleetfeizmneo.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_pYgVSZav5LqForKOuR2v_w_48Qzri32";
const BUCKET_NAME = "shared-gallery";

const DEFAULT_SALT = "stealth_vault_2026:";
const DEFAULT_PASSWORD_HASH = "3cdb49ee9a693603b7acb8c7a1150fb28022d69da15ffe21d22fee0179ab0328";
const DEFAULT_DATA_SECRET = "355123022683";
const PBKDF2_ITERATIONS = 150000;
const MAX_QUOTA_BYTES = 50 * 1024 * 1024 * 1024; // 50 GB
const MAX_SINGLE_FILE_BYTES = 50 * 1024 * 1024 * 1024;
const FOLDER_MARKER_NAME = "__FOLDER_MARKER__";
const FOLDER_MARKER_MIME = "application/x-folder";
const AUTH_MARKER_NAME = "__AUTH_RECORD__";
const AUTH_MARKER_MIME = "application/x-vault-auth";
const AUTH_LOCAL_KEY = "sgg_vault_auth_v1";

(() => {
  const $ = (id) => document.getElementById(id);
  const topHeader = $("top-header"), sggBtn = $("sgg-btn"), sggFullname = $("sgg-fullname");
  const weatherBtns = Array.from(document.querySelectorAll(".w-btn"));
  const weatherCanvas = $("weather-canvas"), sunnyOrb = $("sunny-orb");
  const wCtx = weatherCanvas ? weatherCanvas.getContext("2d") : null;

  const pageDotsWrap = $("page-dots"), pageDots = Array.from(document.querySelectorAll(".p-dot"));
  const scrollUpBtn = $("scroll-up-btn"), scrollDownBtn = $("scroll-down-btn");
  const decoyView = $("decoy-view"), vSections = Array.from(document.querySelectorAll(".v-section"));
  const tfSlides = Array.from(document.querySelectorAll(".p2-tf-slide"));

  const clockHmEl = $("clock-hm"), clockSecEl = $("clock-sec"), clockAmpmEl = $("clock-ampm");
  const clockMsEl = $("clock-ms"), clockDateEl = $("clock-date");
  const engineStartBtn = $("engine-start-btn"), engineBtnState = $("engine-btn-state"), cornerTrigger = $("corner-trigger");

  const unlockModal = $("unlock-modal"), unlockClose = $("unlock-close"), unlockForm = $("unlock-form");
  const passphraseInput = $("passphrase-input"), unlockBtn = $("unlock-btn"), unlockEnvNote = $("unlock-env-note");

  const galleryView = $("gallery-view"), driveSidebar = $("drive-sidebar"), driveDrawerBg = $("drive-drawer-bg");
  const driveMenuBtn = $("drive-menu-btn"), driveNewBtn = $("drive-new-btn"), driveNewMenu = $("drive-new-menu");
  const driveNavBtns = Array.from(document.querySelectorAll(".d-nav-btn"));
  const sidebarAddFolderBtn = $("sidebar-add-folder-btn"), driveFolderTree = $("drive-folder-tree");
  const driveStorageText = $("drive-storage-text"), driveStorageFill = $("drive-storage-fill"), driveStorageLeft = $("drive-storage-left");
  const sidebarChangePwBtn = $("sidebar-change-pw-btn"), changePwBtn = $("change-pw-btn");

  const setupBanner = $("setup-banner"), syncBadge = $("sync-badge"), searchInput = $("search-input");
  const refreshBtn = $("refresh-btn"), downloadAllBtn = $("download-all-btn"), lockBtn = $("lock-btn");
  const breadcrumbsEl = $("breadcrumbs"), sortSelect = $("sort-select"), viewToggleBtn = $("view-toggle-btn");
  const newSubfolderBtn = $("new-subfolder-btn"), uploadCurrentBtn = $("upload-current-btn");
  const currentUploadTargetEl = $("current-upload-target"), driveContent = $("drive-content");

  const bulkBar = $("bulk-bar"), bulkCountEl = $("bulk-count"), bulkSelectAllBtn = $("bulk-select-all");
  const bulkMoveBtn = $("bulk-move"), bulkDownloadBtn = $("bulk-download"), bulkDeleteBtn = $("bulk-delete"), bulkClearBtn = $("bulk-clear");

  const cameraInput = $("camera-input"), photoInput = $("photo-input"), videoInput = $("video-input"), audioInput = $("audio-input"), anyInput = $("any-input");
  const addPhotoBtn = $("add-photo-btn"), addVideoBtn = $("add-video-btn"), addAudioBtn = $("add-audio-btn");

  const photoSourceModal = $("photo-source-modal"), psClose = $("ps-close"), psFolderLabel = $("ps-folder-label");
  const psCameraBtn = $("ps-camera-btn"), psMediaBtn = $("ps-media-btn");
  const webcamModal = $("webcam-modal"), wcClose = $("wc-close"), wcVideo = $("wc-video"), wcSnapBtn = $("wc-snap-btn"), wcFallbackBtn = $("wc-fallback-btn");

  const deletePwModal = $("delete-pw-modal"), dpwClose = $("dpw-close"), dpwDesc = $("dpw-desc"), dpwForm = $("dpw-form"), dpwInput = $("dpw-input"), dpwErr = $("dpw-err"), dpwSubmit = $("dpw-submit");
  const changePwModal = $("change-pw-modal"), cpwClose = $("cpw-close"), cpwForm = $("cpw-form"), cpwOld = $("cpw-old"), cpwNew = $("cpw-new"), cpwConfirm = $("cpw-confirm"), cpwErr = $("cpw-err"), cpwSubmit = $("cpw-submit");

  const folderModal = $("folder-modal"), folderModalClose = $("folder-modal-close");
  const folderModalTitle = $("folder-modal-title"), folderModalBody = $("folder-modal-body");
  const folderModalForm = $("folder-modal-form"), folderModalSubmit = $("folder-modal-submit");

  const lightbox = $("lightbox"), lbStage = $("lb-stage"), lbCounter = $("lb-counter"), lbFilename = $("lb-filename");
  const lbAutoplay = $("lb-autoplay"), lbDownload = $("lb-download"), lbClose = $("lb-close"), lbPrev = $("lb-prev"), lbNext = $("lb-next");
  const lbImg = $("lb-img"), lbVideo = $("lb-video"), lbAudioBox = $("lb-audio-box"), lbAudioTitle = $("lb-audio-title"), lbAudio = $("lb-audio");

  const uploadPanel = $("upload-panel"), upLabel = $("up-label"), upPct = $("up-pct"), upFill = $("up-fill"), toastStack = $("toast-stack");

  let isLocked = true, currentPageIdx = 0, sb = null, vaultId = null, sessionKey = null, dataKeySecretInMem = null, activeAuthRecord = null;
  let realtimeChannel = null, allCloudFiles = [], folderSet = new Set(["My Drive"]), currentPath = "My Drive";
  let driveFilter = "drive", layoutMode = "grid", pendingUploadPath = null, displayedFiles = [], selectedIds = new Set(), starredSet = new Set();
  let lbIndex = 0, autoplayTimer = null, lastTapTime = 0, clockRaf = null, lastDateStr = "", wcStream = null, modalSubmitHandler = null, pendingDeleteAction = null;

  // ---------- A. SMOOTH LOW-VOLUME RACING SOUND ENGINE ----------
  let audioCtx = null, engineRunning = false, entrySoundPlayed = false, activeRaceNodes = [];
  function ensureAudio() {
    if (!audioCtx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) audioCtx = new AC(); }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }
  function stopContinuousRaceSound() { activeRaceNodes.forEach((n) => { try { n.stop(); } catch {} }); activeRaceNodes = []; }
  function playContinuousRacingSound(variant = "race") {
    const ctx = ensureAudio(); if (!ctx || ctx.state !== "running") return false;
    stopContinuousRaceSound();
    const now = ctx.currentTime, totalDur = 6.5, base = variant === "start" ? 50 : 62;
    const oscWarm = ctx.createOscillator(), oscSub = ctx.createOscillator(), oscTurbo = ctx.createOscillator();
    const filter = ctx.createBiquadFilter(), masterGain = ctx.createGain(), turboGain = ctx.createGain();
    oscWarm.type = "triangle"; oscSub.type = "sine"; oscTurbo.type = "sine";
    [oscWarm, oscSub].forEach((o, idx) => {
      const m = idx === 0 ? 1 : 0.5;
      o.frequency.setValueAtTime(base * m, now); o.frequency.exponentialRampToValueAtTime(base * 2.1 * m, now + 1.8);
      o.frequency.exponentialRampToValueAtTime(base * 1.4 * m, now + 2.05); o.frequency.exponentialRampToValueAtTime(base * 2.4 * m, now + 4.1);
      o.frequency.exponentialRampToValueAtTime(base * 1.65 * m, now + 4.35); o.frequency.exponentialRampToValueAtTime(base * 2.6 * m, now + 6.3);
    });
    oscTurbo.frequency.setValueAtTime(340, now); oscTurbo.frequency.exponentialRampToValueAtTime(760, now + 1.8);
    oscTurbo.frequency.exponentialRampToValueAtTime(480, now + 2.05); oscTurbo.frequency.exponentialRampToValueAtTime(860, now + 4.1);
    oscTurbo.frequency.exponentialRampToValueAtTime(540, now + 4.35); oscTurbo.frequency.exponentialRampToValueAtTime(920, now + 6.3);
    filter.type = "lowpass"; filter.frequency.setValueAtTime(190, now); filter.frequency.linearRampToValueAtTime(360, now + 4.0); filter.frequency.linearRampToValueAtTime(280, now + totalDur);
    masterGain.gain.setValueAtTime(0.001, now); masterGain.gain.linearRampToValueAtTime(0.075, now + 0.35); masterGain.gain.setValueAtTime(0.07, now + 5.3); masterGain.gain.exponentialRampToValueAtTime(0.0008, now + totalDur);
    turboGain.gain.value = 0.008;
    oscWarm.connect(filter); oscSub.connect(filter); oscTurbo.connect(turboGain); turboGain.connect(masterGain); filter.connect(masterGain); masterGain.connect(ctx.destination);
    oscWarm.start(now); oscSub.start(now); oscTurbo.start(now);
    oscWarm.stop(now + totalDur + 0.05); oscSub.stop(now + totalDur + 0.05); oscTurbo.stop(now + totalDur + 0.05);
    activeRaceNodes = [oscWarm, oscSub, oscTurbo];
    return true;
  }
  function playEngineIgnitionAndRun() {
    const ctx = ensureAudio(); if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.16, 0.32].forEach((off) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(48, now + off); o.frequency.linearRampToValueAtTime(64, now + off + 0.11);
      g.gain.setValueAtTime(0.001, now + off); g.gain.linearRampToValueAtTime(0.06, now + off + 0.04); g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.13);
      o.connect(g); g.connect(ctx.destination); o.start(now + off); o.stop(now + off + 0.14);
    });
    setTimeout(() => { if (engineRunning) playContinuousRacingSound("start"); }, 460);
  }
  function playSoftShiftBlip(brand = "mercedes") {
    const ctx = ensureAudio(); if (!ctx || ctx.state !== "running") return;
    const now = ctx.currentTime, dur = 0.16, startF = brand === "bmw" ? 88 : 66;
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(startF, now);
    o.frequency.exponentialRampToValueAtTime(startF * 1.65, now + dur * 0.5); o.frequency.exponentialRampToValueAtTime(startF * 1.1, now + dur);
    f.type = "lowpass"; f.frequency.value = 320;
    g.gain.setValueAtTime(0.001, now); g.gain.linearRampToValueAtTime(0.055, now + 0.03); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    o.connect(f); f.connect(g); g.connect(ctx.destination); o.start(now); o.stop(now + dur + 0.02);
  }
  if (engineStartBtn) engineStartBtn.onclick = (e) => {
    e.stopPropagation(); entrySoundPlayed = true;
    if (engineRunning) { engineRunning = false; engineStartBtn.classList.remove("engine-on"); if (engineBtnState) engineBtnState.textContent = "START"; stopContinuousRaceSound(); }
    else { engineRunning = true; engineStartBtn.classList.add("engine-on"); if (engineBtnState) engineBtnState.textContent = "STOP"; playEngineIgnitionAndRun(); }
  };
  function tryPlayEntryRaceSound() {
    if (entrySoundPlayed || !isLocked) return;
    const ctx = ensureAudio(); if (!ctx) return;
    if (ctx.state === "running") { entrySoundPlayed = true; playContinuousRacingSound("race"); }
    else ctx.resume().then(() => { if (!entrySoundPlayed && isLocked) { entrySoundPlayed = true; playContinuousRacingSound("race"); } }).catch(() => {});
  }
  window.addEventListener("load", tryPlayEntryRaceSound);
  ["pointerdown", "keydown", "touchstart"].forEach((ev) => document.addEventListener(ev, () => { ensureAudio(); if (!entrySoundPlayed && isLocked) tryPlayEntryRaceSound(); }, { once: true }));

  // ---------- B. TOP HEADER, WEATHER, CLOCK & NAVIGATION ----------
  if (sggBtn && sggFullname) sggBtn.onclick = () => sggFullname.classList.toggle("open");

  let activeWeather = "rainy", particles = [], snowDriftPile = [], sunRayAngle = 0;
  function resizeWeatherCanvas() { if (weatherCanvas) { weatherCanvas.width = window.innerWidth; weatherCanvas.height = window.innerHeight; initParticles(); } }
  function initParticles() {
    if (!weatherCanvas) return; particles = []; const w = weatherCanvas.width, h = weatherCanvas.height;
    if (activeWeather === "rainy") for (let i = 0; i < 120; i++) particles.push({ x: Math.random() * w, y: Math.random() * h, len: 14 + Math.random() * 14, sp: 11 + Math.random() * 8 });
    else if (activeWeather === "winter") {
      for (let i = 0; i < 90; i++) particles.push({ x: Math.random() * w, y: Math.random() * h, r: 1.5 + Math.random() * 3, vy: 0.9 + Math.random() * 1.4, vx: (Math.random() - 0.5) * 0.7 });
      snowDriftPile = new Array(Math.ceil(w / 10)).fill(2);
    } else for (let i = 0; i < 42; i++) particles.push({ x: Math.random() * w, y: Math.random() * h, r: 1.2 + Math.random() * 2.5, a: Math.random() * 6.28, vx: 0.15 + Math.random() * 0.25, vy: -0.15 + Math.random() * 0.3 });
  }
  function renderWeatherLoop() {
    if (!isLocked || !wCtx || !weatherCanvas) return;
    const w = weatherCanvas.width, h = weatherCanvas.height; wCtx.clearRect(0, 0, w, h);
    if (activeWeather === "rainy") {
      wCtx.strokeStyle = "rgba(186,230,253,0.36)"; wCtx.lineWidth = 1.2; wCtx.beginPath();
      for (const p of particles) { wCtx.moveTo(p.x, p.y); wCtx.lineTo(p.x - 3, p.y + p.len); p.x -= 1.2; p.y += p.sp; if (p.y > h) { p.y = -20; p.x = Math.random() * (w + 40); } }
      wCtx.stroke();
    } else if (activeWeather === "winter") {
      wCtx.fillStyle = "rgba(240,249,255,0.82)";
      for (const p of particles) {
        wCtx.beginPath(); wCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); wCtx.fill(); p.x += p.vx + Math.sin(p.y * 0.02) * 0.35; p.y += p.vy;
        if (p.y >= h - 4) { const idx = Math.max(0, Math.min(snowDriftPile.length - 1, Math.floor(p.x / 10))); if (snowDriftPile[idx] < 16) snowDriftPile[idx] += 0.25; p.y = -8; p.x = Math.random() * w; }
      }
      wCtx.fillStyle = "rgba(224,242,254,0.28)";
      for (let i = 0; i < snowDriftPile.length; i++) wCtx.fillRect(i * 10, h - snowDriftPile[i], 11, snowDriftPile[i]);
    } else {
      sunRayAngle += 0.004; const sx = w * 0.84, sy = 40;
      [2.25, 2.48, 2.72, 2.95, 3.18].forEach((baseA, idx) => {
        const a = baseA + Math.sin(sunRayAngle + idx) * 0.035, spread = 0.065 + (idx % 2) * 0.03, len = Math.max(w, h) * 1.4;
        const g = wCtx.createLinearGradient(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
        g.addColorStop(0, "rgba(254,240,138,0.14)"); g.addColorStop(0.45, "rgba(251,191,36,0.05)"); g.addColorStop(1, "rgba(251,191,36,0)");
        wCtx.fillStyle = g; wCtx.beginPath(); wCtx.moveTo(sx, sy);
        wCtx.lineTo(sx + Math.cos(a - spread) * len, sy + Math.sin(a - spread) * len); wCtx.lineTo(sx + Math.cos(a + spread) * len, sy + Math.sin(a + spread) * len); wCtx.closePath(); wCtx.fill();
      });
      [{ t: 0.22, r: 34, c: "rgba(254,240,138,0.09)" }, { t: 0.38, r: 18, c: "rgba(251,146,60,0.11)" }, { t: 0.56, r: 52, c: "rgba(125,211,252,0.07)" }, { t: 0.72, r: 24, c: "rgba(253,224,71,0.08)" }].forEach((fl) => {
        wCtx.fillStyle = fl.c; wCtx.beginPath(); wCtx.arc(sx - fl.t * (w * 0.68), sy + fl.t * (h * 0.68), fl.r, 0, Math.PI * 2); wCtx.fill();
      });
      for (const p of particles) {
        p.a += 0.025; p.x += p.vx; p.y += p.vy; if (p.x > w) p.x = 0; if (p.y > h) p.y = 0; if (p.y < 0) p.y = h;
        wCtx.fillStyle = `rgba(254,240,138,${0.18 + Math.abs(Math.sin(p.a)) * 0.32})`; wCtx.beginPath(); wCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); wCtx.fill();
      }
    }
    requestAnimationFrame(renderWeatherLoop);
  }
  weatherBtns.forEach((b) => b.onclick = () => { activeWeather = b.dataset.weather; document.documentElement.setAttribute("data-weather", activeWeather); weatherBtns.forEach((x) => x.classList.toggle("active", x === b)); initParticles(); });
  if (weatherCanvas && wCtx) { window.addEventListener("resize", resizeWeatherCanvas); resizeWeatherCanvas(); requestAnimationFrame(renderWeatherLoop); }

  function tickClock() {
    if (!isLocked) { clockRaf = null; return; }
    const now = new Date(), rawH = now.getHours();
    if (clockHmEl) clockHmEl.textContent = `${String(rawH % 12 || 12).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    if (clockSecEl) clockSecEl.textContent = `:${String(now.getSeconds()).padStart(2, "0")}`;
    if (clockAmpmEl) clockAmpmEl.textContent = rawH >= 12 ? "PM" : "AM";
    if (clockMsEl) clockMsEl.textContent = "." + String(now.getMilliseconds()).padStart(3, "0");
    const dKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
    if (clockDateEl && dKey !== lastDateStr) { lastDateStr = dKey; clockDateEl.textContent = now.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" }); }
    clockRaf = requestAnimationFrame(tickClock);
  }
  function startClock() { if (!clockRaf) clockRaf = requestAnimationFrame(tickClock); }
  function stopClock() { if (clockRaf) { cancelAnimationFrame(clockRaf); clockRaf = null; } }
  startClock();

  let p2TfIdx = 0;
  if (tfSlides.length > 1) setInterval(() => { if (isLocked) { p2TfIdx = (p2TfIdx + 1) % tfSlides.length; tfSlides.forEach((el, i) => el.classList.toggle("active", i === p2TfIdx)); } }, 5000);

  if (cornerTrigger) cornerTrigger.onclick = (e) => {
    e.preventDefault(); cornerTrigger.classList.remove("tf-animating"); void cornerTrigger.offsetWidth; cornerTrigger.classList.add("tf-animating");
    const now = Date.now();
    if (lastTapTime !== 0 && now - lastTapTime <= 1000) {
      lastTapTime = 0; passphraseInput.value = ""; unlockEnvNote.style.display = "none";
      unlockModal.classList.remove("hidden"); unlockModal.setAttribute("aria-hidden", "false"); requestAnimationFrame(() => passphraseInput.focus());
    } else lastTapTime = now;
  };

  function goToPage(idx) { currentPageIdx = Math.max(0, Math.min(vSections.length - 1, idx)); vSections[currentPageIdx]?.scrollIntoView({ behavior: "smooth" }); }
  if (scrollUpBtn) scrollUpBtn.onclick = () => goToPage(currentPageIdx - 1);
  if (scrollDownBtn) scrollDownBtn.onclick = () => goToPage(currentPageIdx + 1);
  pageDots.forEach((d) => d.onclick = () => goToPage(Number(d.dataset.page) || 0));

  let prevSectionIdx = 0;
  if (decoyView) decoyView.addEventListener("scroll", () => {
    currentPageIdx = Math.round(decoyView.scrollTop / (window.innerHeight || 1));
    pageDots.forEach((d, i) => d.classList.toggle("active", i === currentPageIdx));
    if (currentPageIdx !== prevSectionIdx) { prevSectionIdx = currentPageIdx; if (currentPageIdx === 1) playContinuousRacingSound("race"); }
  }, { passive: true });
  document.querySelectorAll(".h-arrow").forEach((b) => b.onclick = () => { const t = $(b.dataset.scrollTarget); if (t) t.scrollBy({ left: (Number(b.dataset.dir) || 1) * t.clientWidth, behavior: "smooth" }); });

  // ---------- C. PAGE 3 TOOLS ----------
  let lastHoverSound = 0;
  document.querySelectorAll(".tool-hover-sound, #calc-widget").forEach((w) => w.addEventListener("mouseenter", () => {
    const now = Date.now(); if (now - lastHoverSound > 450) { lastHoverSound = now; playSoftShiftBlip(Math.random() > 0.5 ? "bmw" : "mercedes"); }
  }));

  const calcWidget = $("calc-widget"), calcKbBadge = $("calc-kb-badge"), calcExprEl = $("calc-expr"), calcResEl = $("calc-res");
  let calcStr = "", calcFocused = false;
  function evalCalc(expr) {
    const c = expr.replace(/[^0-9+\-*/.%()]/g, ""); if (!c) return "0";
    try { const v = Function(`"use strict"; return (${c});`)(); return (typeof v === "number" && isFinite(v)) ? String(Number(v.toPrecision(10))) : "Error"; } catch { return "Error"; }
  }
  function handleCalcKey(k) {
    playSoftShiftBlip(k === "=" ? "mercedes" : "bmw");
    if (k === "C") { calcStr = ""; calcExprEl.textContent = "0"; calcResEl.textContent = "0"; }
    else if (k === "BS") { calcStr = calcStr.slice(0, -1); calcExprEl.textContent = calcStr || "0"; }
    else if (k === "=") { const r = evalCalc(calcStr); calcResEl.textContent = r; if (
