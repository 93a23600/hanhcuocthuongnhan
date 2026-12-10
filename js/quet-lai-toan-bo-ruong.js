/* MODULE ĐỘC LẬP: QUÉT LẠI TOÀN BỘ RƯƠNG DỰA TRÊN ẢNH ĐÃ LƯU & KHO MẪU HIỆN TẠI (js/quet-lai-toan-bo-ruong.js) */

(function () {
  let isRescanningAllChests = false;

  // Trích xuất chữ ký hình dáng + màu sắc THỰC CỦA VẬT PHẨM (loại bỏ nền xám/đen xung quanh & góc số x999)
  function analyzeCropSignature(dataUrl) {
    return new Promise((resolve) => {
      if (!dataUrl) return resolve(null);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const w = img.naturalWidth || img.width;
          const h = img.naturalHeight || img.height;

          // Cắt vùng lõi trung tâm: bỏ 16% viền trái/phải, 14% trên, bỏ 24% đáy (nơi chứa số x999/x400)
          const srcX = w * 0.16;
          const srcY = h * 0.14;
          const srcW = w * 0.68;
          const srcH = h * 0.62;

          // 1. DHash 9x8 (64 bit cấu trúc hình dáng)
          const cGray = document.createElement("canvas");
          cGray.width = 9;
          cGray.height = 8;
          const ctxG = cGray.getContext("2d");
          ctxG.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, 9, 8);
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

          // 2. Lấy lưới màu 12x12 vùng lõi và TÁCH RIÊNG pixel của vật phẩm (bỏ nền tối xung quanh)
          const size = 12;
          const cColor = document.createElement("canvas");
          cColor.width = size;
          cColor.height = size;
          const ctxC = cColor.getContext("2d");
          ctxC.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, size, size);
          const cData = ctxC.getImageData(0, 0, size, size).data;

          let fgCount = 0;
          let sumR = 0, sumG = 0, sumB = 0;
          let sumRG = 0, sumRB = 0, sumGB = 0; // Hiệu số kênh màu bắt cực nhạy ánh hồng/đỏ/xanh/vàng

          for (let i = 0; i < size * size; i++) {
            const r = cData[i * 4];
            const g = cData[i * 4 + 1];
            const b = cData[i * 4 + 2];
            const brightness = (r + g + b) / 3;
            const chroma = Math.max(r, g, b) - Math.min(r, g, b);

            // Bỏ qua pixel nền ô rương tối xám
            if (brightness < 65 && chroma < 25) continue;

            fgCount++;
            sumR += r;
            sumG += g;
            sumB += b;
            sumRG += (r - g);
            sumRB += (r - b);
            sumGB += (g - b);
          }

          const count = Math.max(1, fgCount);
          resolve({
            hash,
            avgR: sumR / count,
            avgG: sumG / count,
            avgB: sumB / count,
            tintRG: sumRG / count, // Trắng ~ 0, Hồng > +35
            tintRB: sumRB / count, // Trắng ~ 0, Hồng > +25
            tintGB: sumGB / count
          });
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

  // So sánh độ lệch màu thực của vật phẩm (tách biệt hoàn toàn trắng vs hồng/xanh/vàng)
  function calcItemColorDiff(sigA, sigB) {
    const dR = sigA.avgR - sigB.avgR;
    const dG = sigA.avgG - sigB.avgG;
    const dB = sigA.avgB - sigB.avgB;
    const rgbDist = Math.sqrt(dR * dR + dG * dG + dB * dB);

    const dRG = Math.abs(sigA.tintRG - sigB.tintRG);
    const dRB = Math.abs(sigA.tintRB - sigB.tintRB);
    const dGB = Math.abs(sigA.tintGB - sigB.tintGB);
    const tintDist = (dRG + dRB + dGB) / 2;

    return { rgbDist, tintDist };
  }

  // Xuất hàm dùng chung cho file lưu/đồng bộ ô (js/luu-va-train-icon-o.js)
  window.isSameItemVisual = async function (imgUrlA, imgUrlB) {
    const sigA = await analyzeCropSignature(imgUrlA);
    const sigB = await analyzeCropSignature(imgUrlB);
    if (!sigA || !sigB) return false;

    const hDist = calcHamming(sigA.hash, sigB.hash);
    if (hDist > 7) return false;

    const { rgbDist, tintDist } = calcItemColorDiff(sigA, sigB);
    if (tintDist > 16) return false; // Khác ánh màu (trắng vs hồng) -> loại ngay
    if (rgbDist > 36) return false;  // Khác màu/độ sáng -> loại ngay

    return true;
  };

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
          library.push({ name: cleanName, sig });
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
    if (!confirm(`Quét lại toàn bộ ${totalChests} rương theo ảnh gốc & màu sắc thực của từng vật phẩm trong Kho Mẫu?\n\n• Các ô khớp Kho Mẫu sẽ tự động cập nhật đúng tên.\n• Các ô không còn khớp mẫu nào (do đã xóa mẫu) sẽ trả về [Chưa tên].`)) {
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

        const ignoreAdkForThisAcc = (appState.noAdkAccounts || []).some(
          acc => acc.trim().toLowerCase() === (chest.account || "").trim().toLowerCase()
        );

        for (let i = 0; i < chest.slots.length; i++) {
          const slot = chest.slots[i];
          if (!slot || !slot.cropImg) continue;

          scannedSlots++;
          const slotSig = await analyzeCropSignature(slot.cropImg);
          if (!slotSig) continue;

          let bestMatch = null;
          let bestScore = Infinity;

          for (const item of sampleSignatures) {
            const hDist = calcHamming(slotSig.hash, item.sig.hash);
            if (hDist > 7) continue;

            const { rgbDist, tintDist } = calcItemColorDiff(slotSig, item.sig);
            // Khóa gắt sắc độ màu: Bạch Ngưu Lân (trắng) & Hồng Ngưu Lân (hồng) sẽ tách biệt hoàn toàn
            if (tintDist > 16 || rgbDist > 36) continue;

            const score = hDist * 3 + tintDist * 2 + rgbDist;
            if (score < bestScore) {
              bestScore = score;
              bestMatch = item;
            }
          }

          const oldName = (slot.name || "").trim();
          let newName = bestMatch ? bestMatch.name : null;

          // Giữ đúng quy tắc 2 chiều Âm Dương Kính / Thiết Bát Quái theo tài khoản
          if (newName) {
            const lowerNew = newName.trim().toLowerCase();
            if (lowerNew === "âm dương kính" || lowerNew === "thiết bát quái") {
              newName = ignoreAdkForThisAcc ? "Thiết Bát Quái" : "Âm Dương Kính";
            }
          }

          if (newName) {
            if (oldName.toLowerCase() !== newName.toLowerCase()) {
              updatedCount++;
            }
            chest.slots[i] = { ...slot, name: newName };
          } else if (oldName) {
            clearedCount++;
            chest.slots[i] = { ...slot, name: null };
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
    btn.title = "Dùng ảnh đã lưu của tất cả rương đối chiếu lại với Kho Mẫu hiện tại (phân biệt màu sắc từng vật phẩm)";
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
