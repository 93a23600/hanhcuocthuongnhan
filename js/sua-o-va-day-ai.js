/* MODULE: LƯU Ô ĐANG CHỌN & TRAIN MẪU ICON CHO AI (js/luu-va-train-icon-o.js) */

function bindSaveAndTrainIconEvent() {
  const btnSaveSide = document.getElementById("btnSaveSidePanel");
  if (!btnSaveSide) return;

  btnSaveSide.onclick = async () => {
    const chest = appState.chests.find(c => c.account === appState.viewingAcc && c.title === appState.viewingChest);
    if (!chest) return alert("Chưa có dữ liệu rương để lưu!");

    const idx = appState.selectedSlotIndex;
    const nameInp = document.getElementById("sidePanelItemName");
    const qtyInput = document.getElementById("sidePanelItemQty");

    const newName = nameInp ? (nameInp.value.trim() || null) : null;
    const newQty = qtyInput ? (parseInt(qtyInput.value) || 0) : 0;

    if (!chest.slots) chest.slots = Array(35).fill(null);
    const targetSlot = chest.slots[idx] || {};

    chest.slots[idx] = {
      ...targetSlot,
      name: newName,
      qty: newQty,
      cropImg: targetSlot.cropImg || null,
      aiOriginalQty: targetSlot.aiOriginalQty !== undefined ? targetSlot.aiOriginalQty : newQty
    };

    if (newName && targetSlot.cropImg) {
      const hash = await computeImageHash(targetSlot.cropImg);

      if (!appState.learnedIcons) appState.learnedIcons = {};
      if (!Array.isArray(appState.learnedIcons[newName])) {
        const oldVal = appState.learnedIcons[newName];
        appState.learnedIcons[newName] = oldVal ? [oldVal] : [];
      }

      // Loại bỏ mẫu quá giống (<= 2) để cập nhật bản mới nhất, VÀ loại bỏ mẫu bị dính nhầm khác màu (trắng vs hồng)
      const cleanedSamples = [];
      for (const sample of appState.learnedIcons[newName]) {
        if (!sample) continue;
        if (sample.hash && getHammingDistance(hash, sample.hash) <= 2) continue;

        const sImg = typeof sample === "string" ? sample : (sample.img || "");
        if (sImg && typeof window.isSameItemVisual === "function") {
          const sameColorAndShape = await window.isSameItemVisual(targetSlot.cropImg, sImg);
          if (!sameColorAndShape) continue; // Tự động loại bỏ ảnh khác màu bị dính nhầm trước đó
        }
        cleanedSamples.push(sample);
      }

      cleanedSamples.push({
        img: targetSlot.cropImg,
        hash: hash,
        addedAt: Date.now()
      });
      appState.learnedIcons[newName] = cleanedSamples;

      if (!appState.customKnownItems) appState.customKnownItems = [];
      if (!appState.customKnownItems.includes(newName)) appState.customKnownItems.push(newName);
      if (typeof KNOWN_ITEMS !== "undefined" && !KNOWN_ITEMS.includes(newName)) KNOWN_ITEMS.push(newName);

      // Đồng bộ các ô cùng vật phẩm trong rương (phân biệt rõ màu sắc + hình dáng)
      const allSamplesForName = appState.learnedIcons[newName];
      let count = 1;
      for (let i = 0; i < 35; i++) {
        if (i === idx) continue;
        const other = chest.slots[i];
        if (other && other.cropImg) {
          let matched = false;
          if (typeof window.isSameItemVisual === "function") {
            for (const sample of allSamplesForName) {
              const sImg = typeof sample === "string" ? sample : (sample?.img || "");
              if (sImg && await window.isSameItemVisual(other.cropImg, sImg)) {
                matched = true;
                break;
              }
            }
          } else {
            const otherHash = await computeImageHash(other.cropImg);
            matched = allSamplesForName.some(
              sample => sample && sample.hash && getHammingDistance(otherHash, sample.hash) <= 7
            );
          }

          if (matched) {
            other.name = newName;
            if ((!other.qty || other.qty === 0) && other.aiOriginalQty > 0) {
              other.qty = other.aiOriginalQty;
            }
            count++;
          }
        }
      }

      if (typeof saveBrainState === "function") saveBrainState();
      if (typeof saveChestsState === "function") saveChestsState();
      if (typeof renderAll === "function") {
        renderAll();
      } else if (typeof renderGameGridChest === "function") {
        renderGameGridChest();
      }

      const totalSamples = appState.learnedIcons[newName].length;
      showToast(`Đã train [${newName}] (${totalSamples} mẫu) & đồng bộ ${count} ô!`, "success");
    } else {
      if (typeof saveChestsState === "function") saveChestsState();
      if (typeof renderAll === "function") {
        renderAll();
      } else if (typeof renderGameGridChest === "function") {
        renderGameGridChest();
      }
      showToast(`Đã cập nhật ô ${idx + 1}!`, "success");
    }
  };
}
