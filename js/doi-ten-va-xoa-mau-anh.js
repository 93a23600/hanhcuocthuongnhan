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

  // 2. Cập nhật từ điển tên & danh sách đen vĩnh viễn
  if (!Array.isArray(appState.deletedKnownItems)) appState.deletedKnownItems = [];
  if (lowerOld !== lowerNew && !appState.deletedKnownItems.some(n => n.trim().toLowerCase() === lowerOld)) {
    appState.deletedKnownItems.push(cleanOld);
  }
  appState.deletedKnownItems = appState.deletedKnownItems.filter(n => n.trim().toLowerCase() !== lowerNew);

  if (typeof KNOWN_ITEMS !== "undefined" && Array.isArray(KNOWN_ITEMS)) {
    KNOWN_ITEMS = KNOWN_ITEMS.filter(n => n.trim().toLowerCase() !== lowerOld);
    if (!KNOWN_ITEMS.some(n => n.trim().toLowerCase() === lowerNew)) KNOWN_ITEMS.push(cleanNew);
  }
  appState.customKnownItems = (appState.customKnownItems || []).filter(n => n.trim().toLowerCase() !== lowerOld);
  if (!appState.customKnownItems.some(n => n.trim().toLowerCase() === lowerNew)) {
    appState.customKnownItems.push(cleanNew);
  }

  // 3. Đồng bộ quy tắc số, trang bị, bỏ qua & snapshot
  (appState.trainedNumberErrors || []).forEach(r => {
    if ((r.itemName || "").trim().toLowerCase() === lowerOld) {
      r.itemName = cleanNew;
    }
  });

  const wasEquip = (appState.equipmentItems || []).some(n => n.trim().toLowerCase() === lowerOld);
  appState.equipmentItems = (appState.equipmentItems || []).filter(n => n.trim().toLowerCase() !== lowerOld);
  if (wasEquip && !appState.equipmentItems.some(n => n.trim().toLowerCase() === lowerNew)) {
    appState.equipmentItems.push(cleanNew);
  }

  const wasIgnored = (appState.ignoredItems || []).some(n => n.trim().toLowerCase() === lowerOld);
  appState.ignoredItems = (appState.ignoredItems || []).filter(n => n.trim().toLowerCase() !== lowerOld);
  if (wasIgnored && !appState.ignoredItems.some(n => n.trim().toLowerCase() === lowerNew)) {
    appState.ignoredItems.push(cleanNew);
  }

  if (appState.snapshot) {
    let snapQty = 0;
    Object.keys(appState.snapshot).forEach(k => {
      if (k.trim().toLowerCase() === lowerOld) {
        snapQty += (parseInt(appState.snapshot[k], 10) || 0);
        delete appState.snapshot[k];
      }
    });
    if (snapQty > 0) {
      appState.snapshot[cleanNew] = (appState.snapshot[cleanNew] || 0) + snapQty;
    }
  }

  // 4. Đồng bộ tên các ô trong tất cả rương (giữ nguyên ảnh cắt cropImg)
  (appState.chests || []).forEach(chest => {
    (chest.slots || []).forEach(slot => {
      if (slot && slot.name && slot.name.trim().toLowerCase() === lowerOld) {
        slot.name = cleanNew;
      }
    });
  });

  // 5. Giữ đúng tên mới đang chọn và tự cuộn tới đúng dòng đó
  window.selectedSampleItemName = cleanNew;
  window.shouldScrollActiveSampleIntoView = true;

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

  // Ghi vị trí cuộn hiện tại và chọn sẵn item kế tiếp để không bị đá lên đầu danh sách
  const listEl = document.getElementById("sampleLibraryNamesScrollBox");
  if (listEl) window.sampleNamesListScrollTop = listEl.scrollTop;

  let nextSelectedName = "";
  if (typeof getSampleLibraryGroups === "function") {
    const q = (window.sampleLibrarySearchQuery || "").trim().toLowerCase();
    const visibleGroups = getSampleLibraryGroups().filter(g => g.name.toLowerCase().includes(q));
    const curIdx = visibleGroups.findIndex(g => g.name.toLowerCase() === lowerTarget);
    if (curIdx >= 0) {
      const nextGroup = visibleGroups[curIdx + 1] || visibleGroups[curIdx - 1];
      if (nextGroup) nextSelectedName = nextGroup.name;
    }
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

  appState.trainedNumberErrors = (appState.trainedNumberErrors || []).filter(
    r => (r.itemName || "").trim().toLowerCase() !== lowerTarget
  );
  appState.equipmentItems = (appState.equipmentItems || []).filter(n => n.trim().toLowerCase() !== lowerTarget);
  appState.ignoredItems = (appState.ignoredItems || []).filter(n => n.trim().toLowerCase() !== lowerTarget);

  if (appState.snapshot) {
    Object.keys(appState.snapshot).forEach(k => {
      if (k.trim().toLowerCase() === lowerTarget) delete appState.snapshot[k];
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

  window.selectedSampleItemName = nextSelectedName;
  saveBrainState();
  saveChestsState();
  if (typeof renderSampleLibraryManager === "function") renderSampleLibraryManager();
  showToast(`Đã xóa mẫu [${cleanName}] và toàn bộ ảnh mẫu!`, "info");
};
