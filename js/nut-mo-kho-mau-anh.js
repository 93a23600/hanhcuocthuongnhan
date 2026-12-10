/* MODULE 1: NÚT MỞ KHO MẪU ẢNH CỐ ĐỊNH VỊ TRÍ & KÍCH THƯỚC (js/nut-mo-kho-mau-anh.js) */

window.isSampleLibraryOpen = window.isSampleLibraryOpen || false;
window.selectedSampleItemName = window.selectedSampleItemName || "";
window.sampleLibrarySearchQuery = window.sampleLibrarySearchQuery || "";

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
  const chestBox =
    document.querySelector(".game-chest-window")?.parentElement ||
    document.getElementById("gameGridSlotsContainer")?.closest(".rounded-2xl")?.parentElement;
  if (!chestBox || !chestBox.parentElement) return;

  const flexRow = chestBox.parentElement;
  flexRow.classList.add("relative");

  let sideRail = document.getElementById("sampleLibraryOuterRail");
  if (!sideRail) {
    sideRail = document.createElement("div");
    sideRail.id = "sampleLibraryOuterRail";
    flexRow.insertBefore(sideRail, chestBox);
  }

  // Khóa cứng khung rail trái để không bị xê dịch trái/phải khi nội dung bên phải đổi
  sideRail.className = "w-[116px] min-w-[116px] max-w-[116px] shrink-0 flex flex-col items-start pt-6 pr-2 self-start z-20";
  sideRail.style.transform = "translateX(0px)";

  const learnedIcons = (typeof appState !== "undefined" && appState && appState.learnedIcons)
    ? appState.learnedIcons
    : {};

  const totalGroups = Object.keys(learnedIcons).filter(k => {
    const arr = learnedIcons[k];
    return Array.isArray(arr) ? arr.length > 0 : !!arr;
  }).length;

  const isOpen = !!window.isSampleLibraryOpen;
  const labelText = isOpen ? "Về Rương" : `Kho Mẫu (${totalGroups})`;
  const iconName = isOpen ? "arrow-left" : "images";
  const colorCls = isOpen
    ? "bg-amber-500 text-slate-950 border-amber-300"
    : "bg-slate-900 hover:bg-slate-800 text-amber-300 border-amber-500/40";

  // Khóa cứng kích thước 104x64px cho cả 2 nút
  sideRail.innerHTML = `
    <button type="button" onclick="toggleSampleLibraryPanel()"
      title="Quản lý tên mẫu & toàn bộ ảnh mẫu"
      style="width:104px;height:64px;min-width:104px;max-width:104px;min-height:64px;max-height:64px;"
      class="shrink-0 rounded-xl text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition-colors shadow-lg border select-none ${colorCls}">
      <i data-lucide="${iconName}" class="w-4 h-4 shrink-0"></i>
      <span class="leading-tight text-center whitespace-nowrap">${labelText}</span>
    </button>
  `;

  if (window.lucide) lucide.createIcons();
};
