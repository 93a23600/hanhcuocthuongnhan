/* MODULE 3: GỌI API GEMINI VISION CHỈ ĐỌC SỐ LƯỢNG & TRẠNG THÁI Ô TRỐNG (js/gemini-vision.js) */

async function analyzeChestWithGemini(base64Image) {
  let trainingPromptNotes = "";
  if (appState.trainedNumberErrors && appState.trainedNumberErrors.length > 0) {
    const errorExamples = appState.trainedNumberErrors.slice(-8).map(e =>
      `- Font số game này hay bị nhầm: nếu số nhìn giống "${e.wrongQty}" thì số đúng là "${e.correctQty}".`
    ).join("\n");
    trainingPromptNotes = `\nCÁC KINH NGHIỆM ĐỌC SỐ ĐÃ ĐƯỢC NGƯỜI DÙNG TRAIN:\n${errorExamples}\nHãy đối chiếu kỹ font số ở góc dưới bên phải từng ô.\n`;
  }

  const isVerifiedGrid = Boolean(
    (typeof pendingImage !== "undefined" && pendingImage && pendingImage.isVerifiedGrid) ||
    (window.aiVerifiedGridData && window.aiVerifiedGridData.verified)
  );

  const gridInstruction = isVerifiedGrid
    ? `Bức ảnh này ĐÃ ĐƯỢC KHÓA KHUNG CHUẨN THEO LƯỚI 5 CỘT × 7 HÀNG (35 Ô) và đã gắn nhãn số thứ tự màu vàng #1 đến #35 ở góc trên bên trái mỗi ô. Hãy đọc chính xác từng ô theo đúng thứ tự từ #1 đến #35 (index 0 đến 34 của mảng JSON).`
    : `Đọc đúng 35 ô theo thứ tự từ trái qua phải, từ trên xuống dưới của lưới rương 5 cột × 7 hàng.`;

  const prompt = `${gridInstruction}

NHIỆM VỤ DUY NHẤT CỦA BẠN:
Kiểm tra từng ô trong 35 ô xem ô đó trống hay có vật phẩm, và đọc CHÍNH XÁC con số số lượng ở góc dưới bên phải của ô đó.
- KHÔNG đoán tên vật phẩm, KHÔNG trả về trường tên.
- Nếu ô trống (chỉ có nền ô vuông rỗng): ghi "isEmpty": true, "qty": 0, "hasStackNum": false.
- Nếu ô có vật phẩm và có chữ số ở góc dưới bên phải (ví dụ x999, x400, x3): ghi "isEmpty": false, "qty": số nguyên đọc được (ví dụ 999, 400, 3), "hasStackNum": true.
- Nếu ô có vật phẩm đơn lẻ KHÔNG có chữ số ở góc dưới bên phải: ghi "isEmpty": false, "qty": 1, "hasStackNum": false.
${trainingPromptNotes}
Trả về duy nhất mảng JSON đúng 35 phần tử theo định dạng:
[
  {"isEmpty": false, "qty": 999, "hasStackNum": true},
  {"isEmpty": true, "qty": 0, "hasStackNum": false}
]`;

  const selectedModel = appState.geminiModel || "gemini-2.5-flash";

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${appState.apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: prompt },
          { inline_data: { mime_type: "image/png", data: base64Image } }
        ]
      }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json"
      }
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    const errMsg = errData?.error?.message || `HTTP ${response.status}`;
    throw new Error(`Lỗi gọi model [${selectedModel}]: ${errMsg}`);
  }

  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
  const rawSlots = JSON.parse(rawText.replace(/```json|```/gi, "").trim());

  return Array.from({ length: 35 }, (_, idx) => {
    const slot = rawSlots[idx] || {};
    const isEmpty = Boolean(slot.isEmpty);
    const qty = isEmpty ? 0 : (parseInt(slot.qty, 10) || 1);
    return {
      isEmpty: isEmpty,
      name: null,
      qty: qty,
      hasStackNum: isEmpty ? false : (slot.hasStackNum !== undefined ? Boolean(slot.hasStackNum) : qty > 1)
    };
  });
}
