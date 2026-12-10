/* MODULE 1: NÚT MỞ KHO MẪU ẢNH NẰM NGOÀI KHUNG RƯƠNG (js/nut-mo-kho-mau-anh.js) */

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
  const chestBox = document.querySelector(".game-chest-window")?.parentElement;
  if (!chestBox || !chestBox.parentElement) return;

  const flexRow = chestBox.parentElement;
  flexRow.classList.add("relative");

  let sideRail = document.getElementById("sampleLibraryOuterRail");
  if (!sideRail) {
    sideRail = document.createElement("div");
    sideRail.id = "sampleLibraryOuterRail";
    sideRail.className = "shrink-0 flex flex-col items-center pt-6 pr-1";
    flexRow.insertBefore(sideRail, chestBox);
  }

  const totalGroups = Object.keys(appState.learnedIcons || {}).filter(k => {
    const arr = appState.learnedIcons[k];
    return Array.isArray(arr) ? arr.length > 0 : !!arr;
  }).length;

  sideRail.innerHTML = `
    <button type="button" onclick="toggleSampleLibraryPanel()"
      title="Quản lý tên mẫu & toàn bộ ảnh mẫu"
      class="w-[104px] h-[58px] shrink-0 px-2 rounded-xl text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition shadow-lg border ${
        window.isSampleLibraryOpen
          ? "bg-amber-500 text-slate-950 border-amber-300"
          : "bg-slate-900 hover:bg-slate-800 text-amber-300 border-amber-500/40"
      }">
      <i data-lucide="${window.isSampleLibraryOpen ? "arrow-left" : "images"}" class="w-4 h-4 shrink-0"></i>
      <span class="leading-tight text-center whitespace-nowrap">${window.isSampleLibraryOpen ? "Về Rương" : `Kho Mẫu (${totalGroups})`}</span>
    </button>
  `;

  if (window.lucide) lucide.createIcons();
};
