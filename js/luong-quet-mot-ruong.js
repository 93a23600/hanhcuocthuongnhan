/* MODULE: LUỒNG XỬ LÝ QUÉT ĐỘC LẬP TỪNG RƯƠNG (js/luong-quet-mot-ruong.js) */

async function runSingleChestWorker(task) {
  const updateTaskProgress = (pct, fullMsg, shortMsg) => {
    task.percent = Math.min(100, Math.max(0, Math.round(pct)));
    if (fullMsg) task.statusText = fullMsg;
    if (shortMsg) task.shortStatus = shortMsg;
    if (typeof window.refreshMultiThreadProgressUI === "function") {
      window.refreshMultiThreadProgressUI();
    }
  };

  updateTaskProgress(4, "Đang gửi ảnh lên Gemini AI đọc số lượng...", "Đọc số lượng...");

  const startTime = Date.now();
  const smoothTimer = setInterval(() => {
    const elapsedSec = (Date.now() - startTime) / 1000;
    const smoothPct = Math.min(78, Math.round(4 + 74 * (1 - Math.exp(-elapsedSec / 3.8))));

    if (smoothPct > task.percent && task.percent < 78) {
      let msg = "AI đang quét lưới 5×7...";
      let shortMsg = "Quét lưới...";
      if (smoothPct >= 45) {
        msg = "AI đang đọc số lượng từng ô...";
        shortMsg = "Đọc số lượng...";
      } else if (smoothPct >= 18) {
        msg = "AI đang kiểm tra 35 ô rương...";
        shortMsg = "Quét 35 ô...";
      }
      updateTaskProgress(smoothPct, msg, shortMsg);
    }
  }, 180);

  try {
    let aiSlots = [];
    if (appState.apiKey) {
      aiSlots = await analyzeChestWithGemini(task.image.base64);
    } else {
      await new Promise(r => setTimeout(r, 600));
      aiSlots = Array.from({ length: 35 }, (_, i) => ({
        isEmpty: i >= 15,
        name: null,
        qty: i < 15 ? 999 : 0,
        hasStackNum: i < 15
      }));
    }

    clearInterval(smoothTimer);
    updateTaskProgress(80, "Đang so sánh trực tiếp ảnh mẫu (màu + hình)...", "So sánh ảnh mẫu...");

    const ignoreAdkForThisAcc = (appState.noAdkAccounts || []).some(
      acc => acc.trim().toLowerCase() === task.account.trim().toLowerCase()
    );

    const finalSlots = [];
    for (let i = 0; i < 35; i++) {
      if (i % 2 === 0 || i === 34) {
        const slotPct = 80 + Math.round(((i + 1) / 35) * 18);
        updateTaskProgress(slotPct, `So sánh ảnh mẫu ô ${i + 1}/35...`, `So ảnh ${i + 1}/35...`);
      }

      const crop = task.crops[i] || null;
      const isEmptySlot = Boolean(aiSlots[i]?.isEmpty);
      let assignedQty = isEmptySlot ? 0 : (aiSlots[i]?.qty || 0);
      const hasStackNum = isEmptySlot
        ? false
        : (aiSlots[i]?.hasStackNum !== undefined ? !!aiSlots[i].hasStackNum : (assignedQty > 1));

      // CHỈ NHẬN DIỆN TÊN BẰNG CÁCH SO SÁNH TRỰC TIẾP ẢNH MẪU ĐÃ LƯU
      let assignedName = null;

      if (!isEmptySlot && crop && appState.learnedIcons && typeof compareIconsDirectly === "function") {
        let bestMatchName = null;
        let highestSim = 0;

        for (const [learnedName, sampleList] of Object.entries(appState.learnedIcons)) {
          const samples = Array.isArray(sampleList) ? sampleList : (sampleList ? [sampleList] : []);
          for (const sample of samples) {
            if (!sample || !sample.img) continue;
            const simScore = await compareIconsDirectly(crop, sample.img);
            if (simScore > highestSim && simScore >= 82) {
              highestSim = simScore;
              bestMatchName = learnedName;
            }
          }
        }

        if (bestMatchName) {
          assignedName = bestMatchName;
        }
      }

      if (assignedName) {
        const lowerAssigned = assignedName.trim().toLowerCase();
        if (lowerAssigned === "âm dương kính" || lowerAssigned === "thiết bát quái") {
          assignedName = ignoreAdkForThisAcc ? "Thiết Bát Quái" : "Âm Dương Kính";
        }
      }

      finalSlots.push({
        name: assignedName,
        qty: assignedQty,
        hasStackNum: hasStackNum,
        cropImg: isEmptySlot ? null : crop,
        aiOriginalQty: assignedQty
      });
    }

    updateTaskProgress(99, "Đang lưu dữ liệu rương...", "Đang lưu...");

    if (!appState.accounts.includes(task.account)) {
      appState.accounts.push(task.account);
    }

    let chest = appState.chests.find(c => c.account === task.account && c.title === task.title);
    if (chest) {
      chest.slots = finalSlots;
      chest.createdAt = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    } else {
      appState.chests.push({
        id: "chest-" + Date.now() + "-" + task.id,
        account: task.account,
        title: task.title,
        createdAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        slots: finalSlots
      });
    }

    appState.viewingAcc = task.account;
    appState.viewingChest = task.title;
    appState.selectedSlotIndex = 0;

    saveChestsState();
    updateTaskProgress(100, "Hoàn tất!", "Xong 100%");
    if (typeof showToast === "function") {
      showToast(`Đã nạp xong rương [${task.account} - ${task.title}] (35 ô)!`, "success");
    }
  } catch (err) {
    clearInterval(smoothTimer);
    if (typeof showToast === "function") {
      showToast(`Lỗi nạp [${task.account} - ${task.title}]: ${err.message}`, "error");
    }
  } finally {
    setTimeout(() => {
      activeScanTasks.delete(task.id);
      if (typeof window.refreshMultiThreadProgressUI === "function") {
        window.refreshMultiThreadProgressUI();
      }
      if (typeof pumpUploadQueue === "function") {
        pumpUploadQueue();
      }
    }, 350);
  }
}
