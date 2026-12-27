// =========================================================================
// 1. PASTE YOUR FREE SUPABASE PROJECT CREDENTIALS BELOW:
// =========================================================================
const SUPABASE_URL = "PASTE_YOUR_SUPABASE_PROJECT_URL_HERE";
const SUPABASE_ANON_KEY = "PASTE_YOUR_SUPABASE_ANON_KEY_HERE";
const BUCKET_NAME = "shared-gallery";

// Fixed password hash for "3551" (salted SHA-256 — password is NOT plaintext)
const PASSWORD_SALT = "stealth_vault_2026:";
const FIXED_PASSWORD_HASH = "12c528a98cfdaa8507005e87dab5f15b5fea54aa3034b8e4103d4b4fa2f10d68";
const PBKDF2_ITERATIONS = 150000;
const MAX_CLOUD_FILE_BYTES = 48 * 1024 * 1024; // 48 MB safe cap per file on Supabase free tier

(() => {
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

  let isLocked = true;
  let sb = null;
  let vaultId = null;
  let sessionKey = null;
  let realtimeChannel = null;
  let allCloudItems = [];
  let filteredItems = [];
  let activeFolderFilter = "ALL";
  let lbIndex = 0;
  let autoplayTimer = null;
  let lastTapTime = 0;
  let currentSlide = 0;
  let slideTimer = null;

  // ---------- 1. Decoy 2-Slide Mercedes Clock ----------
  function setSlide(idx) {
    currentSlide = idx % slides.length;
    slides.forEach((el, i) => el.classList.toggle("active", i === currentSlide));
    slideDots.forEach((d, i) => d.classList.toggle("active", i === currentSlide));
  }
  function startSlideshow() {
    stopSlideshow();
    slideTimer = setInterval(() => { if (isLocked) setSlide((currentSlide + 1) % slides.length); }, 6000);
  }
  function stopSlideshow() {
    if (slideTimer) { clearInterval(slideTimer); slideTimer = null; }
  }
  slideDots.forEach((d) => d.addEventListener("click", () => { setSlide(Number(d.dataset.slide) || 0); startSlideshow(); }));

  function updateClock() {
    const now = new Date();
    clockTimeEl.textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    clockSecsEl.textContent = String(now.getSeconds()).padStart(2, "0");
    clockDateEl.textContent = now.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
  }
  updateClock();
  setInterval(updateClock, 1000);
  startSlideshow();

  // ---------- 2. Double-Click / Double-Tap ? Trigger ----------
  cornerTrigger.addEventListener("click", (e) => {
    e.preventDefault();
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

  function closeUnlockModal() {
    passphraseInput.value = "";
    unlockEnvNote.style.display = "none";
    unlockModal.classList.add("hidden");
    unlockModal.setAttribute("aria-hidden", "true");
  }
  unlockClose.addEventListener("click", closeUnlockModal);
  unlockModal.addEventListener("click", (e) => { if (e.target === unlockModal) closeUnlockModal(); });

  function shakeInput() {
    passphraseInput.value = "";
    passphraseInput.classList.remove("shake");
    void passphraseInput.offsetWidth;
    passphraseInput.classList.add("shake");
    passphraseInput.focus();
  }
  passphraseInput.addEventListener("animationend", () => passphraseInput.classList.remove("shake"));

  // ---------- 3. Crypto & File Helpers ----------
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
        const maxD = 2048;
        let { width, height } = img;
        if (width <= maxD && height <= maxD && file.size <= 4 * 1024 * 1024) {
          file.arrayBuffer().then((b) => resolve({ bytes: b, mime: file.type || "image/jpeg" }));
          return;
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

  // ---------- 4. Unlock & Supabase Realtime ----------
  function isSupabaseConfigured() {
    return SUPABASE_URL.startsWith("https://") && SUPABASE_ANON_KEY.length > 20 && !SUPABASE_URL.includes("PASTE_YOUR");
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
      vaultId = await sha256Hex("vault_namespace_2026:" + entered);
      passphraseInput.value = "";

      isLocked = false;
      stopSlideshow();
      closeUnlockModal();
      decoyView.classList.add("hidden");
      galleryView.classList.remove("hidden");
      galleryView.setAttribute("aria-hidden", "false");

      if (!isSupabaseConfigured() || typeof window.supabase === "undefined") {
        setupBanner.classList.remove("hidden");
        syncBadge.innerHTML = `<span class="sync-dot" style="background:#ef4444"></span>Not Configured`;
        renderFoldersAndGrid();
        return;
      }

      setupBanner.classList.add("hidden");
      sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      await syncFromCloud();
      subscribeRealtime();
    } catch (err) {
      unlockEnvNote.textContent = err.message || "Could not unlock.";
      unlockEnvNote.style.display = "block";
    } finally {
      unlockBtn.disabled = false;
      unlockBtn.textContent = "Unlock";
      passphraseInput.disabled = false;
    }
  });

  async function syncFromCloud() {
    if (isLocked || !sb) return;
    syncBadge.innerHTML = `<span class="sync-dot" style="background:#facc15"></span>Syncing...`;

    const { data, error } = await sb
      .from("shared_gallery")
      .select("*")
      .eq("vault_id", vaultId)
      .order("created_at", { ascending: true });

    if (error) {
      showToast("Sync error: " + error.message);
      syncBadge.innerHTML = `<span class="sync-dot" style="background:#ef4444"></span>Sync Error`;
      return;
    }

    const prevMap = new Map(allCloudItems.map((x) => [x.id, x]));
    const nextList = [];

    for (const row of (data || [])) {
      const prev = prevMap.get(row.id);
      const kind = getMediaKind(row.mime_type, row.file_name);
      if (prev) {
        nextList.push(prev);
      } else if (kind === "photo") {
        try {
          const url = await downloadAndDecryptRow(row);
          nextList.push({ ...row, kind, url });
        } catch {}
      } else {
        // Videos/Audio decrypt on demand when played or downloaded
        nextList.push({ ...row, kind, url: null });
      }
    }

    const keepIds = new Set(nextList.map((x) => x.id));
    for (const old of allCloudItems) {
      if (!keepIds.has(old.id) && old.url) URL.revokeObjectURL(old.url);
    }

    allCloudItems = nextList;
    syncBadge.innerHTML = `<span class="sync-dot"></span>Live Sync`;
    renderFoldersAndGrid();
  }

  function subscribeRealtime() {
    if (!sb || realtimeChannel) return;
    realtimeChannel = sb
      .channel("shared-gallery-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "shared_gallery", filter: `vault_id=eq.${vaultId}` },
        async (payload) => {
          if (isLocked) return;
          if (payload.eventType === "INSERT" && payload.new) {
            const row = payload.new;
            if (allCloudItems.some((x) => x.id === row.id)) return;
            const kind = getMediaKind(row.mime_type, row.file_name);
            let url = null;
            if (kind === "photo") {
              try { url = await downloadAndDecryptRow(row); } catch { return; }
            }
            allCloudItems.push({ ...row, kind, url });
            renderFoldersAndGrid();
            showToast("New file synced!");
          } else if (payload.eventType === "DELETE" && payload.old) {
            const idx = allCloudItems.findIndex((x) => x.id === payload.old.id);
            if (idx !== -1) {
              if (allCloudItems[idx].url) URL.revokeObjectURL(allCloudItems[idx].url);
              allCloudItems.splice(idx, 1);
              renderFoldersAndGrid();
              if (!lightbox.classList.contains("hidden")) {
                if (!filteredItems.length) closeLightbox();
                else { lbIndex = Math.min(lbIndex, filteredItems.length - 1); renderLightbox(); }
              }
            }
          }
        }
      )
      .subscribe();
  }

  // ---------- 5. Upload Photos, Videos & Audio ----------
  async function uploadFiles(fileList, forcedKind = null) {
    if (isLocked || !sb) {
      if (!isSupabaseConfigured()) showToast("Paste your Supabase URL & Key in app.js first.");
      return;
    }
    const files = Array.from(fileList);
    if (!files.length) return;

    const folderName = uploadFolderSelect.value || "Shared Gallery";
    uploadPanel.classList.add("show");
    let uploaded = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > MAX_CLOUD_FILE_BYTES) {
        showToast(`${file.name} is over 48 MB (free plan limit)`);
        continue;
      }

      const kind = forcedKind || getMediaKind(file.type, file.name);
      const pct = Math.round((i / files.length) * 100);
      upLabel.textContent = `Uploading ${i + 1} of ${files.length}...`;
      upPct.textContent = `${pct}%`;
      upFill.style.width = `${pct}%`;

      try {
        const { ivHex, cipherBlob, mime, size } = await encryptMediaFile(file, kind);
        const path = `${vaultId}/${crypto.randomUUID()}.bin`;

        const { error: upErr } = await sb.storage.from(BUCKET_NAME).upload(path, cipherBlob, {
          contentType: "application/octet-stream",
          upsert: false
        });
        if (upErr) throw upErr;

        const cleanName = file.name && file.name !== "image.png" ? file.name : `${kind}_${Date.now()}`;
        const { data: inserted, error: dbErr } = await sb
          .from("shared_gallery")
          .insert([{
            vault_id: vaultId,
            folder_name: folderName,
            storage_path: path,
            iv_hex: ivHex,
            file_name: cleanName,
            mime_type: mime,
            file_size: size
          }])
          .select()
          .single();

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
      } catch (err) {
        showToast("Upload failed: " + (err.message || "Error"));
      }
    }

    upPct.textContent = "100%";
    upFill.style.width = "100%";
    setTimeout(() => { uploadPanel.classList.remove("show"); upFill.style.width = "0%"; }, 600);
    renderFoldersAndGrid();
    if (uploaded) showToast(`Uploaded ${uploaded} file(s) to "${folderName}"`);
  }

  // ---------- 6. Download & Delete ----------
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
      const a = document.createElement("a");
      a.href = u;
      a.download = item.file_name || "file";
      a.click();
    } catch (err) {
      showToast("Download failed: " + (err.message || "Error"));
    }
  }

  downloadAllBtn.addEventListener("click", async () => {
    if (!filteredItems.length) { showToast("No files to download"); return; }
    showToast(`Downloading ${filteredItems.length} file(s)...`);
    for (let i = 0; i < filteredItems.length; i++) {
      await triggerDownload(filteredItems[i]);
      if (i < filteredItems.length - 1) await new Promise((r) => setTimeout(r, 300));
    }
  });

  async function deleteCloudItem(item) {
    if (!sb || isLocked) return;
    if (!confirm(`Delete "${item.file_name}" for all devices?`)) return;
    await sb.storage.from(BUCKET_NAME).remove([item.storage_path]);
    const { error } = await sb.from("shared_gallery").delete().eq("id", item.id);
    if (error) { showToast("Delete error: " + error.message); return; }
    const idx = allCloudItems.findIndex((x) => x.id === item.id);
    if (idx !== -1) {
      if (allCloudItems[idx].url) URL.revokeObjectURL(allCloudItems[idx].url);
      allCloudItems.splice(idx, 1);
    }
    renderFoldersAndGrid();
    showToast("Deleted");
  }

  // ---------- 7. Render Dynamic Folders & Grid ----------
  function renderFoldersAndGrid() {
    const presets = ["Shared Gallery", "Family & Friends", "Trips", "Important"];
    const dynamicFolders = new Set(presets);
    allCloudItems.forEach((x) => { if (x.folder_name) dynamicFolders.add(x.folder_name); });

    // Sync select options
    const curTarget = uploadFolderSelect.value || "Shared Gallery";
    uploadFolderSelect.innerHTML = "";
    dynamicFolders.forEach((f) => {
      const opt = document.createElement("option");
      opt.value = f;
      opt.textContent = `Save to: ${f}`;
      if (f === curTarget) opt.selected = true;
      uploadFolderSelect.appendChild(opt);
    });

    // Render folder filter tabs
    folderTabsEl.innerHTML = "";
    const tabNames = ["ALL", ...Array.from(dynamicFolders)];
    if (!tabNames.includes(activeFolderFilter)) activeFolderFilter = "ALL";
    tabNames.forEach((name) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `folder-tab ${activeFolderFilter === name ? "active" : ""}`;
      btn.textContent = name === "ALL" ? "All Items" : name;
      btn.addEventListener("click", () => { activeFolderFilter = name; renderFoldersAndGrid(); });
      folderTabsEl.appendChild(btn);
    });

    // Filter + Search
    const q = searchInput.value.trim().toLowerCase();
    filteredItems = activeFolderFilter === "ALL"
      ? allCloudItems
      : allCloudItems.filter((x) => x.folder_name === activeFolderFilter);
    if (q) filteredItems = filteredItems.filter((x) => (x.file_name || "").toLowerCase().includes(q));

    photoCountEl.textContent = `${filteredItems.length} ${filteredItems.length === 1 ? "item" : "items"}`;
    photoGridWrap.innerHTML = "";

    if (!filteredItems.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = isSupabaseConfigured()
        ? "No files here yet. Upload from any laptop or phone!"
        : "Configure your Supabase keys in app.js to load the shared gallery.";
      photoGridWrap.appendChild(empty);
      return;
    }

    const grid = document.createElement("div");
    grid.className = "photo-grid";

    filteredItems.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "photo-card";

      const wrap = document.createElement("div");
      wrap.className = "thumb-wrap";
      wrap.addEventListener("click", () => openLightbox(idx));

      if (item.kind === "photo" && item.url) {
        const img = document.createElement("img");
        img.src = item.url;
        img.alt = item.file_name || "";
        img.loading = "lazy";
        wrap.appendChild(img);
      } else {
        const tile = document.createElement("div");
        tile.className = "media-tile";
        tile.innerHTML = item.kind === "video" ? "🎬<span>VIDEO • TAP TO PLAY</span>" : "🎵<span>AUDIO • TAP TO PLAY</span>";
        wrap.appendChild(tile);
      }

      const seq = document.createElement("span");
      seq.className = "seq-badge";
      seq.textContent = `#${idx + 1}`;
      const tp = document.createElement("span");
      tp.className = "type-badge";
      tp.textContent = item.kind;
      wrap.append(seq, tp);

      const body = document.createElement("div");
      body.className = "card-body";

      const nameEl = document.createElement("div");
      nameEl.className = "card-name";
      nameEl.textContent = item.file_name || "File";
      nameEl.title = item.file_name || "";

      const meta = document.createElement("div");
      meta.className = "card-meta";
      meta.textContent = `${item.folder_name} • ${new Date(item.created_at).toLocaleDateString()}`;

      const actions = document.createElement("div");
      actions.className = "card-actions";

      const dlBtn = document.createElement("button");
      dlBtn.type = "button";
      dlBtn.className = "c-btn";
      dlBtn.textContent = "⬇ Download";
      dlBtn.addEventListener("click", (e) => { e.stopPropagation(); triggerDownload(item); });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "c-btn danger";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", (e) => { e.stopPropagation(); deleteCloudItem(item); });

      actions.append(dlBtn, delBtn);
      body.append(nameEl, meta, actions);
      card.append(wrap, body);
      grid.appendChild(card);
    });

    photoGridWrap.appendChild(grid);
  }

  // ---------- 8. Lightbox & Media Player ----------
  function openLightbox(idx) {
    if (!filteredItems.length) return;
    lbIndex = idx;
    lightbox.classList.remove("hidden");
    lightbox.setAttribute("aria-hidden", "false");
    renderLightbox();
  }

  function stopPlayers() {
    lbVideo.pause(); lbVideo.removeAttribute("src"); lbVideo.load();
    lbAudio.pause(); lbAudio.removeAttribute("src"); lbAudio.load();
  }

  function closeLightbox() {
    if (autoplayTimer) { clearInterval(autoplayTimer); autoplayTimer = null; }
    lbAutoplay.textContent = "▶ Auto Loop";
    stopPlayers();
    lbImg.classList.add("hidden"); lbVideo.classList.add("hidden"); lbAudioBox.classList.add("hidden");
    lbImg.removeAttribute("src");
    lightbox.classList.add("hidden");
    lightbox.setAttribute("aria-hidden", "true");
  }

  async function renderLightbox() {
    const item = filteredItems[lbIndex];
    if (!item) return;
    stopPlayers();
    lbImg.classList.add("hidden"); lbVideo.classList.add("hidden"); lbAudioBox.classList.add("hidden");

    lbCounter.textContent = `${lbIndex + 1} / ${filteredItems.length}`;
    lbFilename.textContent = item.file_name || "";
    const multi = filteredItems.length > 1;
    lbPrev.style.display = multi ? "block" : "none";
    lbNext.style.display = multi ? "block" : "none";
    lbAutoplay.style.display = item.kind === "photo" ? "inline-flex" : "none";

    if (item.kind === "photo") {
      const u = await ensureDecryptedUrl(item);
      if (filteredItems[lbIndex]?.id !== item.id || lightbox.classList.contains("hidden")) return;
      lbImg.src = u;
      lbImg.alt = item.file_name || "";
      lbImg.classList.remove("hidden");
    } else if (item.kind === "video") {
      lbFilename.textContent = `${item.file_name} (Loading...)`;
      const u = await ensureDecryptedUrl(item);
      if (filteredItems[lbIndex]?.id !== item.id || lightbox.classList.contains("hidden")) return;
      lbFilename.textContent = item.file_name;
      lbVideo.src = u;
      lbVideo.classList.remove("hidden");
      lbVideo.play().catch(() => {});
    } else {
      lbAudioTitle.textContent = `${item.file_name} (Loading...)`;
      lbAudioBox.classList.remove("hidden");
      const u = await ensureDecryptedUrl(item);
      if (filteredItems[lbIndex]?.id !== item.id || lightbox.classList.contains("hidden")) return;
      lbAudioTitle.textContent = item.file_name;
      lbAudio.src = u;
      lbAudio.play().catch(() => {});
    }
  }

  function stepLightbox(delta) {
    if (filteredItems.length <= 1) return;
    lbIndex = (lbIndex + delta + filteredItems.length) % filteredItems.length;
    renderLightbox();
  }

  lbAutoplay.addEventListener("click", () => {
    if (autoplayTimer) { clearInterval(autoplayTimer); autoplayTimer = null; lbAutoplay.textContent = "▶ Auto Loop"; }
    else { lbAutoplay.textContent = "❚❚ Pause"; autoplayTimer = setInterval(() => stepLightbox(1), 2600); }
  });
  lbDownload.addEventListener("click", () => { if (filteredItems[lbIndex]) triggerDownload(filteredItems[lbIndex]); });
  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", () => stepLightbox(-1));
  lbNext.addEventListener("click", () => stepLightbox(1));
  lbStage.addEventListener("click", (e) => { if (e.target === lbStage) closeLightbox(); });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("hidden")) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") stepLightbox(-1);
      else if (e.key === "ArrowRight") stepLightbox(1);
    } else if (!unlockModal.classList.contains("hidden") && e.key === "Escape") {
      closeUnlockModal();
    }
  });

  let touchX = 0;
  lightbox.addEventListener("touchstart", (e) => { if (e.touches.length === 1) touchX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    if (e.changedTouches.length === 1) {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 55) stepLightbox(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  // ---------- 9. Lock & Wipe Memory ----------
  function lockAndHide() {
    isLocked = true;
    closeLightbox();
    if (realtimeChannel && sb) { sb.removeChannel(realtimeChannel); realtimeChannel = null; }
    sessionKey = null;
    vaultId = null;
    for (const item of allCloudItems) if (item.url) URL.revokeObjectURL(item.url);
    allCloudItems = [];
    filteredItems = [];
    photoGridWrap.innerHTML = "";
    passphraseInput.value = "";

    galleryView.classList.add("hidden");
    galleryView.setAttribute("aria-hidden", "true");
    decoyView.classList.remove("hidden");
    startSlideshow();
    window.scrollTo(0, 0);
  }
  lockBtn.addEventListener("click", lockAndHide);

  // ---------- 10. Upload, Folder, Drag-Drop & Ctrl+V Paste ----------
  addPhotoBtn.addEventListener("click", () => photoInput.click());
  addVideoBtn.addEventListener("click", () => videoInput.click());
  addAudioBtn.addEventListener("click", () => audioInput.click());

  photoInput.addEventListener("change", async () => { if (photoInput.files.length) await uploadFiles(photoInput.files, "photo"); photoInput.value = ""; });
  videoInput.addEventListener("change", async () => { if (videoInput.files.length) await uploadFiles(videoInput.files, "video"); videoInput.value = ""; });
  audioInput.addEventListener("change", async () => { if (audioInput.files.length) await uploadFiles(audioInput.files, "audio"); audioInput.value = ""; });

  newFolderBtn.addEventListener("click", () => {
    const name = prompt("Enter new shared folder name:");
    if (!name || !name.trim()) return;
    const clean = name.trim();
    const opt = document.createElement("option");
    opt.value = clean;
    opt.textContent = `Save to: ${clean}`;
    uploadFolderSelect.appendChild(opt);
    uploadFolderSelect.value = clean;
    activeFolderFilter = clean;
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
    const cd = e.clipboardData;
    if (!cd) return;
    const files = [];
    if (cd.items) for (const it of cd.items) if (it.kind === "file") { const f = it.getAsFile(); if (f) files.push(f); }
    if (!files.length && cd.files?.length) for (const f of cd.files) files.push(f);
    if (files.length) { e.preventDefault(); await uploadFiles(files); }
  });

  searchInput.addEventListener("input", () => renderFoldersAndGrid());
  refreshBtn.addEventListener("click", () => syncFromCloud());
  document.addEventListener("visibilitychange", () => {
    if (!isLocked && document.visibilityState === "visible") syncFromCloud();
  });

  function showToast(msg) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    toastStack.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }
})();