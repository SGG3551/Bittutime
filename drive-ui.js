(() => {
  const V = window.VaultApp;

  const sidebar = document.getElementById("sidebar");
  const drawerBackdrop = document.getElementById("drawer-backdrop");
  const menuBtn = document.getElementById("menu-btn");
  const newFabBtn = document.getElementById("new-fab-btn");
  const newMenu = document.getElementById("new-menu");
  const navViewButtons = Array.from(document.querySelectorAll(".nav-item[data-view]"));
  const folderListEl = document.getElementById("folder-list");
  const sidebarNewFolderBtn = document.getElementById("sidebar-new-folder-btn");
  const storageUsageEl = document.getElementById("storage-usage");
  const quotaFillEl = document.getElementById("quota-fill");
  const themeToggleBtn = document.getElementById("theme-toggle-btn");

  const searchInput = document.getElementById("search-input");
  const loopPlayBtn = document.getElementById("loop-play-btn");
  const photoInput = document.getElementById("photo-input");
  const videoInput = document.getElementById("video-input");
  const audioInput = document.getElementById("audio-input");
  const anyInput = document.getElementById("any-input");
  const addPhotoCard = document.getElementById("add-photo-card");
  const addVideoCard = document.getElementById("add-video-card");
  const addAudioCard = document.getElementById("add-audio-card");

  const viewTitleEl = document.getElementById("view-title");
  const viewMetaEl = document.getElementById("view-meta");
  const emptyTrashBtn = document.getElementById("empty-trash-btn");
  const sortSelect = document.getElementById("sort-select");
  const viewModeBtn = document.getElementById("view-mode-btn");
  const bulkBar = document.getElementById("bulk-bar");
  const bulkCountEl = document.getElementById("bulk-count");
  const bulkSelectAllBtn = document.getElementById("bulk-select-all");
  const bulkDownloadBtn = document.getElementById("bulk-download");
  const bulkMoveBtn = document.getElementById("bulk-move");
  const bulkTrashBtn = document.getElementById("bulk-trash");
  const bulkClearBtn = document.getElementById("bulk-clear");
  const driveContent = document.getElementById("drive-content");

  const dragOverlay = document.getElementById("drag-overlay");
  const uploadPanel = document.getElementById("upload-panel");
  const upTitle = document.getElementById("up-title");
  const upPct = document.getElementById("up-pct");
  const upFile = document.getElementById("up-file");
  const upFill = document.getElementById("up-fill");

  const viewer = document.getElementById("viewer");
  const vBadge = document.getElementById("v-badge");
  const vName = document.getElementById("v-name");
  const vImg = document.getElementById("v-img");
  const vVideo = document.getElementById("v-video");
  const vAudioBox = document.getElementById("v-audio-box");
  const vAudioTitle = document.getElementById("v-audio-title");
  const vAudio = document.getElementById("v-audio");
  const vAutoplay = document.getElementById("v-autoplay");
  const vDownload = document.getElementById("v-download");
  const vClose = document.getElementById("v-close");
  const vPrev = document.getElementById("v-prev");
  const vNext = document.getElementById("v-next");

  const modalBg = document.getElementById("modal-bg");
  const modalTitle = document.getElementById("modal-title");
  const modalDesc = document.getElementById("modal-desc");
  const modalBody = document.getElementById("modal-body");
  const modalCancel = document.getElementById("modal-cancel");
  const modalConfirm = document.getElementById("modal-confirm");

  let folders = [], allItems = [], displayedItems = [], activeUrls = [];
  let activeView = "folder", activeFolderId = null, layoutMode = "grid";
  let selectedIds = new Set(), viewerItems = [], viewerIndex = 0;
  let activeMediaUrl = null, autoplayTimer = null, dragDepth = 0;

  V.onUnlock(async () => {
    applyTheme((await V.getSetting("theme")) || "light");
    activeFolderId = await V.getSetting("activeFolderId");
    layoutMode = (await V.getSetting("layoutMode")) || "grid";
    viewModeBtn.textContent = layoutMode === "grid" ? "☰ List" : "▦ Grid";
    await refreshDrive();
  });

  V.onLock(() => {
    closeViewer();
    closeDrawer();
    newMenu.classList.remove("open");
    modalBg.classList.remove("open");
    revokeUrls();
    selectedIds.clear();
    allItems = []; displayedItems = []; folders = [];
    driveContent.innerHTML = "";
    folderListEl.innerHTML = "";
  });

  V.refreshAfterImport = () => refreshDrive();

  function revokeUrls() { activeUrls.forEach((u) => URL.revokeObjectURL(u)); activeUrls = []; }

  function detectMediaKind(file) {
    const t = (file.type || "").toLowerCase(), n = (file.name || "").toLowerCase();
    if (t.startsWith("image/") || /\.(jpe?g|png|webp|gif|bmp|svg|avif)$/.test(n)) return "photo";
    if (t.startsWith("video/") || /\.(mp4|webm|mov|mkv|avi|m4v|ogv)$/.test(n)) return "video";
    if (t.startsWith("audio/") || /\.(mp3|wav|m4a|ogg|aac|flac|opus)$/.test(n)) return "audio";
    return "other";
  }

  function extractPhotoDims(blob) {
    return new Promise((res) => {
      const u = URL.createObjectURL(blob), img = new Image();
      img.onload = () => { URL.revokeObjectURL(u); res({ width: img.naturalWidth, height: img.naturalHeight }); };
      img.onerror = () => { URL.revokeObjectURL(u); res({ width: 0, height: 0 }); };
      img.src = u;
    });
  }

  function extractVideoMeta(file) {
    return new Promise((res) => {
      const u = URL.createObjectURL(file), v = document.createElement("video");
      v.preload = "metadata"; v.muted = true; v.playsInline = true;
      let done = false;
      const fin = (m) => { if (done) return; done = true; clearTimeout(t); v.pause(); v.removeAttribute("src"); v.load(); URL.revokeObjectURL(u); res(m); };
      const t = setTimeout(() => fin({ duration: 0, width: 0, height: 0, thumbBlob: null }), 3500);
      v.onloadedmetadata = () => { v.currentTime = (v.duration && isFinite(v.duration)) ? Math.min(1.5, v.duration * 0.15) : 0; };
      v.onseeked = () => {
        try {
          const s = v.videoWidth ? Math.min(1, 360 / v.videoWidth) : 1;
          const cw = Math.max(1, Math.round((v.videoWidth || 320) * s)), ch = Math.max(1, Math.round((v.videoHeight || 180) * s));
          const c = document.createElement("canvas"); c.width = cw; c.height = ch;
          c.getContext("2d").drawImage(v, 0, 0, cw, ch);
          c.toBlob((b) => { c.width = 0; c.height = 0; fin({ duration: v.duration || 0, width: v.videoWidth || 0, height: v.videoHeight || 0, thumbBlob: b }); }, "image/jpeg", 0.72);
        } catch { fin({ duration: v.duration || 0, width: v.videoWidth || 0, height: v.videoHeight || 0, thumbBlob: null }); }
      };
      v.onerror = () => fin({ duration: 0, width: 0, height: 0, thumbBlob: null });
      v.src = u;
    });
  }

  function extractAudioDur(file) {
    return new Promise((res) => {
      const u = URL.createObjectURL(file), a = document.createElement("audio");
      a.preload = "metadata";
      let done = false;
      const fin = (d) => { if (done) return; done = true; clearTimeout(t); a.removeAttribute("src"); URL.revokeObjectURL(u); res(d || 0); };
      const t = setTimeout(() => fin(0), 2500);
      a.onloadedmetadata = () => fin(a.duration);
      a.onerror = () => fin(0);
      a.src = u;
    });
  }

  async function uploadFilesToDrive(fileList, forcedKind = null) {
    if (V.isLocked()) return;
    const files = Array.from(fileList);
    if (!files.length) return;

    const existing = await V.getAllFileRecords();
    const used = existing.reduce((s, r) => s + (r.size || 0), 0);
    const batch = files.reduce((s, f) => s + (f.size || 0), 0);
    if (used + batch > V.MAX_STORAGE_BYTES) { V.showToast("50 GB limit reached!"); return; }

    let targetId = activeFolderId;
    if (activeView === "trash") { targetId = folders[0]?.id; activeView = "folder"; }
    const fItems = existing.filter((r) => r.folderId === targetId);
    let nextSeq = fItems.length ? Math.max(...fItems.map((p) => p.seq || 0)) + 1 : 1;

    uploadPanel.classList.add("show");
    for (let i = 0; i < files.length; i++) {
      const file = files[i], det = detectMediaKind(file);
      const kind = det !== "other" ? det : (forcedKind || "other");
      const ext = (file.type && file.type.split("/")[1]) ? file.type.split("/")[1].replace("jpeg", "jpg") : "bin";
      const name = (file.name && file.name !== "image.png") ? file.name : `${kind}_${Date.now()}.${ext}`;

      upTitle.textContent = `Encrypting (${i + 1} / ${files.length})`;
      upFile.textContent = `${name} (${V.formatBytes(file.size)})`;

      let width = 0, height = 0, duration = 0, thumbIv = null, thumbCipherBlob = null;
      if (kind === "photo") { const d = await extractPhotoDims(file); width = d.width; height = d.height; }
      else if (kind === "video") {
        const vm = await extractVideoMeta(file);
        duration = vm.duration; width = vm.width; height = vm.height;
        if (vm.thumbBlob) { const et = await V.encryptThumbBlob(vm.thumbBlob); thumbIv = et.thumbIv; thumbCipherBlob = et.thumbCipherBlob; }
      } else if (kind === "audio") { duration = await extractAudioDur(file); }

      const { chunks, cipherBlob } = await V.encryptFileChunked(file, (f) => {
        const pct = Math.round(((i + f) / files.length) * 100);
        upPct.textContent = `${pct}%`; upFill.style.width = `${pct}%`;
      });

      await V.dbReq(V.getDb().transaction("files", "readwrite").objectStore("files").put({
        id: V.uid("drv"), folderId: targetId, kind, name, mime: file.type || "application/octet-stream",
        size: file.size, width, height, duration, starred: false, trashed: false,
        createdAt: Date.now(), seq: nextSeq++, chunks, cipherBlob, thumbIv, thumbCipherBlob
      }));
    }
    uploadPanel.classList.remove("show");
    upFill.style.width = "0%";
    await refreshDrive();
    V.showToast(`Saved ${files.length} item(s)`);
  }

  async function refreshDrive() {
    if (V.isLocked()) return;
    folders = await V.getAllFolders();
    if (!folders.length) {
      const def = { id: V.uid("fld"), name: "My Photos", createdAt: Date.now() };
      await V.dbReq(V.getDb().transaction("folders", "readwrite").objectStore("folders").put(def));
      folders = [def];
    }
    if (!folders.some((f) => f.id === activeFolderId)) {
      activeFolderId = folders[0].id;
      await V.setSetting("activeFolderId", activeFolderId);
    }

    allItems = await V.getAllFileRecords();
    const active = allItems.filter((x) => !x.trashed), trashed = allItems.filter((x) => x.trashed);
    document.getElementById("count-all").textContent = active.length;
    document.getElementById("count-photo").textContent = active.filter((x) => x.kind === "photo").length;
    document.getElementById("count-video").textContent = active.filter((x) => x.kind === "video").length;
    document.getElementById("count-audio").textContent = active.filter((x) => x.kind === "audio").length;
    document.getElementById("count-starred").textContent = active.filter((x) => x.starred).length;
    document.getElementById("count-trash").textContent = trashed.length;

    const used = allItems.reduce((s, r) => s + (r.size || 0), 0);
    let capBytes = V.MAX_STORAGE_BYTES;
    let capLabel = "50 GB";
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const est = await navigator.storage.estimate();
        if (est.quota && est.quota < V.MAX_STORAGE_BYTES) {
          capBytes = est.quota;
          capLabel = `${V.formatBytes(est.quota)} (Disk Max)`;
        }
      } catch {}
    }
    storageUsageEl.textContent = `${V.formatBytes(used)} / ${capLabel}`;
    quotaFillEl.style.width = `${Math.min(100, (used / capBytes) * 100)}%`;

    renderSidebar(active);
    await renderWorkspace();
  }

  function renderSidebar(active) {
    const counts = {};
    for (const i of active) counts[i.folderId] = (counts[i.folderId] || 0) + 1;
    navViewButtons.forEach((b) => b.classList.toggle("active", b.dataset.view === activeView && activeView !== "folder"));
    const md = document.querySelector('.nav-item[data-view="folder"]');
    if (md) md.classList.toggle("active", activeView === "folder");

    folderListEl.innerHTML = "";
    folders.forEach((f) => {
      const row = document.createElement("div");
      row.className = `nav-item ${activeView === "folder" && f.id === activeFolderId ? "active" : ""}`;
      row.innerHTML = `<div class="nav-left"><span>📂</span><span class="nav-title">${V.escapeHtml(f.name)}</span></div>`;

      const right = document.createElement("div"); right.className = "folder-right";
      const tools = document.createElement("div"); tools.className = "folder-tools";
      const ren = document.createElement("button"); ren.className = "icon-btn-xs"; ren.textContent = "✎";
      ren.onclick = (e) => { e.stopPropagation(); promptRenameFolder(f); };
      tools.appendChild(ren);

      if (folders.length > 1) {
        const del = document.createElement("button"); del.className = "icon-btn-xs del"; del.textContent = "✕";
        del.onclick = (e) => { e.stopPropagation(); promptDeleteFolder(f); };
        tools.appendChild(del);
      }
      const pill = document.createElement("span"); pill.className = "count-pill"; pill.textContent = counts[f.id] || 0;
      right.append(tools, pill); row.appendChild(right);

      row.onclick = async () => {
        activeView = "folder"; activeFolderId = f.id; selectedIds.clear();
        await V.setSetting("activeFolderId", f.id);
        closeDrawer(); await refreshDrive();
      };
      folderListEl.appendChild(row);
    });
  }

  async function renderWorkspace() {
    revokeUrls();
    const q = searchInput.value.trim().toLowerCase();
    let items = activeView === "trash" ? allItems.filter((x) => x.trashed) : allItems.filter((x) => !x.trashed);

    if (activeView === "trash") viewTitleEl.textContent = "Trash";
    else if (activeView === "photo") { items = items.filter((x) => x.kind === "photo"); viewTitleEl.textContent = "All Photos"; }
    else if (activeView === "video") { items = items.filter((x) => x.kind === "video"); viewTitleEl.textContent = "All Videos"; }
    else if (activeView === "audio") { items = items.filter((x) => x.kind === "audio"); viewTitleEl.textContent = "All Audio"; }
    else if (activeView === "starred") { items = items.filter((x) => x.starred); viewTitleEl.textContent = "Starred"; }
    else {
      items = items.filter((x) => x.folderId === activeFolderId);
      const cf = folders.find((f) => f.id === activeFolderId);
      viewTitleEl.textContent = cf ? cf.name : "My Drive";
    }
    if (q) items = items.filter((x) => x.name.toLowerCase().includes(q));

    const sm = sortSelect.value;
    items.sort((a, b) => sm === "seq-asc" ? (a.seq - b.seq) : sm === "date-desc" ? (b.createdAt - a.createdAt) : sm === "name-asc" ? a.name.localeCompare(b.name) : ((b.size || 0) - (a.size || 0)));

    displayedItems = items;
    viewMetaEl.textContent = `${items.length} item(s) (${V.formatBytes(items.reduce((s, x) => s + (x.size || 0), 0))})`;
    emptyTrashBtn.classList.toggle("hidden", !(activeView === "trash" && items.length > 0));
    bulkTrashBtn.textContent = activeView === "trash" ? "Delete Forever" : "Move to Trash";
    updateBulkBar();

    for (const item of displayedItems) {
      if (item.kind === "photo") {
        try { const u = URL.createObjectURL(await V.decryptRecordToBlob(item)); activeUrls.push(u); item._previewUrl = u; item._plainUrl = u; } catch {}
      } else if (item.kind === "video" && item.thumbCipherBlob) {
        try { const tu = await V.decryptThumbUrl(item); if (tu) { activeUrls.push(tu); item._previewUrl = tu; } } catch {}
      }
    }

    driveContent.innerHTML = "";
    if (activeView === "folder" && !q && folders.length > 1) {
      const h = document.createElement("div"); h.className = "section-heading"; h.textContent = "Folders";
      const chips = document.createElement("div"); chips.className = "folder-chips";
      folders.forEach((f) => {
        const c = document.createElement("div"); c.className = "folder-chip";
        const cnt = allItems.filter((x) => !x.trashed && x.folderId === f.id).length;
        c.innerHTML = `<div class="folder-chip-left"><span>📂</span><span class="folder-chip-name">${V.escapeHtml(f.name)}</span></div><span class="count-pill">${cnt}</span>`;
        if (f.id === activeFolderId) c.style.borderColor = "var(--primary)";
        c.onclick = async () => { activeFolderId = f.id; selectedIds.clear(); await V.setSetting("activeFolderId", f.id); await refreshDrive(); };
        chips.appendChild(c);
      });
      driveContent.append(h, chips);
    }

    if (!displayedItems.length) {
      const empty = document.createElement("div"); empty.className = "empty-box";
      empty.innerHTML = activeView === "trash" ? "<h3>Trash is empty</h3>" : "<h3>No files here yet</h3><p>Add Photos, Videos, or Audio above, drag &amp; drop files, or press Ctrl+V.</p>";
      driveContent.appendChild(empty);
      return;
    }

    const fh = document.createElement("div"); fh.className = "section-heading"; fh.textContent = "Files";
    driveContent.appendChild(fh);
    if (layoutMode === "list") renderList(); else renderGrid();
  }

  function renderGrid() {
    const grid = document.createElement("div"); grid.className = "drive-grid";
    displayedItems.forEach((item, idx) => {
      const sel = selectedIds.has(item.id);
      const card = document.createElement("div"); card.className = `item-card ${sel ? "selected" : ""}`;
      const prev = document.createElement("div"); prev.className = "item-preview";
      prev.onclick = (e) => { if (!e.target.closest(".sel-check")) openViewer(idx); };

      if (item.kind === "photo" && item._previewUrl) {
        const img = document.createElement("img"); img.src = item._previewUrl; img.loading = "lazy"; prev.appendChild(img);
      } else if (item.kind === "video") {
        if (item._previewUrl) { const img = document.createElement("img"); img.src = item._previewUrl; prev.appendChild(img); }
        else { const vf = document.createElement("div"); vf.className = "video-fallback"; vf.textContent = "🎬"; prev.appendChild(vf); }
        const pl = document.createElement("div"); pl.className = "play-overlay"; pl.textContent = "▶"; prev.appendChild(pl);
        if (item.duration) { const d = document.createElement("span"); d.className = "dur-pill"; d.textContent = V.formatDuration(item.duration); prev.appendChild(d); }
      } else if (item.kind === "audio") {
        const av = document.createElement("div"); av.className = "audio-visual"; av.textContent = "🎵"; prev.appendChild(av);
        if (item.duration) { const d = document.createElement("span"); d.className = "dur-pill"; d.textContent = V.formatDuration(item.duration); prev.appendChild(d); }
      } else prev.textContent = "📄";

      const tl = document.createElement("div"); tl.className = "badge-tl";
      const cb = document.createElement("input"); cb.type = "checkbox"; cb.className = "sel-check"; cb.checked = sel;
      cb.onchange = () => toggleSel(item.id, cb.checked, card);
      const sq = document.createElement("span"); sq.className = "seq-pill"; sq.textContent = `#${idx + 1}`;
      tl.append(cb, sq);
      const tp = document.createElement("span"); tp.className = `type-pill ${item.kind}`; tp.textContent = item.kind;
      prev.append(tl, tp);

      const body = document.createElement("div"); body.className = "item-body";
      const tr = document.createElement("div"); tr.className = "item-title-row";
      const nm = document.createElement("div"); nm.className = "item-name"; nm.textContent = item.name;
      const st = document.createElement("button"); st.className = `star-btn ${item.starred ? "starred" : ""}`; st.textContent = item.starred ? "★" : "☆";
      st.onclick = () => toggleStar(item);
      tr.append(nm, st);

      const mt = document.createElement("div"); mt.className = "item-meta";
      mt.innerHTML = `<span>${V.formatBytes(item.size)}</span><span>${V.formatDate(item.createdAt)}</span>`;

      const act = document.createElement("div"); act.className = "item-actions";
      if (activeView === "trash") {
        act.append(mkBtn("Restore", "c-btn", () => restoreItems([item.id])), mkBtn("Delete", "c-btn danger", () => promptPermDel([item.id])));
      } else {
        act.append(mkBtn("Download", "c-btn", () => downloadItem(item)), mkBtn("Rename", "c-btn", () => promptRenameItem(item)));
        if (folders.length > 1) act.appendChild(mkBtn("Move", "c-btn", () => promptMoveItems([item.id])));
        act.appendChild(mkBtn("✕", "c-btn danger", () => trashItems([item.id])));
      }
      body.append(tr, mt, act);
      card.append(prev, body);
      grid.appendChild(card);
    });
    driveContent.appendChild(grid);
  }

  function renderList() {
    const wrap = document.createElement("div"); wrap.className = "drive-table-wrap";
    const table = document.createElement("table"); table.className = "drive-table";
    table.innerHTML = "<thead><tr><th>#</th><th>Name</th><th>Type</th><th>Size</th><th>Date</th><th>Actions</th></tr></thead>";
    const tbody = document.createElement("tbody");

    displayedItems.forEach((item, idx) => {
      const tr = document.createElement("tr");
      const icon = item.kind === "photo" ? "🖼" : item.kind === "video" ? "🎬" : item.kind === "audio" ? "🎵" : "📄";
      const td1 = document.createElement("td");
      const cb = document.createElement("input"); cb.type = "checkbox"; cb.className = "sel-check"; cb.checked = selectedIds.has(item.id);
      cb.onchange = () => toggleSel(item.id, cb.checked, tr);
      td1.append(cb, ` #${idx + 1}`);

      const td2 = document.createElement("td");
      const nc = document.createElement("div"); nc.className = "list-name-cell";
      nc.innerHTML = `<span>${icon}</span><span>${V.escapeHtml(item.name)}</span>`;
      nc.onclick = () => openViewer(idx); td2.appendChild(nc);

      const td3 = document.createElement("td"); td3.textContent = item.kind.toUpperCase() + (item.duration ? ` (${V.formatDuration(item.duration)})` : "");
      const td4 = document.createElement("td"); td4.textContent = V.formatBytes(item.size);
      const td5 = document.createElement("td"); td5.textContent = V.formatDate(item.createdAt);
      const td6 = document.createElement("td"); const div = document.createElement("div"); div.className = "list-actions";
      if (activeView === "trash") {
        div.append(mkBtn("Restore", "btn btn-secondary btn-sm", () => restoreItems([item.id])), mkBtn("Delete", "btn btn-danger btn-sm", () => promptPermDel([item.id])));
      } else {
        div.append(mkBtn("Download", "btn btn-secondary btn-sm", () => downloadItem(item)), mkBtn("Trash", "btn btn-danger btn-sm", () => trashItems([item.id])));
      }
      td6.appendChild(div);
      tr.append(td1, td2, td3, td4, td5, td6);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody); wrap.appendChild(table); driveContent.appendChild(wrap);
  }

  function mkBtn(txt, cls, fn) {
    const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = txt; b.onclick = fn; return b;
  }

  function toggleSel(id, checked, el) {
    if (checked) selectedIds.add(id); else selectedIds.delete(id);
    if (el) el.classList.toggle("selected", checked);
    updateBulkBar();
  }
  function updateBulkBar() {
    bulkBar.classList.toggle("show", selectedIds.size > 0);
    bulkCountEl.textContent = `${selectedIds.size} selected`;
    bulkMoveBtn.style.display = activeView === "trash" || folders.length < 2 ? "none" : "inline-flex";
  }

  async function downloadItem(item) {
    if (item._plainUrl) { const a = document.createElement("a"); a.href = item._plainUrl; a.download = item.name; a.click(); return; }
    V.showToast(`Decrypting ${item.name}...`);
    const u = URL.createObjectURL(await V.decryptRecordToBlob(item));
    const a = document.createElement("a"); a.href = u; a.download = item.name; a.click();
    setTimeout(() => URL.revokeObjectURL(u), 3000);
  }

  async function toggleStar(item) {
    const st = V.getDb().transaction("files", "readwrite").objectStore("files");
    const rec = await V.dbReq(st.get(item.id));
    if (rec) { rec.starred = !rec.starred; await V.dbReq(st.put(rec)); await refreshDrive(); }
  }

  async function trashItems(ids) {
    const tx = V.getDb().transaction("files", "readwrite"), st = tx.objectStore("files");
    for (const id of ids) { const r = await V.dbReq(st.get(id)); if (r) { r.trashed = true; st.put(r); } }
    await new Promise((res) => { tx.oncomplete = res; });
    selectedIds.clear(); await refreshDrive(); V.showToast(`Moved ${ids.length} item(s) to Trash`);
  }

  async function restoreItems(ids) {
    const tx = V.getDb().transaction("files", "readwrite"), st = tx.objectStore("files");
    for (const id of ids) { const r = await V.dbReq(st.get(id)); if (r) { r.trashed = false; st.put(r); } }
    await new Promise((res) => { tx.oncomplete = res; });
    selectedIds.clear(); await refreshDrive(); V.showToast("Restored");
  }

  function promptPermDel(ids) {
    openModal({
      title: "Delete Forever?", desc: `Permanently delete ${ids.length} item(s)?`, confirmText: "Delete", danger: true,
      onConfirm: async () => {
        const tx = V.getDb().transaction("files", "readwrite"), st = tx.objectStore("files");
        for (const id of ids) st.delete(id);
        await new Promise((res) => { tx.oncomplete = res; });
        selectedIds.clear(); await refreshDrive(); V.showToast("Deleted");
      }
    });
  }

  function promptRenameItem(item) {
    const inp = document.createElement("input"); inp.type = "text"; inp.className = "modal-input"; inp.value = item.name;
    openModal({
      title: "Rename File", bodyEl: inp, confirmText: "Rename",
      onConfirm: async () => {
        if (!inp.value.trim()) return false;
        const st = V.getDb().transaction("files", "readwrite").objectStore("files");
        const r = await V.dbReq(st.get(item.id));
        if (r) { r.name = inp.value.trim(); await V.dbReq(st.put(r)); }
        await refreshDrive();
      }
    });
    setTimeout(() => { inp.focus(); inp.select(); }, 40);
  }

  function promptMoveItems(ids) {
    const sel = document.createElement("select"); sel.className = "modal-select";
    folders.forEach((f) => { const o = document.createElement("option"); o.value = f.id; o.textContent = f.name; if (f.id === activeFolderId) o.selected = true; sel.appendChild(o); });
    openModal({
      title: `Move ${ids.length} Item(s)`, bodyEl: sel, confirmText: "Move",
      onConfirm: async () => {
        const tx = V.getDb().transaction("files", "readwrite"), st = tx.objectStore("files");
        for (const id of ids) { const r = await V.dbReq(st.get(id)); if (r) { r.folderId = sel.value; st.put(r); } }
        await new Promise((res) => { tx.oncomplete = res; });
        selectedIds.clear(); await refreshDrive(); V.showToast("Moved");
      }
    });
  }

  function openCreateFolderModal() {
    const inp = document.createElement("input"); inp.type = "text"; inp.className = "modal-input"; inp.placeholder = "Folder name";
    openModal({
      title: "New Folder", bodyEl: inp, confirmText: "Create",
      onConfirm: async () => {
        if (!inp.value.trim()) return false;
        const f = { id: V.uid("fld"), name: inp.value.trim(), createdAt: Date.now() };
        await V.dbReq(V.getDb().transaction("folders", "readwrite").objectStore("folders").put(f));
        activeView = "folder"; activeFolderId = f.id; await V.setSetting("activeFolderId", f.id);
        await refreshDrive();
      }
    });
    setTimeout(() => inp.focus(), 40);
  }

  function promptRenameFolder(folder) {
    const inp = document.createElement("input"); inp.type = "text"; inp.className = "modal-input"; inp.value = folder.name;
    openModal({
      title: "Rename Folder", bodyEl: inp, confirmText: "Rename",
      onConfirm: async () => {
        if (!inp.value.trim()) return false;
        const st = V.getDb().transaction("folders", "readwrite").objectStore("folders");
        const f = await V.dbReq(st.get(folder.id)); if (f) { f.name = inp.value.trim(); await V.dbReq(st.put(f)); }
        await refreshDrive();
      }
    });
  }

  function promptDeleteFolder(folder) {
    openModal({
      title: `Delete "${folder.name}"?`, desc: "Folder and all items inside will be removed.", confirmText: "Delete", danger: true,
      onConfirm: async () => {
        const tx = V.getDb().transaction(["folders", "files"], "readwrite");
        allItems.filter((x) => x.folderId === folder.id).forEach((x) => tx.objectStore("files").delete(x.id));
        tx.objectStore("folders").delete(folder.id);
        await new Promise((res) => { tx.oncomplete = res; });
        await refreshDrive();
      }
    });
  }

  function openModal({ title, desc, bodyEl, confirmText = "Save", danger = false, onConfirm }) {
    modalTitle.textContent = title; modalDesc.textContent = desc || ""; modalDesc.style.display = desc ? "block" : "none";
    modalBody.innerHTML = ""; if (bodyEl) modalBody.appendChild(bodyEl);
    modalConfirm.textContent = confirmText; modalConfirm.style.background = danger ? "var(--danger)" : "";
    modalBg.classList.add("open"); modalBg.setAttribute("aria-hidden", "false");
    const close = () => { modalBg.classList.remove("open"); modalBg.setAttribute("aria-hidden", "true"); modalConfirm.onclick = null; modalCancel.onclick = null; };
    modalCancel.onclick = close;
    modalConfirm.onclick = async () => { if ((await onConfirm()) !== false) close(); };
  }
  modalBg.onclick = (e) => { if (e.target === modalBg) modalCancel.click(); };

  async function openViewer(idx) {
    if (!displayedItems.length) return;
    viewerItems = displayedItems; viewerIndex = idx;
    viewer.classList.add("open"); viewer.setAttribute("aria-hidden", "false");
    await renderViewer();
  }

  function stopPlayer() {
    vVideo.pause(); vVideo.removeAttribute("src"); vVideo.load();
    vAudio.pause(); vAudio.removeAttribute("src"); vAudio.load();
    if (activeMediaUrl) { URL.revokeObjectURL(activeMediaUrl); activeMediaUrl = null; }
  }

  function closeViewer() {
    if (autoplayTimer) { clearInterval(autoplayTimer); autoplayTimer = null; }
    vAutoplay.classList.remove("playing"); vAutoplay.textContent = "▶ Auto Loop";
    stopPlayer();
    vImg.classList.add("hidden"); vVideo.classList.add("hidden"); vAudioBox.classList.add("hidden");
    vImg.removeAttribute("src");
    viewer.classList.remove("open"); viewer.setAttribute("aria-hidden", "true");
  }

  async function renderViewer() {
    const item = viewerItems[viewerIndex];
    if (!item) return;
    stopPlayer();
    vImg.classList.add("hidden"); vVideo.classList.add("hidden"); vAudioBox.classList.add("hidden");
    vBadge.textContent = `${viewerIndex + 1} / ${viewerItems.length}`;
    vName.textContent = item.name;
    vAutoplay.style.display = item.kind === "photo" ? "inline-block" : "none";

    if (item.kind === "photo") {
      const u = item._plainUrl || URL.createObjectURL(await V.decryptRecordToBlob(item));
      if (!item._plainUrl) activeMediaUrl = u;
      vImg.src = u; vImg.classList.remove("hidden");
    } else if (item.kind === "video") {
      vName.textContent = `${item.name} (Decrypting...)`;
      const b = await V.decryptRecordToBlob(item);
      if (viewerItems[viewerIndex]?.id !== item.id || !viewer.classList.contains("open")) return;
      activeMediaUrl = URL.createObjectURL(b); vName.textContent = item.name;
      vVideo.src = activeMediaUrl; vVideo.classList.remove("hidden"); vVideo.play().catch(() => {});
    } else if (item.kind === "audio") {
      vAudio.style.display = "block"; vAudioTitle.textContent = `${item.name} (Decrypting...)`;
      vAudioBox.classList.remove("hidden");
      const b = await V.decryptRecordToBlob(item);
      if (viewerItems[viewerIndex]?.id !== item.id || !viewer.classList.contains("open")) return;
      activeMediaUrl = URL.createObjectURL(b); vAudioTitle.textContent = item.name;
      vAudio.src = activeMediaUrl; vAudio.play().catch(() => {});
    } else {
      vAudioTitle.textContent = item.name; vAudioBox.classList.remove("hidden"); vAudio.style.display = "none";
    }
  }

  function stepViewer(d) { if (viewerItems.length) { viewerIndex = (viewerIndex + d + viewerItems.length) % viewerItems.length; renderViewer(); } }

  loopPlayBtn.onclick = async () => {
    const p = displayedItems.filter((x) => x.kind === "photo");
    if (!p.length) { V.showToast("No photos to loop"); return; }
    viewerItems = p; viewerIndex = 0; viewer.classList.add("open"); viewer.setAttribute("aria-hidden", "false");
    await renderViewer();
    vAutoplay.classList.add("playing"); vAutoplay.textContent = "❚❚ Pause Loop";
    autoplayTimer = setInterval(() => stepViewer(1), 2600);
  };
  vAutoplay.onclick = () => {
    if (autoplayTimer) { clearInterval(autoplayTimer); autoplayTimer = null; vAutoplay.classList.remove("playing"); vAutoplay.textContent = "▶ Auto Loop"; }
    else { vAutoplay.classList.add("playing"); vAutoplay.textContent = "❚❚ Pause Loop"; autoplayTimer = setInterval(() => stepViewer(1), 2600); }
  };
  vDownload.onclick = () => { if (viewerItems[viewerIndex]) downloadItem(viewerItems[viewerIndex]); };
  vPrev.onclick = () => stepViewer(-1);
  vNext.onclick = () => stepViewer(1);
  vClose.onclick = closeViewer;

  newFabBtn.onclick = (e) => { e.stopPropagation(); newMenu.classList.toggle("open"); };
  document.addEventListener("click", () => newMenu.classList.remove("open"));
  newMenu.onclick = (e) => {
    const btn = e.target.closest("[data-action]"); if (!btn) return;
    newMenu.classList.remove("open");
    const a = btn.dataset.action;
    if (a === "upload-photo") photoInput.click();
    else if (a === "upload-video") videoInput.click();
    else if (a === "upload-audio") audioInput.click();
    else if (a === "upload-any") anyInput.click();
    else if (a === "new-folder") openCreateFolderModal();
  };

  addPhotoCard.onclick = () => photoInput.click();
  addVideoCard.onclick = () => videoInput.click();
  addAudioCard.onclick = () => audioInput.click();
  sidebarNewFolderBtn.onclick = openCreateFolderModal;

  photoInput.onchange = async () => { if (photoInput.files.length) await uploadFilesToDrive(photoInput.files, "photo"); photoInput.value = ""; };
  videoInput.onchange = async () => { if (videoInput.files.length) await uploadFilesToDrive(videoInput.files, "video"); videoInput.value = ""; };
  audioInput.onchange = async () => { if (audioInput.files.length) await uploadFilesToDrive(audioInput.files, "audio"); audioInput.value = ""; };
  anyInput.onchange = async () => { if (anyInput.files.length) await uploadFilesToDrive(anyInput.files); anyInput.value = ""; };

  navViewButtons.forEach((b) => {
    b.onclick = async () => { activeView = b.dataset.view; selectedIds.clear(); closeDrawer(); await refreshDrive(); };
  });
  searchInput.oninput = () => renderWorkspace();
  sortSelect.onchange = () => renderWorkspace();
  viewModeBtn.onclick = async () => {
    layoutMode = layoutMode === "grid" ? "list" : "grid";
    viewModeBtn.textContent = layoutMode === "grid" ? "☰ List" : "▦ Grid";
    await V.setSetting("layoutMode", layoutMode); renderWorkspace();
  };

  bulkSelectAllBtn.onclick = () => { displayedItems.forEach((x) => selectedIds.add(x.id)); renderWorkspace(); };
  bulkClearBtn.onclick = () => { selectedIds.clear(); renderWorkspace(); };
  bulkDownloadBtn.onclick = async () => { for (const id of selectedIds) { const i = displayedItems.find((x) => x.id === id); if (i) await downloadItem(i); } };
  bulkMoveBtn.onclick = () => promptMoveItems(Array.from(selectedIds));
  bulkTrashBtn.onclick = () => { const ids = Array.from(selectedIds); if (activeView === "trash") promptPermDel(ids); else trashItems(ids); };
  emptyTrashBtn.onclick = () => { const ids = allItems.filter((x) => x.trashed).map((x) => x.id); if (ids.length) promptPermDel(ids); };

  window.addEventListener("dragenter", (e) => { if (!V.isLocked() && e.dataTransfer && Array.from(e.dataTransfer.types).includes("Files")) { dragDepth++; dragOverlay.classList.add("show"); } });
  window.addEventListener("dragover", (e) => { if (!V.isLocked()) e.preventDefault(); });
  window.addEventListener("dragleave", () => { if (!V.isLocked()) { dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) dragOverlay.classList.remove("show"); } });
  window.addEventListener("drop", async (e) => {
    if (V.isLocked()) return;
    e.preventDefault(); dragDepth = 0; dragOverlay.classList.remove("show");
    if (e.dataTransfer?.files?.length) await uploadFilesToDrive(e.dataTransfer.files);
  });

  document.addEventListener("paste", async (e) => {
    if (V.isLocked() || (e.target && e.target.matches("input, textarea"))) return;
    const cd = e.clipboardData; if (!cd) return;
    const files = [];
    if (cd.items) for (const it of cd.items) if (it.kind === "file") { const f = it.getAsFile(); if (f) files.push(f); }
    if (!files.length && cd.files?.length) for (const f of cd.files) files.push(f);
    if (files.length) { e.preventDefault(); await uploadFilesToDrive(files); }
  });

  document.addEventListener("keydown", (e) => {
    if (viewer.classList.contains("open")) {
      if (e.key === "Escape") closeViewer();
      else if (e.key === "ArrowLeft") stepViewer(-1);
      else if (e.key === "ArrowRight") stepViewer(1);
    } else if (modalBg.classList.contains("open") && e.key === "Escape") modalCancel.click();
  });

  function applyTheme(t) {
    if (t === "dark") { document.documentElement.setAttribute("data-theme", "dark"); themeToggleBtn.textContent = "☀ Light Mode"; }
    else { document.documentElement.removeAttribute("data-theme"); themeToggleBtn.textContent = "☾ Dark Mode"; }
  }
  themeToggleBtn.onclick = async () => {
    const n = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(n); await V.setSetting("theme", n);
  };

  function closeDrawer() { sidebar.classList.remove("open"); drawerBackdrop.classList.remove("open"); }
  menuBtn.onclick = () => { sidebar.classList.add("open"); drawerBackdrop.classList.add("open"); };
  drawerBackdrop.onclick = closeDrawer;
})();