/* MODULE: CẬP NHẬT HIỂN THỊ KHUNG Ô ĐANG CHỌN (js/cap-nhat-bang-o-dang-chon.js) */

window.updateSidePanelInfo = function(slotIdx, slotData) {
  const badge = document.getElementById("sidePanelSlotIndexBadge");
  const cropImgEl = document.getElementById("sidePanelCropImg");
  const emptyIconEl = document.getElementById("sidePanelEmptyIcon");
  const nameInp = document.getElementById("sidePanelItemName");
  const qtyInp = document.getElementById("sidePanelItemQty");
  const aiNotice = document.getElementById("sidePanelAiDetectedNotice");
  const btnEmptySide = document.getElementById("btnSidePanelEmptySlot");

  if (badge) badge.textContent = `Ô ${slotIdx + 1}`;
  if (btnEmptySide) {
    btnEmptySide.textContent = "Lấy Ra";
    btnEmptySide.title = "Lấy item ra khỏi ô, đè ảnh mẫu trống và ghi/trừ vào báo cáo";
  }

  if (!slotData || (!slotData.name && !slotData.cropImg)) {
    if (cropImgEl) {
      cropImgEl.src = "";
      cropImgEl.classList.add("hidden");
    }
    if (emptyIconEl) emptyIconEl.classList.remove("hidden");
    if (nameInp) nameInp.value = "";
    if (qtyInp) qtyInp.value = 0;
    if (aiNotice) aiNotice.textContent = "";
    return;
  }

  const exactImg = slotData.cropImg || "";

  if (cropImgEl && emptyIconEl) {
    if (exactImg) {
      cropImgEl.src = exactImg;
      cropImgEl.classList.remove("hidden");
      emptyIconEl.classList.add("hidden");
    } else {
      cropImgEl.src = "";
      cropImgEl.classList.add("hidden");
      emptyIconEl.classList.remove("hidden");
    }
  }

  if (nameInp) nameInp.value = slotData.name || "";

  const currentQty = parseInt(slotData.qty) || 0;
  const origAiQty = slotData.aiOriginalQty !== undefined ? (parseInt(slotData.aiOriginalQty) || 0) : 0;
  const displayQty = currentQty > 0 ? currentQty : origAiQty;

  if (qtyInp) qtyInp.value = displayQty;
  if (aiNotice) {
    if (slotData.aiOriginalQty !== undefined && origAiQty !== displayQty) {
      aiNotice.textContent = `(AI gốc: ${origAiQty})`;
    } else if (origAiQty > 0) {
      aiNotice.textContent = `(AI gốc: ${origAiQty})`;
    } else {
      aiNotice.textContent = "";
    }
  }
};
