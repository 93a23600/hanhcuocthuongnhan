/* MODULE: LẤY RA VẬT PHẨM KHỎI Ô & ĐÈ ẢNH MẪU TRỐNG (js/lay-ra-vat-pham-tu-o.js) */

function getEmptySlotSampleImage() {
  if (!appState.learnedIcons) return null;
  const emptyKey = Object.keys(appState.learnedIcons).find(
    k => k.trim().toLowerCase() === "trống" || k.trim().toLowerCase() === "trong"
  );
  if (!emptyKey) return null;
  const samples = appState.learnedIcons[emptyKey];
  if (Array.isArray(samples) && samples.length > 0) {
    return samples[samples.length - 1]?.img || samples[0]?.img || null;
  }
  if (samples && typeof samples === "object") {
    return samples.img || null;
  }
  return null;
}

function bindWithdrawSlotItemEvent() {
  const btnEmptySide = document.getElementById("btnSidePanelEmptySlot");
  if (!btnEmptySide) return;

  btnEmptySide.textContent = "Lấy Ra";
  btnEmptySide.onclick = () => {
    const chest = appState.chests.find(c => c.account === appState.viewingAcc && c.title === appState.viewingChest);
    if (!chest) return;
    const idx = appState.selectedSlotIndex;
    const slot = chest.slots ? chest.slots[idx] : null;
    if (!slot) return;

    const qtyInput = document.getElementById("sidePanelItemQty");
    const inputQty = qtyInput ? (parseInt(qtyInput.value) || 0) : 0;
    const slotQty = parseInt(slot.qty) || 0;
    const origQty = slot.aiOriginalQty !== undefined ? (parseInt(slot.aiOriginalQty) || 0) : 0;
    const takenQty = slotQty > 0 ? slotQty : (inputQty > 0 ? inputQty : origQty);
    const itemName = (slot.name || "").trim();

    if (!itemName && takenQty <= 0 && !slot.cropImg) {
      return showToast(`Ô ${idx + 1} đang trống!`, "info");
    }

    if (typeof recordWithdrawnItem === "function") {
      recordWithdrawnItem({
        account: appState.viewingAcc,
        chest: appState.viewingChest,
        slotIndex: idx,
        name: itemName || `Ô ${idx + 1}`,
        qty: takenQty
      });
    }

    const emptySampleImg = getEmptySlotSampleImage();
    chest.slots[idx] = {
      name: null,
      qty: 0,
      aiOriginalQty: 0,
      cropImg: emptySampleImg
    };

    if (typeof saveChestsState === "function") saveChestsState();
    if (typeof saveBrainState === "function") saveBrainState();
    if (typeof renderAll === "function") {
      renderAll();
    } else if (typeof renderGameGridChest === "function") {
      renderGameGridChest();
    }

    const displayLabel = itemName || `Ô ${idx + 1}`;
    const imgNote = emptySampleImg ? "đã đè ảnh mẫu trống" : "ô trống (chưa có mẫu trống)";
    showToast(`Đã lấy ra [${displayLabel}] -${takenQty.toLocaleString("vi-VN")} (${imgNote} & ghi báo cáo)`, "info");
  };
}
