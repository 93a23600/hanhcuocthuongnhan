/* MODULE 1: NÚT MỞ KHO MẪU ẢNH Ở MÉP TRÁI RƯƠNG (js/nut-mo-kho-mau-anh.js) */

window.isSampleLibraryOpen = false;
window.selectedSampleItemName = "";
window.sampleLibrarySearchQuery = "";

window.toggleSampleLibraryPanel = function(forceState) {
  if (typeof forceState === "boolean") {
    window.isSampleLibraryOpen = forceState;
  } else {
    window.isSampleLibraryOpen = !window.isSampleLibraryOpen;
  }

  if (typeof renderSampleLibraryManager === "function") {
    renderSampleLibraryManager();
  }
};

window.mountSampleLibraryTriggerButton = function() {
  const gridContainer = document.getElementById("gameGridSlotsContainer");
  if (!gridContainer || !gridContainer.parentElement) return;

  const wrapper = gridContainer.parentElement;
  wrapper.classList.add("relative");

  let triggerBox = document.getElementById("sampleLibraryLeftTrigger");
  if (!triggerBox) {
    triggerBox = document.createElement("div");
    triggerBox.id = "sampleLibraryLeftTrigger";
    triggerBox.className = "mb-2.5 flex items-center justify-between gap-2";
    wrapper.insertBefore(triggerBox, gridContainer);
  }

  const totalGroups = Object.keys(appState.learnedIcons || {}).filter(k => {
    const arr = appState.learnedIcons[k];
    return Array.isArray(arr) ? arr.length > 0 : !!arr;
  }).length;

  triggerBox.innerHTML = `
    <button type="button" onclick="toggleSampleLibraryPanel()"
      class="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-md border ${
        window.isSampleLibraryOpen
          ? "bg-amber-500 text-slate-950 border-amber-400"
          : "bg-slate-900 hover:bg-slate-800 text-amber-300 border-amber-500/40"
      }">
      <i data-lucide="${window.isSampleLibraryOpen ? "arrow-left" : "images"}" class="w-3.5 h-3.5"></i>
      <span>${window.isSampleLibraryOpen ? "Quay Lại Rương" : `Quản Lý Tên & Ảnh Mẫu (${totalGroups})`}</span>
    </button>
    <span class="text-[11px] text-slate-500 hidden sm:inline">
      ${window.isSampleLibraryOpen ? "Chọn tên mẫu bên trái để xem, đổi tên hoặc xóa ảnh mẫu bên phải" : ""}
    </span>
  `;

  if (window.lucide) lucide.createIcons();
};
