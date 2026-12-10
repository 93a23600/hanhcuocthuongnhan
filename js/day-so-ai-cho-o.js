/* MODULE: DẠY AI ĐỌC SỐ CHÍNH XÁC CHO Ô ĐANG CHỌN (js/day-so-ai-cho-o.js) */

function bindTrainAiNumberEvent() {
  const btnTrain = document.getElementById("btnTrainAiWrongNumber");
  if (!btnTrain) return;

  btnTrain.onclick = async () => {
    const chest = appState.chests.find(c => c.account === appState.viewingAcc && c.title === appState.viewingChest);
    if (!chest) return;
    const idx = appState.selectedSlotIndex;
    const slot = chest.slots ? chest.slots[idx] : null;
    if (!slot) return;

    const qtyInput = document.getElementById("sidePanelItemQty");
    const currentInputVal = qtyInput ? (parseInt(qtyInput.value) || 0) : 0;
    const wrongQty = (parseInt(slot.qty) || 0) > 0
      ? (parseInt(slot.qty) || 0)
      : (slot.aiOriginalQty !== undefined ? (parseInt(slot.aiOriginalQty) || 0) : currentInputVal);

    const itemName = (slot.name || "").trim();
    const correctInput = prompt(
      `AI đang đọc ô này là [${wrongQty}]${itemName ? ` (${itemName})` : ""}. Nhập số CHÍNH XÁC trong game để AI học & sửa ngay toàn bộ ô bị sai tương tự:`,
      wrongQty
    );

    if (correctInput !== null && correctInput.trim() !== "") {
      const correctVal = parseInt(correctInput.trim()) || 0;
      if (slot.aiOriginalQty === undefined) slot.aiOriginalQty = wrongQty;
      slot.qty = correctVal;

      if (!appState.trainedNumberErrors) appState.trainedNumberErrors = [];
      const existingIdx = appState.trainedNumberErrors.findIndex(
        r => Number(r.wrongQty) === wrongQty && (r.itemName || "").trim().toLowerCase() === itemName.toLowerCase()
      );
      const newRule = {
        wrongQty: wrongQty,
        correctQty: correctVal,
        itemName: itemName || "Không rõ",
        updatedAt: Date.now()
      };
      if (existingIdx >= 0) {
        appState.trainedNumberErrors[existingIdx] = newRule;
      } else {
        appState.trainedNumberErrors.push(newRule);
      }

      let fixedSlotsCount = 1;
      const targetCropHash = slot.cropImg && typeof computeImageHash === "function"
        ? await computeImageHash(slot.cropImg)
        : null;

      for (const c of (appState.chests || [])) {
        if (!Array.isArray(c.slots)) continue;
        for (let sIdx = 0; sIdx < c.slots.length; sIdx++) {
          if (c === chest && sIdx === idx) continue;
          const other = c.slots[sIdx];
          if (!other || (!other.name && !other.cropImg)) continue;

          const otherQty = parseInt(other.qty) || 0;
          const otherOrigQty = other.aiOriginalQty !== undefined ? parseInt(other.aiOriginalQty) : otherQty;
          const isSameWrongNum = (otherQty === wrongQty || otherOrigQty === wrongQty);
          if (!isSameWrongNum) continue;

          const isSameItemName = itemName && other.name && other.name.trim().toLowerCase() === itemName.toLowerCase();
          let isSimilarCrop = false;
          if (targetCropHash && other.cropImg && typeof computeImageHash === "function" && typeof getHammingDistance === "function") {
            const otherHash = await computeImageHash(other.cropImg);
            if (getHammingDistance(targetCropHash, otherHash) <= 5) {
              isSimilarCrop = true;
            }
          }

          if (isSameItemName || isSimilarCrop) {
            if (other.aiOriginalQty === undefined) other.aiOriginalQty = otherQty;
            other.qty = correctVal;
            fixedSlotsCount++;
          }
        }
      }

      saveBrainState();
      saveChestsState();
      showToast(
        `AI đã học [${wrongQty} → ${correctVal}] và tự động sửa ngay ${fixedSlotsCount} ô trong kho!`,
        "success"
      );
    }
  };
}
