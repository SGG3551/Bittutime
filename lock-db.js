(() => {
  const PASSWORD_SALT = "stealth_vault_2026:";
  const FIXED_PASSWORD_HASH = "12c528a98cfdaa8507005e87dab5f15b5fea54aa3034b8e4103d4b4fa2f10d68"; // 3551
  const MAX_STORAGE_BYTES = 50 * 1024 * 1024 * 1024; // 50 GB
  const CHUNK_SIZE = 8 * 1024 * 1024;
  const PBKDF2_ITERATIONS = 150000;
  const DB_NAME = "StealthDriveVaultDB";
  const DB_VERSION = 1;

  const decoyView = document.getElementById("decoy-view");
  const slides = Array.from(document.querySelectorAll(".bg-slide"));
  const slideDots = Array.from(document.querySelectorAll(".slide-dot"));
  const clockTimeEl = document.getElementById("clock-time");
  const clockSecsEl = document.getElementById("clock-secs");
  const clockDateEl = document.getElementById("clock-date");
  const cornerTrigger = document.getElementById("corner-trigger");

  const unlockModal = document.getElementById("unlock-modal");
  const unlockClose = document.getElementById("unlock-close");
  const unlockForm = document.getElementById("unlock-form");
  const passphraseInput = document.getElementById("passphrase-input");
  const unlockBtn = document.getElementById("unlock-btn");
  const unlockEnvNote = document.getElementById("unlock-env-note");

  const appView = document.getElementById("app-view");
  const lockBtn = document.getElementById("lock-btn");
  const exportBackupBtn = document.getElementById("export-backup-btn");
  const importBackupBtn = document.getElementById("import-backup-btn");
  const backupFileInput = document.getElementById("backup-file-input");
  const toastStack = document.getElementById("toast-stack");

  let locked = true;
  let sessionKey = null;
  let db = null;
  let lastTap = 0;
  let currentSlide = 0;
  let slideTimer = null;
  let unlockCallback = null;
  let lockCallback = null;

  function setSlide(idx) {
    currentSlide = idx % slides.length;
    slides.forEach((el, i) => el.classList.toggle("active", i === currentSlide));
    slideDots.forEach((dot, i) => dot.classList.toggle("active", i === currentSlide));
  }
  function startSlideshow() {
    stopSlideshow();
    slideTimer = setInterval(() => { if (locked) setSlide((currentSlide + 1) % slides.length); }, 6000);
  }
  function stopSlideshow() {
    if (slideTimer) { clearInterval(slideTimer); slideTimer = null; }
  }
  slideDots.forEach((dot) => {
    dot.addEventListener("click", () => { setSlide(Number(dot.dataset.slide) || 0); startSlideshow(); });
  });

  function updateClock() {
    const now = new Date();
    clockTimeEl.textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    clockSecsEl.textContent = String(now.getSeconds()).padStart(2, "0");
    clockDateEl.textContent = now.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
  }
  updateClock();
  setInterval(updateClock, 1000);
  startSlideshow();

  cornerTrigger.addEventListener("click", (e) => {
    e.preventDefault();
    const now = Date.now();
    if (lastTap !== 0 && now - lastTap <= 1000) {
      lastTap = 0;
      passphraseInput.value = "";
      unlockEnvNote.style.display = "none";
      unlockModal.classList.remove("hidden");
      unlockModal.setAttribute("aria-hidden", "false");
      requestAnimationFrame(() => passphraseInput.focus());
    } else {
      lastTap = now;
    }
  });

  function closeUnlockModal() {
    passphraseInput.value = "";
    unlockEnvNote.style.display = "none";
    unlockModal.classList.add("hidden");
    unlockModal.setAttribute("aria-hidden", "true");
  }
  unlockClose.addEventListener("click", closeUnlockModal);
  unlockModal.addEventListener("click", (e) => { if (e.target === unlockModal) closeUnlockModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !unlockModal.classList.contains("hidden")) closeUnlockModal();
  });

  function shakeInput() {
    passphraseInput.value = "";
    passphraseInput.classList.remove("shake");
    void passphraseInput.offsetWidth;
    passphraseInput.classList.add("shake");
    passphraseInput.focus();
  }
  passphraseInput.addEventListener("animationend", () => passphraseInput.classList.remove("shake"));

  async function sha256Hex(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function deriveSessionKey(password) {
    const enc = new TextEncoder();
    const km = await crypto.subtle.importKey("raw", enc.encode(password), { name: "PBKDF2" }, false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: enc.encode("stealth_drive_aes_salt_2026"), iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
      km, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
    );
  }

  function openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const d = e.target.result;
        if (!d.objectStoreNames.contains("folders")) d.createObjectStore("folders", { keyPath: "id" });
        if (!d.objectStoreNames.contains("files")) {
          const st = d.createObjectStore("files", { keyPath: "id" });
          st.createIndex("by_folder", "folderId", { unique: false });
        }
        if (!d.objectStoreNames.contains("settings")) d.createObjectStore("settings", { keyPath: "key" });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function dbReq(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function getSetting(key) {
    const res = await dbReq(db.transaction("settings", "readonly").objectStore("settings").get(key));
    return res ? res.value : null;
  }

  async function setSetting(key, value) {
    await dbReq(db.transaction("settings", "readwrite").objectStore("settings").put({ key, value }));
  }

  async function getAllFolders() {
    const all = await dbReq(db.transaction("folders", "readonly").objectStore("folders").getAll());
    return all.sort((a, b) => a.createdAt - b.createdAt);
  }

  async function getAllFileRecords() {
    return dbReq(db.transaction("files", "readonly").objectStore("files").getAll());
  }

  async function encryptFileChunked(file, onProgress) {
    const total = file.size, chunks = [], cipherParts = [];
    let offset = 0;
    if (total === 0) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const c = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, sessionKey, new ArrayBuffer(0));
      chunks.push({ iv: Array.from(iv), len: c.byteLength });
      cipherParts.push(new Blob([c]));
      if (onProgress) onProgress(1);
      return { chunks, cipherBlob: new Blob(cipherParts) };
    }
    while (offset < total) {
      const end = Math.min(total, offset + CHUNK_SIZE);
      const plain = await file.slice(offset, end).arrayBuffer();
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, sessionKey, plain);
      chunks.push({ iv: Array.from(iv), len: cipher.byteLength });
      cipherParts.push(new Blob([cipher]));
      offset = end;
      if (onProgress) onProgress(offset / total);
    }
    return { chunks, cipherBlob: new Blob(cipherParts, { type: "application/octet-stream" }) };
  }

  async function decryptRecordToBlob(record) {
    const parts = [];
    let offset = 0;
    for (const ch of record.chunks) {
      const buf = await record.cipherBlob.slice(offset, offset + ch.len).arrayBuffer();
      offset += ch.len;
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: new Uint8Array(ch.iv) }, sessionKey, buf);
      parts.push(new Blob([plain]));
    }
    return new Blob(parts, { type: record.mime || "application/octet-stream" });
  }

  async function encryptThumbBlob(blob) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const c = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, sessionKey, await blob.arrayBuffer());
    return { thumbIv: Array.from(iv), thumbCipherBlob: new Blob([c]) };
  }

  async function decryptThumbUrl(record) {
    if (!record.thumbCipherBlob || !record.thumbIv) return null;
    const p = await crypto.subtle.decrypt({ name: "AES-GCM", iv: new Uint8Array(record.thumbIv) }, sessionKey, await record.thumbCipherBlob.arrayBuffer());
    return URL.createObjectURL(new Blob([p], { type: "image/jpeg" }));
  }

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

    unlockBtn.disabled = true;
    unlockBtn.textContent = "Unlocking...";
    passphraseInput.disabled = true;

    try {
      const h = await sha256Hex(PASSWORD_SALT + entered);
      if (h !== FIXED_PASSWORD_HASH) { passphraseInput.disabled = false; shakeInput(); return; }

      sessionKey = await deriveSessionKey(entered);
      passphraseInput.value = "";
      if (!db) db = await openDB();
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

      locked = false;
      stopSlideshow();
      closeUnlockModal();
      decoyView.classList.add("hidden");
      appView.classList.remove("hidden");
      appView.setAttribute("aria-hidden", "false");
      if (unlockCallback) await unlockCallback();
    } catch (err) {
      unlockEnvNote.textContent = err.message || "Storage unavailable.";
      unlockEnvNote.style.display = "block";
    } finally {
      unlockBtn.disabled = false;
      unlockBtn.textContent = "Unlock";
      passphraseInput.disabled = false;
    }
  });

  function lockAndHide() {
    locked = true;
    sessionKey = null;
    if (lockCallback) lockCallback();
    passphraseInput.value = "";
    document.documentElement.removeAttribute("data-theme");
    appView.classList.add("hidden");
    appView.setAttribute("aria-hidden", "true");
    decoyView.classList.remove("hidden");
    startSlideshow();
    window.scrollTo(0, 0);
  }
  lockBtn.addEventListener("click", lockAndHide);

  function showToast(msg) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    toastStack.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  exportBackupBtn.addEventListener("click", async () => {
    if (locked) return;
    const allFolders = await getAllFolders();
    const files = await getAllFileRecords();
    if (!files.length) { showToast("Nothing to export yet"); return; }

    const meta = {
      folders: allFolders,
      items: files.map((p) => ({
        id: p.id, folderId: p.folderId, kind: p.kind, name: p.name, mime: p.mime, size: p.size,
        width: p.width, height: p.height, duration: p.duration, starred: p.starred, trashed: p.trashed,
        createdAt: p.createdAt, seq: p.seq, chunks: p.chunks, cipherLen: p.cipherBlob.size,
        thumbIv: p.thumbIv || null, thumbLen: p.thumbCipherBlob ? p.thumbCipherBlob.size : 0
      }))
    };
    const metaBytes = new TextEncoder().encode(JSON.stringify(meta));
    const header = new Uint8Array(8);
    header.set([0x50, 0x56, 0x42, 0x32], 0);
    new DataView(header.buffer).setUint32(4, metaBytes.length, false);

    const parts = [header, metaBytes];
    for (const p of files) { parts.push(p.cipherBlob); if (p.thumbCipherBlob) parts.push(p.thumbCipherBlob); }
    const u = URL.createObjectURL(new Blob(parts, { type: "application/octet-stream" }));
    const a = document.createElement("a");
    a.href = u;
    a.download = `drive-vault-backup-${new Date().toISOString().slice(0, 10)}.pvault`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 2500);
    showToast(`Exported ${files.length} encrypted file(s)`);
  });

  importBackupBtn.addEventListener("click", () => backupFileInput.click());
  backupFileInput.addEventListener("change", async () => {
    const file = backupFileInput.files[0];
    backupFileInput.value = "";
    if (!file || locked) return;
    try {
      const head = await file.slice(0, 8).arrayBuffer();
      const h = new Uint8Array(head);
      if (String.fromCharCode(h[0], h[1], h[2], h[3]) !== "PVB2") throw new Error("Invalid backup file");
      const metaLen = new DataView(head).getUint32(4, false);
      const meta = JSON.parse(await file.slice(8, 8 + metaLen).text());
      let offset = 8 + metaLen;

      const tx = db.transaction(["folders", "files"], "readwrite");
      for (const f of (meta.folders || [])) tx.objectStore("folders").put(f);
      for (const item of (meta.items || [])) {
        const cipherBlob = file.slice(offset, offset + item.cipherLen);
        offset += item.cipherLen;
        let thumbCipherBlob = null;
        if (item.thumbLen > 0) { thumbCipherBlob = file.slice(offset, offset + item.thumbLen); offset += item.thumbLen; }
        tx.objectStore("files").put({
          id: item.id, folderId: item.folderId, kind: item.kind, name: item.name, mime: item.mime, size: item.size,
          width: item.width, height: item.height, duration: item.duration, starred: !!item.starred, trashed: !!item.trashed,
          createdAt: item.createdAt, seq: item.seq, chunks: item.chunks, cipherBlob, thumbIv: item.thumbIv, thumbCipherBlob
        });
      }
      await new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
      if (window.VaultApp.refreshAfterImport) await window.VaultApp.refreshAfterImport();
      showToast(`Imported ${(meta.items || []).length} item(s)`);
    } catch (err) {
      showToast(err.message || "Backup import failed");
    }
  });

  window.VaultApp = {
    MAX_STORAGE_BYTES,
    isLocked: () => locked,
    getDb: () => db,
    onUnlock: (fn) => { unlockCallback = fn; },
    onLock: (fn) => { lockCallback = fn; },
    dbReq, getSetting, setSetting, getAllFolders, getAllFileRecords,
    encryptFileChunked, decryptRecordToBlob, encryptThumbBlob, decryptThumbUrl, showToast,
    uid: (p = "id") => (crypto.randomUUID ? `${p}_${crypto.randomUUID()}` : `${p}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`),
    formatBytes: (b) => { if (!b) return "0 B"; const u = ["B", "KB", "MB", "GB"]; let i = 0, v = b; while (v >= 1024 && i < 3) { v /= 1024; i++; } return `${v.toFixed(i ? 1 : 0)} ${u[i]}`; },
    formatDuration: (s) => (!s || !isFinite(s)) ? "" : `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`,
    formatDate: (ts) => new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }),
    escapeHtml: (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]))
  };
})();