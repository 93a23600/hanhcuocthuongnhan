/* FILE MẸ ĐIỀU PHỐI: QUẢN LÝ TÊN MẪU & TẤT CẢ ẢNH MẪU (js/quan-ly-kho-mau-anh.js) */

window.renderSampleLibraryManager = function() {
  if (typeof mountSampleLibraryTriggerButton === "function") {
    mountSampleLibraryTriggerButton();
  }

  const gridContainer = document.getElementById("gameGridSlotsContainer");
  if (!gridContainer || !gridContainer.parentElement) return;

  let panelEl = document.getElementById("sampleLibraryMainPanel");

  if (!window.isSampleLibraryOpen) {
    if (panelEl) panelEl.classList.add("hidden");
    gridContainer.classList.remove("hidden");
    if (typeof renderGameGridChest === "function") renderGameGridChest();
    return;
  }

  // Ẩn tạm lưới rương để mở khung 2 cột Quản lý Tên Mẫu (trái) & Ảnh Mẫu (phải)
  gridContainer.classList.add("hidden");

  if (!panelEl) {
    panelEl = document.createElement("div");
    panelEl.id = "sampleLibraryMainPanel";
    gridContainer.parentElement.appendChild(panelEl);
  }
  panelEl.classList.remove("hidden");

  const leftColHtml = typeof renderSampleLibraryNamesColumn === "function"
    ? renderSampleLibraryNamesColumn()
    : "";
  const rightColHtml = typeof renderSampleLibraryImagesColumn === "function"
    ? renderSampleLibraryImagesColumn(window.selectedSampleItemName)
    : "";

  panelEl.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-12 gap-3 pt-1">
      <div class="md:col-span-5">${leftColHtml}</div>
      <div class="md:col-span-7">${rightColHtml}</div>
    </div>
  `;

  if (window.lucide) lucide.createIcons();
};

// Tự động gắn nút khi DOM sẵn sàng hoặc sau mỗi lần render lưới rương
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    if (typeof mountSampleLibraryTriggerButton === "function") {
      mountSampleLibraryTriggerButton();
    }
  }, 150);
});
