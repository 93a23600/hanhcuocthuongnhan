/* FILE MẸ ĐIỀU PHỐI: QUẢN LÝ TÊN MẪU & TẤT CẢ ẢNH MẪU (js/quan-ly-kho-mau-anh.js) */

function getChestAndSidePanelElements() {
  const tabView = document.getElementById("tabGameGridView");
  const gridSlots = document.getElementById("gameGridSlotsContainer");

  // Tìm hàng flex chính chứa 2 cột (Cột Rương bên trái & Cột Chi Tiết Ô bên phải)
  let flexRow = tabView ? tabView.querySelector(".flex.flex-col.lg\\:flex-row, .flex.gap-4, .flex") : null;
  if (!flexRow && gridSlots) {
    let cur = gridSlots.parentElement;
    while (cur && cur.parentElement && cur.parentElement.id !== "tabGameGridView") {
      cur = cur.parentElement;
    }
    flexRow = cur?.parentElement?.id === "tabGameGridView" ? cur : gridSlots.closest(".flex");
  }

  if (!flexRow) {
    return { flexRow: null, chestBox: null, sidePanel: null };
  }

  const children = Array.from(flexRow.children).filter(
    (el) => el.id !== "sampleLibraryOuterRail" && el.id !== "sampleLibraryFullAreaPanel"
  );

  // Cột rương là cột chứa gameGridSlotsContainer, cột còn lại là sidePanel bên phải
  const chestBox = children.find((el) => gridSlots && el.contains(gridSlots)) || children[0] || null;
  const sidePanel = children.find((el) => el !== chestBox) || null;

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

  // Chế độ KHO MẪU: ẩn hẳn cột rương và cột ô đang chọn, mở rộng kho mẫu chiếm trọn khung
  setElementVisibility(chestBox, false);
  setElementVisibility(sidePanel, false);

  if (!fullPanel) {
    fullPanel = document.createElement("div");
    fullPanel.id = "sampleLibraryFullAreaPanel";
    flexRow.appendChild(fullPanel);
  }

  fullPanel.className =
    "flex-1 w-full min-w-0 bg-[#0c131a] border border-slate-800 rounded-2xl p-3.5 shadow-2xl space-y-3";
  setElementVisibility(fullPanel, true);

  const leftColHtml =
    typeof renderSampleLibraryNamesColumn === "function"
      ? renderSampleLibraryNamesColumn()
      : `<div class="p-4 text-xs text-rose-400">Chưa nạp được module danh-sach-ten-mau-anh.js</div>`;

  const rightColHtml =
    typeof renderSampleLibraryImagesColumn === "function"
      ? renderSampleLibraryImagesColumn(window.selectedSampleItemName)
      : `<div class="p-4 text-xs text-rose-400">Chưa nạp được module luoi-anh-mau-da-luu.js</div>`;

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
