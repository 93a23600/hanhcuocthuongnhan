/* MODULE: GHI NHẬN SỐ LƯỢNG VẬT PHẨM ĐÃ LẤY RA VÀO BÁO CÁO (js/ghi-nhan-lay-ra-vat-pham.js) */

function recordWithdrawnItem(entry) {
  if (!entry) return;
  const itemKey = (entry.name || `Ô ${entry.slotIndex + 1} (Chưa tên)`).trim();
  const qty = Math.max(0, parseInt(entry.qty) || 0);

  if (!appState.withdrawnItems || typeof appState.withdrawnItems !== "object") {
    appState.withdrawnItems = {};
  }
  if (!Array.isArray(appState.withdrawnLogs)) {
    appState.withdrawnLogs = [];
  }

  appState.withdrawnItems[itemKey] = (parseInt(appState.withdrawnItems[itemKey]) || 0) + qty;
  appState.withdrawnLogs.unshift({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    account: entry.account || "",
    chest: entry.chest || "",
    slotIndex: entry.slotIndex,
    name: itemKey,
    qty: qty,
    withdrawnAt: Date.now()
  });
}
