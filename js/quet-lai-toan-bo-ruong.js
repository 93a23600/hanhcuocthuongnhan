/* MODULE ĐỘC LẬP: QUÉT LẠI TOÀN BỘ RƯƠNG DỰA TRÊN ẢNH ĐÃ LƯU & KHO MẪU HIỆN TẠI (js/quet-lai-toan-bo-ruong.js) */

(function () {
  let isRescanningAllChests = false;

  // Tính hash cấu trúc + màu RGB trung bình từ dataURL để so khớp chuẩn cả hình dáng lẫn màu sắc
  function analyzeCropSignature(dataUrl) {
    return new Promise((resolve) => {
      if (!dataUrl) return resolve(null);
      const img = new Image();
      img.onload = () => {
        try {
          // 1. DHash 9x8 (64 bit cấu trúc)
          const cGray = document.createElement("canvas");
          cGray.width = 9;
          cGray.height = 8;
          const ctxG = cGray.getContext("2d");
          ctxG.drawImage(img, 0, 0, 9, 8);
          const gData = ctxG.getImageData(0, 0, 9, 8).data;

          let hash = "";
          for (let y = 0; y < 8; y++) {
            for (let x = 0; x < 8; x++) {
              const i1 = (y * 9 + x) * 4;
              const i2 = (y * 9 + x + 1) * 4;
              const l1 = gData[i1] * 0.299 + gData[i1 + 1] * 0.587 + gData[i1 + 2] * 0.114;
              const l2 = gData[i2] * 0.299 + gData[i2 + 1] * 0.587 + gData[i2 + 2] * 0.114;
              hash += l1 > l2 ? "1" : "0";
            }
          }

          // 2. Lấy mẫu màu 4x4 vùng trung tâm (bỏ viền & góc số lượng x999 ở góc dưới phải)
          const cColor = document.createElement("canvas");
          cColor.width = 6;
          cColor.height = 6;
          const ctxC = cColor.getContext("2d");
          ctxC.drawImage(img, 0, 0, 6, 6);
          const cData = ctxC.getImageData(0, 0, 6, 6).data;

          const rgbBlocks = [];
          for (let y = 1; y <= 4; y++) {
            for (let x = 1; x <= 4; x++) {
              // Bỏ qua vùng góc dưới phải nơi hay dính chữ số số lượng
              if (y >= 4 && x >= 3) continue;
              const idx = (y * 6 + x) * 4;
              rgbBlocks.push([cData[idx], cData[idx + 1], cData[idx + 2]]);
            }
          }

          resolve({ hash, rgbBlocks });
        } catch (e) {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    });
  }

  function calcHamming(h1, h2) {
    if (!h1 || !h2 || h1.length !== h2.length) return 64;
    let dist = 0;
    for (let i = 0; i < h1.length; i++) {
      if (h1[i] !== h2[i]) dist++;
    }
    return dist;
  }

  function calcColorDistance(blocksA, blocksB) {
    if (!blocksA || !blocksB || blocksA.length !== blocksB.length || blocksA.length === 0) return 999;
    let total = 0;
    for (let i = 0; i < blocksA.length; i++) {
      const dr = blocksA[i][0] - blocksB[i][0];
      const dg = blocksA[i][1] - blocksB[i][1];
      const db = blocksA[i][2] - blocksB[i][2];
      total += Math.sqrt(dr * dr + dg * dg + db * db);
    }
    return total / blocksA.length;
  }

  // Nạp toàn bộ chữ ký mẫu từ Kho Mẫu hiện tại
  async function buildLearnedSampleSignatures() {
    const library = [];
    const learnedIcons = (typeof appState !== "undefined" && appState.learnedIcons) ? appState.learnedIcons : {};

    for (const [rawName, val] of Object.entries(learnedIcons)) {
      const cleanName = (rawName || "").trim();
      if (!cleanName) continue;
      const list = Array.isArray(val) ? val : (val ? [val] : []);

      for (const sample of list) {
        const imgSrc = typeof sample === "string" ? sample : (sample?.img || "");
        if (!imgSrc) continue;
        const sig = await analyzeCropSignature(imgSrc);
        if (sig) {
          library.push({
            name: cleanName,
            hash: sig.hash,
            rgbBlocks: sig.rgbBlocks
          });
        }
      }
    }
    return library;
  }

  // Hàm chính: Quét lại toàn bộ rương của tất cả tài khoản dựa trên ảnh đã lưu
  window.rescanAllChestsFromSavedImages = async function () {
    if (isRescanningAllChests) return;
    if (typeof appState === "undefined" || !Array.isArray(appState.chests) || appState.chests.length === 0) {
      if (typeof showToast === "function") showToast("Chưa có dữ liệu rương nào để quét lại!", "info");
      return;
    }

    const totalChests = appState.chests.length;
    if (!confirm(`Quét lại toàn bộ ${totalChests} rương dựa trên ảnh từng ô đã lưu và Kho Mẫu hiện tại?\n\n• Các ô khớp Kho Mẫu sẽ tự động cập nhật đúng tên.\n• Các ô không còn khớp mẫu nào (do đã xóa mẫu) sẽ trả về [Chưa tên].`)) {
      return;
    }

    isRescanningAllChests = true;
    const btn = document.getElementById("btnRescanAllChestsGlobal");
    const origHtml = btn ? btn.innerHTML : "";
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>Đang quét lại...</span>`;
      if (window.lucide) lucide.createIcons();
    }

    try {
      const sampleSignatures = await buildLearnedSampleSignatures();
      if (sampleSignatures.length === 0) {
        if (typeof showToast === "function") showToast("Kho Mẫu đang trống, chưa có mẫu ảnh nào để đối chiếu!", "error");
        return;
      }

      let updatedCount = 0;
      let clearedCount = 0;
      let scannedSlots = 0;

      for (const chest of appState.chests) {
        if (!Array.isArray(chest.slots)) continue;

        for (let i = 0; i < chest.slots.length; i++) {
          const slot = chest.slots[i];
          if (!slot || !slot.cropImg) continue;

          scannedSlots++;
          const slotSig = await analyzeCropSignature(slot.cropImg);
          if (!slotSig) continue;

          let bestMatch = null;
          let bestScore = Infinity;

          for (const sample of sampleSignatures) {
            const hDist = calcHamming(slotSig.hash, sample.hash);
            if (hDist > 8) continue; // Khác cấu trúc quá nhiều thì bỏ qua ngay

            const cDist = calcColorDistance(slotSig.rgbBlocks, sample.rgbBlocks);
            if (cDist > 34) continue; // Khác màu sắc (ví dụ hồng vs trắng) thì loại bỏ

            // Điểm tổng hợp càng nhỏ càng giống
            const combinedScore = hDist * 4 + cDist;
            if (combinedScore < bestScore) {
              bestScore = combinedScore;
              bestMatch = sample;
            }
          }

          const oldName = (slot.name || "").trim();
          const newName = bestMatch ? bestMatch.name : null;

          if (newName) {
            if (oldName.toLowerCase() !== newName.toLowerCase()) {
              updatedCount++;
            }
            chest.slots[i] = {
              ...slot,
              name: newName
            };
          } else if (oldName) {
            // Không còn khớp mẫu nào trong Kho Mẫu -> gỡ nhãn cũ để tránh dính rác
            clearedCount++;
            chest.slots[i] = {
              ...slot,
              name: null
            };
          }
        }
      }

      if (typeof saveChestsState === "function") await saveChestsState();
      if (typeof renderAll === "function") renderAll();

      if (typeof showToast === "function") {
        showToast(
          `Quét xong ${totalChests} rương (${scannedSlots} ô): cập nhật ${updatedCount} ô, gỡ nhãn ${clearedCount} ô không khớp mẫu!`,
          "success"
        );
      }
    } catch (err) {
      console.error("Lỗi quét lại toàn bộ rương:", err);
      if (typeof showToast === "function") showToast("Lỗi khi quét lại rương: " + err.message, "error");
    } finally {
      isRescanningAllChests = false;
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = origHtml || `<i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i><span>Quét Lại Toàn Bộ Rương</span>`;
        if (window.lucide) lucide.createIcons();
      }
    }
  };

  // Tự động chèn nút "Quét Lại Toàn Bộ Rương" vào thanh điều khiển rương
  window.mountRescanAllChestsButton = function () {
    if (document.getElementById("btnRescanAllChestsGlobal")) return;

    const chestBtnsWrap = document.getElementById("viewingChestBtns");
    const targetParent = chestBtnsWrap?.parentElement || document.getElementById("currentChestLabel")?.parentElement;
    if (!targetParent) return;

    const btn = document.createElement("button");
    btn.id = "btnRescanAllChestsGlobal";
    btn.type = "button";
    btn.title = "Dùng ảnh đã lưu của tất cả rương đối chiếu lại với Kho Mẫu hiện tại";
    btn.className = "px-2.5 py-1 rounded-lg border border-sky-500/60 bg-sky-950/60 hover:bg-sky-900/80 text-sky-300 text-xs font-bold flex items-center gap-1.5 transition shadow-sm";
    btn.innerHTML = `<i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i><span>Quét Lại Toàn Bộ Rương</span>`;
    btn.onclick = () => window.rescanAllChestsFromSavedImages();

    targetParent.appendChild(btn);
    if (window.lucide) lucide.createIcons();
  };

  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => {
      if (typeof window.mountRescanAllChestsButton === "function") {
        window.mountRescanAllChestsButton();
      }
    }, 200);
  });
})();
