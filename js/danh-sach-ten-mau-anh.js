/* MODULE 2: DANH SÁCH TÊN MẪU HIỆN CÓ - CỘT TRÁI (js/danh-sach-ten-mau-anh.js) */

window.sampleNamesListScrollTop = window.sampleNamesListScrollTop || 0;

window.getSampleLibraryGroups = function() {
  const map = new Map();
  const stateObj = (typeof appState !== "undefined" && appState) ? appState : {};
  const learnedObj = stateObj.learnedIcons || {};

  const ensureGroup = (rawName) => {
    const clean = (rawName || "").trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (!map.has(key)) {
      const actualKey = Object.keys(learnedObj).find(
        k => k.trim().toLowerCase() === key
      );
      const rawSamples = actualKey ? learnedObj[actualKey] : null;
      const samples = Array.isArray(rawSamples)
        ? rawSamples
        : (rawSamples ? [rawSamples] : []);
      const lastSample = samples.length > 0 ? samples[samples.length - 1] : null;
      const coverImg = typeof lastSample === "string"
        ? lastSample
        : (lastSample?.img || "");

      map.set(key, {
        name: actualKey || clean,
        samples,
        count: samples.length,
        coverImg
      });
    }
  };

  Object.keys(learnedObj).forEach(ensureGroup);

  if (Array.isArray(stateObj.customKnownItems)) {
    stateObj.customKnownItems.forEach(ensureGroup);
  }

  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, "vi"));
};

window.selectSampleLibraryItem = function(itemName) {
  const listEl = document.getElementById("sampleLibraryNamesScrollBox");
  if (listEl) window.sampleNamesListScrollTop = listEl.scrollTop;

  window.selectedSampleItemName = itemName;
  if (typeof renderSampleLibraryManager === "function") {
    renderSampleLibraryManager();
  }
};

window.renderSampleLibraryNamesColumn = function() {
  const groups = getSampleLibraryGroups();
  const q = (window.sampleLibrarySearchQuery || "").trim().toLowerCase();
  const filtered = groups.filter(g => g.name.toLowerCase().includes(q));

  if (!window.selectedSampleItemName && filtered.length > 0) {
    window.selectedSampleItemName = filtered[0].name;
  }

  const listHtml = filtered.length === 0
    ? `<p class="text-xs text-slate-500 italic text-center py-6">Chưa có tên mẫu nào được lưu.</p>`
    : filtered.map(g => {
        const isSelected = g.name.toLowerCase() === (window.selectedSampleItemName || "").toLowerCase();
        const safeJs = g.name.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        const thumb = g.coverImg
          ? `<img src="${g.coverImg}" class="w-7 h-7 rounded object-cover border border-slate-700 bg-slate-900 shrink-0">`
          : `<div class="w-7 h-7 rounded bg-slate-900 border border-slate-800 flex items-center justify-center text-[10px] text-slate-600 shrink-0">✦</div>`;

        return `
          <button type="button" ${isSelected ? 'data-active-sample-row="1"' : ''}
            onclick="selectSampleLibraryItem('${safeJs}')"
            class="w-full text-left flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border transition ${
              isSelected
                ? "bg-emerald-950/50 border-emerald-500/70 text-emerald-200"
                : "bg-slate-950/90 border-slate-800/80 hover:border-slate-700 text-slate-200"
            }">
            <div class="flex items-center gap-2 min-w-0">
              ${thumb}
              <span class="text-xs font-bold truncate">${g.name}</span>
            </div>
            <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300 shrink-0">
              ${g.count} ảnh
            </span>
          </button>
        `;
      }).join("");

  setTimeout(() => {
    const listEl = document.getElementById("sampleLibraryNamesScrollBox");
    if (!listEl) return;
    listEl.scrollTop = window.sampleNamesListScrollTop || 0;
    if (window.shouldScrollActiveSampleIntoView) {
      window.shouldScrollActiveSampleIntoView = false;
      const activeRow = listEl.querySelector('[data-active-sample-row="1"]');
      if (activeRow) {
        activeRow.scrollIntoView({ block: "nearest" });
        window.sampleNamesListScrollTop = listEl.scrollTop;
      }
    }
  }, 0);

  return `
    <div class="flex flex-col h-full bg-slate-950/60 border border-slate-800 rounded-xl p-2.5 space-y-2">
      <div class="relative">
        <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2"></i>
        <input type="text" value="${(window.sampleLibrarySearchQuery || "").replace(/"/g, "&quot;")}"
          oninput="window.sampleLibrarySearchQuery = this.value; window.sampleNamesListScrollTop = 0; renderSampleLibraryManager();"
          placeholder="Tìm tên mẫu..."
          class="w-full pl-8 pr-2.5 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-amber-400">
      </div>
      <div id="sampleLibraryNamesScrollBox"
        onscroll="window.sampleNamesListScrollTop = this.scrollTop;"
        class="flex-1 overflow-y-auto space-y-1.5 max-h-[420px] pr-1">
        ${listHtml}
      </div>
    </div>
  `;
};
