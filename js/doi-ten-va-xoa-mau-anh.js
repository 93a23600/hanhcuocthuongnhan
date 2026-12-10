/* MODULE 4: ĐỔI TÊN & XÓA NGUYÊN NHÓM MẪU ẢNH (js/doi-ten-va-xoa-mau-anh.js) */

window.renameSampleGroupFromLibrary = function(oldName) {
  const inputEl = document.getElementById("inputRenameSampleGroup");
  const cleanOld = (oldName || "").trim();
  const cleanNew = (inputEl ? inputEl.value : "").trim();
  if (!cleanOld || !cleanNew || cleanOld === cleanNew) return;

  const lowerOld = cleanOld.toLowerCase();
  const lowerNew = cleanNew.toLowerCase();

  // 1. Gộp / chuyển ảnh mẫu trong learnedIcons
  if (!appState.learnedIcons) appState.learnedIcons = {};
  let collected = [];
  Object.keys(appState.learnedIcons).forEach(k => {
    if (k.trim().toLowerCase() === lowerOld) {
      const val = appState.learnedIcons[k];
      collected = collected.concat(Array.isArray(val) ? val : (val ? [val] : []));
      delete appState.learnedIcons[k];
    }
  });

  if (!Array.isArray(appState.learnedIcons[cleanNew])) {
    const cur = appState.learnedIcons[cleanNew];
    appState.learnedIcons[cleanNew] = cur ? [cur] : [];
  }
  appState.learnedIcons[cleanNew] = appState.learnedIcons[cleanNew].concat(collected);

  // 2. Cập nhật từ điển tên & danh sách đen
  if (Array.isArray(appState.deletedKnownItems)) {
    if (lowerOld !== lowerNew && !appState.deletedKnownItems.some(n => n.trim().toLowerCase() === lowerOld)) {
      appState.deletedKnownItems.push(cleanOld);
    }
    appState.deletedKnownItems = appState.deletedKnownItems.filter(n => n.trim().toLowerCase() !== lowerNew);
  }

  if (typeof KNOWN_ITEMS !== "undefined" && Array.isArray(KNOWN_ITEMS)) {
    KNOWN_ITEMS = KNOWN_ITEMS.filter(n => n.trim().toLowerCase() !== lowerOld);
    if (!KNOWN_ITEMS.some(n => n.trim().toLowerCase() === lowerNew)) KNOWN_ITEMS.push(cleanNew);
  }
  appState.customKnownItems = (appState.customKnownItems || []).filter(n => n.trim().toLowerCase() !== lowerOld);
  if (!appState.customKnownItems.some(n => n.trim().toLowerCase() === lowerNew)) {
    appState.customKnownItems.push(cleanNew);
  }

  // 3. Đồng bộ tên các ô trong tất cả rương
  (appState.chests || []).forEach(chest => {
    (chest.slots || []).forEach(slot => {
      if (slot && slot.name && slot.name.trim().toLowerCase() === lowerOld) {
        slot.name = cleanNew;
      }
    });
  });

  window.selectedSampleItemName = cleanNew;
  saveBrainState();
  saveChestsState();
  if (typeof renderSampleLibraryManager === "function") renderSampleLibraryManager();
  showToast(`Đã đổi tên mẫu [${cleanOld}] → [${cleanNew}]!`, "success");
};

window.deleteEntireSampleGroup = function(itemName) {
  const cleanName = (itemName || "").trim();
  if (!cleanName) return;
  const lowerTarget = cleanName.toLowerCase();

  if (!confirm(`Xóa tên mẫu [${cleanName}] và toàn bộ ảnh mẫu AI của nó (giữ nguyên ảnh cắt thực tế trên các ô rương)?`)) {
    return;
  }

  if (!Array.isArray(appState.deletedKnownItems)) appState.deletedKnownItems = [];
  if (!appState.deletedKnownItems.some(n => n.trim().toLowerCase() === lowerTarget)) {
    appState.deletedKnownItems.push(cleanName);
  }

  if (typeof KNOWN_ITEMS !== "undefined" && Array.isArray(KNOWN_ITEMS)) {
    KNOWN_ITEMS = KNOWN_ITEMS.filter(n => n.trim().toLowerCase() !== lowerTarget);
  }
  appState.customKnownItems = (appState.customKnownItems || []).filter(n => n.trim().toLowerCase() !== lowerTarget);

  if (appState.learnedIcons) {
    Object.keys(appState.learnedIcons).forEach(k => {
      if (k.trim().toLowerCase() === lowerTarget) delete appState.learnedIcons[k];
    });
  }

  // Gỡ tên ở các ô rương nhưng giữ nguyên cropImg gốc
  (appState.chests || []).forEach(chest => {
    (chest.slots || []).forEach((slot, idx) => {
      if (slot && slot.name && slot.name.trim().toLowerCase() === lowerTarget) {
        chest.slots[idx] = { ...slot, name: null, qty: 0, cropImg: slot.cropImg || null };
      }
    });
  });

  window.selectedSampleItemName = "";
  saveBrainState();
  saveChestsState();
  if (typeof renderSampleLibraryManager === "function") renderSampleLibraryManager();
  showToast(`Đã xóa mẫu [${cleanName}] và toàn bộ ảnh mẫu!`, "info");
};
