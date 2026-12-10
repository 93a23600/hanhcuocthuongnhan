/* FILE MẸ ĐIỀU PHỐI: QUẢN LÝ TÊN MẪU & TẤT CẢ ẢNH MẪU (js/quan-ly-kho-mau-anh.js) */

window.renderSampleLibraryManager = function() {
  if (typeof mountSampleLibraryTriggerButton === "function") {
    mountSampleLibraryTriggerButton();
  }

  const chestBox = document.querySelector(".game-chest-window")?.parentElement;
  if (!chestBox || !chestBox.parentElement) return;

  const flexRow = chestBox.parentElement;
  const sidePanel = flexRow.children[flexRow.children.length - 1];
  let fullPanel = document.getElementById("sampleLibraryFullAreaPanel");

  if (!window.isSampleLibraryOpen) {
    if (fullPanel) fullPanel.classList.add("hidden");
    chestBox.classList.remove("hidden");
    if (sidePanel && sidePanel !== chestBox && sidePanel.id !== "sampleLibraryOuterRail") {
      sidePanel.classList.remove("hidden");
    }
    if (typeof renderGameGridChest === "function") renderGameGridChest();
    return;
  }

  // Ẩn cả khung rương lẫn cột "Ô Đang Chọn" để kho mẫu dùng trọn toàn bộ khu vực
  chestBox.classList.add("hidden");
  if (sidePanel && sidePanel !== chestBox && sidePanel.id !== "sampleLibraryOuterRail") {
    sidePanel.classList.add("hidden");
  }

  if (!fullPanel) {
    fullPanel = document.createElement("div");
    fullPanel.id = "sampleLibraryFullAreaPanel";
    fullPanel.className = "flex-1 min-w-0 bg-[#0c131a] border border-slate-800 rounded-2xl p-3.5 shadow-2xl space-y-3";
    flexRow.appendChild(fullPanel);
  }
  fullPanel.classList.remove("hidden");

  const leftColHtml = typeof renderSampleLibraryNamesColumn === "function"
    ? renderSampleLibraryNamesColumn()
    : "";
  const rightColHtml = typeof renderSampleLibraryImagesColumn === "function"
    ? renderSampleLibraryImagesColumn(window.selectedSampleItemName)
    : "";

  fullPanel.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
      <div class="flex items-center gap-2">
        <i data-lucide="folder-kanban" class="w-4 h-4 text-amber-400"></i>
        <h3 class="text-xs sm:text-sm font-bold text-white">Quản Lý Tên Mẫu & Toàn Bộ Ảnh Mẫu</h3>
      </div>
      <button type="button" onclick="toggleSampleLibraryPanel(false)"
        class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition">
        <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
        <span>Quay Lại Rương</span>
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-12 gap-3">
      <div class="md:col-span-5">${leftColHtml}</div>
      <div class="md:col-span-7">${rightColHtml}</div>
    </div>
  `;

  if (window.lucide) lucide.createIcons();
};

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    if (typeof mountSampleLibraryTriggerButton === "function") {
      mountSampleLibraryTriggerButton();
    }
  }, 150);
});
