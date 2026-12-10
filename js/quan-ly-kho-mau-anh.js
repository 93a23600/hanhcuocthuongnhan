/* FILE MẸ ĐIỀU PHỐI: QUẢN LÝ TÊN MẪU & TẤT CẢ ẢNH MẪU (js/quan-ly-kho-mau-anh.js) */

function getChestAndSidePanelElements() {
  const gridSlots = document.getElementById("gameGridSlotsContainer");
  const chestBox =
    document.querySelector(".game-chest-window")?.parentElement ||
    gridSlots?.closest(".rounded-2xl")?.parentElement ||
    gridSlots?.parentElement?.parentElement ||
    null;

  if (!chestBox || !chestBox.parentElement) {
    return { flexRow: null, chestBox: null, sidePanel: null };
  }

  const flexRow = chestBox.parentElement;
  const sidePanel =
    Array.from(flexRow.children).find(
      (el) =>
        el !== chestBox &&
        el.id !== "sampleLibraryOuterRail" &&
        el.id !== "sampleLibraryFullAreaPanel"
    ) || null;

  return { flexRow, chestBox, sidePanel };
}

function setElementVisibility(el, visible) {
  if (!el) return;
  if (visible) {
    el.classList.remove("hidden");
    el.style.display = "";
  } else {
    el.classList.add("hidden");
    el.style.display = "none";
  }
}

window.renderSampleLibraryManager = function() {
  if (typeof mountSampleLibraryTriggerButton === "function") {
    mountSampleLibraryTriggerButton();
  }

  const { flexRow, chestBox, sidePanel } = getChestAndSidePanelElements();
  if (!flexRow) return;

  let fullPanel = document.getElementById("sampleLibraryFullAreaPanel");

  if (!window.isSampleLibraryOpen) {
    // Chế độ RƯƠNG: ẩn hẳn kho mẫu, hiện lại đầy đủ rương + panel bên phải
    if (fullPanel) {
      setElementVisibility(fullPanel, false);
      fullPanel.innerHTML = "";
    }
    setElementVisibility(chestBox, true);
    setElementVisibility(sidePanel, true);

    if (typeof renderGameGridChest === "function") {
      renderGameGridChest();
    }
    return;
  }

  // Chế độ KHO MẪU: ẩn hẳn rương và panel bên phải, chỉ hiển thị kho mẫu độc lập
  setElementVisibility(chestBox, false);
  setElementVisibility(sidePanel, false);

  if (!fullPanel) {
    fullPanel = document.createElement("div");
    fullPanel.id = "sampleLibraryFullAreaPanel";
    flexRow.appendChild(fullPanel);
  }

  fullPanel.className =
    "flex-1 min-w-0 bg-[#0c131a] border border-slate-800 rounded-2xl p-3.5 shadow-2xl space-y-3";
  setElementVisibility(fullPanel, true);

  const leftColHtml =
    typeof renderSampleLibraryNamesColumn === "function"
      ? renderSampleLibraryNamesColumn()
      : "";
  const rightColHtml =
    typeof renderSampleLibraryImagesColumn === "function"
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
