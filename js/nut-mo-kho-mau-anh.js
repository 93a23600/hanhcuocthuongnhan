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

  // Khóa cứng độ rộng & vị trí rail bên trái, không cho co giãn hay dịch chuyển khi đổi trạng thái
  sideRail.className = "w-[112px] min-w-[112px] max-w-[112px] shrink-0 flex flex-col items-start pt-6 pr-2 self-start z-20";

  const totalGroups = Object.keys(appState.learnedIcons || {}).filter(k => {
    const arr = appState.learnedIcons[k];
    return Array.isArray(arr) ? arr.length > 0 : !!arr;
  }).length;

  const isOpen = !!window.isSampleLibraryOpen;
  const labelText = isOpen ? "Về Rương" : `Kho Mẫu (${totalGroups})`;
  const iconName = isOpen ? "arrow-left" : "images";
  const colorCls = isOpen
    ? "bg-amber-500 text-slate-950 border-amber-300"
    : "bg-slate-900 hover:bg-slate-800 text-amber-300 border-amber-500/40";

  // Khóa cứng w-[104px] h-[64px] để 2 nút y hệt nhau về kích thước và vị trí
  sideRail.innerHTML = `
    <button type="button" onclick="toggleSampleLibraryPanel()"
      title="Quản lý tên mẫu & toàn bộ ảnh mẫu"
      class="w-[104px] h-[64px] min-w-[104px] max-w-[104px] min-h-[64px] max-h-[64px] shrink-0 rounded-xl text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition-colors shadow-lg border select-none ${colorCls}">
      <i data-lucide="${iconName}" class="w-4 h-4 shrink-0"></i>
      <span class="leading-tight text-center whitespace-nowrap">${labelText}</span>
    </button>
  `;

  if (window.lucide) lucide.createIcons();
};
