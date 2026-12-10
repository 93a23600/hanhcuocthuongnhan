/* MODULE 1: NÚT MỞ KHO MẪU ẢNH CỐ ĐỊNH TUYỆT ĐỐI 1 TỌA ĐỘ (js/nut-mo-kho-mau-anh.js) */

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
  document.documentElement.style.scrollbarGutter = "stable";

  const gridSlots = document.getElementById("gameGridSlotsContainer");
  const chestBox =
    document.querySelector(".game-chest-window")?.parentElement ||
    gridSlots?.closest(".rounded-2xl")?.parentElement ||
    gridSlots?.parentElement?.parentElement ||
    null;

  if (!chestBox || !chestBox.parentElement) return;

  const flexRow = chestBox.parentElement;
  if (!flexRow.dataset.sampleRailMounted) {
    flexRow.style.position = "relative";
    flexRow.style.paddingLeft = "116px";
    flexRow.dataset.sampleRailMounted = "1";
  }

  let sideRail = document.getElementById("sampleLibraryOuterRail");
  if (!sideRail) {
    sideRail = document.createElement("div");
    sideRail.id = "sampleLibraryOuterRail";
    flexRow.insertBefore(sideRail, flexRow.firstChild);
  }

  sideRail.className = "z-20 select-none";
  sideRail.style.position = "absolute";
  sideRail.style.left = "0px";
  sideRail.style.top = "24px";
  sideRail.style.width = "104px";
  sideRail.style.height = "64px";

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

  sideRail.innerHTML = `
    <button type="button" onclick="toggleSampleLibraryPanel()"
      title="Quản lý tên mẫu & toàn bộ ảnh mẫu"
      style="width:104px;height:64px;min-width:104px;max-width:104px;min-height:64px;max-height:64px;box-sizing:border-box;"
      class="rounded-xl text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition-colors shadow-lg border select-none ${colorCls}">
      <i data-lucide="${iconName}" class="w-4 h-4 shrink-0"></i>
      <span class="leading-tight text-center whitespace-nowrap">${labelText}</span>
    </button>
  `;

  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
};
