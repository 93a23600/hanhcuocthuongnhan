/* MODULE 3: HIỂN THỊ TOÀN BỘ ẢNH MẪU ĐÃ LƯU - CỘT PHẢI (js/luoi-anh-mau-da-luu.js) */

function escapeHtmlAttr(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

window.deleteSingleSampleImage = function(itemName, sampleIdx) {
  const cleanName = (itemName || "").trim();
  if (!cleanName || typeof appState === "undefined" || !appState.learnedIcons) return;

  // Lưu lại vị trí cuộn hiện tại của danh sách tên mẫu bên trái
  const listEl = document.getElementById("sampleLibraryNamesScrollBox");
  if (listEl) window.sampleNamesListScrollTop = listEl.scrollTop;

  const actualKey = Object.keys(appState.learnedIcons).find(
    k => k.trim().toLowerCase() === cleanName.toLowerCase()
  );
  if (!actualKey) return;

  const val = appState.learnedIcons[actualKey];
  if (Array.isArray(val)) {
    val.splice(sampleIdx, 1);
    // Giữ lại key mảng rỗng [] thay vì delete để không mất chọn mục hiện tại
  } else {
    appState.learnedIcons[actualKey] = [];
  }

  window.selectedSampleItemName = actualKey;
  if (typeof saveBrainState === "function") saveBrainState();
  if (typeof renderSampleLibraryManager === "function") renderSampleLibraryManager();
  if (typeof renderGameGridChest === "function" && !window.isSampleLibraryOpen) renderGameGridChest();
  if (typeof showToast === "function") showToast(`Đã xóa 1 ảnh mẫu khỏi [${cleanName}]!`, "info");
};

window.renderSampleLibraryImagesColumn = function(selectedName) {
  if (!selectedName) {
    return `
      <div class="flex items-center justify-center h-full min-h-[260px] bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-xs text-slate-500 italic">
        Chọn một tên mẫu ở danh sách bên trái để xem toàn bộ ảnh mẫu.
      </div>
    `;
  }

  const groups = typeof getSampleLibraryGroups === "function" ? getSampleLibraryGroups() : [];
  const group = groups.find(g => g.name.toLowerCase() === selectedName.toLowerCase());
  const samples = group ? group.samples : [];
  const safeJs = selectedName.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
  const safeHtmlName = escapeHtmlAttr(selectedName);

  const imagesHtml = samples.length === 0
    ? `<p class="text-xs text-slate-500 italic text-center py-8 col-span-full">Tên mẫu này chưa có ảnh mẫu AI nào được lưu.</p>`
    : samples.map((sample, idx) => {
        const imgSrc = typeof sample === "string" ? sample : (sample?.img || "");
        return `
          <div class="group relative bg-slate-900 border border-slate-700/80 rounded-xl p-1.5 flex flex-col items-center gap-1 hover:border-amber-500/60 transition">
            <img src="${imgSrc}" class="w-14 h-14 object-contain rounded-lg bg-[#090d14]">
            <span class="text-[10px] font-mono text-slate-400">Mẫu #${idx + 1}</span>
            <button type="button" onclick="deleteSingleSampleImage('${safeJs}', ${idx})"
              title="Xóa riêng ảnh mẫu này"
              class="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow">
              <i data-lucide="x" class="w-3 h-3"></i>
            </button>
          </div>
        `;
      }).join("");

  return `
    <div class="flex flex-col h-full bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-3">
      <!-- Thanh đổi tên & xóa nguyên mẫu -->
      <div class="space-y-2 border-b border-slate-800 pb-3">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[11px] font-bold uppercase text-amber-400">Đang xem: ${safeHtmlName} (${samples.length} ảnh)</span>
          <button type="button" onclick="deleteEntireSampleGroup('${safeJs}')"
            class="px-2.5 py-1 rounded-lg bg-rose-950/70 hover:bg-rose-900 text-rose-300 border border-rose-800/60 text-[11px] font-bold flex items-center gap-1 transition">
            <i data-lucide="trash-2" class="w-3 h-3"></i>
            <span>Xóa Mẫu Này</span>
          </button>
        </div>

        <div class="flex items-center gap-1.5">
          <input type="text" id="inputRenameSampleGroup" value="${safeHtmlName}"
            onkeydown="if(event.key==='Enter'){ event.preventDefault(); renameSampleGroupFromLibrary('${safeJs}'); }"
            placeholder="Nhập tên mới cho mẫu này..."
            class="flex-1 px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-emerald-300 font-semibold focus:outline-none focus:border-emerald-500">
          <button type="button" onclick="renameSampleGroupFromLibrary('${safeJs}')"
            class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 shrink-0 transition">
            <i data-lucide="check" class="w-3.5 h-3.5"></i>
            <span>Đổi Tên</span>
          </button>
        </div>
      </div>

      <!-- Lưới toàn bộ ảnh mẫu đã lưu -->
      <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5 overflow-y-auto max-h-[340px] pr-1 pt-1">
        ${imagesHtml}
      </div>
    </div>
  `;
};
