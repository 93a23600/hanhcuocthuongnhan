/* MODULE CẤU HÌNH CÂU LỆNH GEMINI AI (js/cau-hinh-lenh-ai.js) */

const DEFAULT_GEMINI_CHEST_PROMPT_TEMPLATE = `{{GRID_INSTRUCTION}}

DANH SÁCH TÊN VẬT PHẨM DUY NHẤT ĐƯỢC PHÉP DÙNG: {{VALID_ITEM_NAMES}}.{{TRAINING_NOTES}}

QUY TẮC BẮT BUỘC (TUYỆT ĐỐI TUÂN THỦ):
1. CHỈ ĐỌC TÊN CÓ TRONG DANH SÁCH TRÊN: Bạn CHỈ được phép điền trường "name" bằng một tên có sẵn y hệt trong "DANH SÁCH TÊN VẬT PHẨM DUY NHẤT ĐƯỢC PHÉP DÙNG".
2. CẤM BỊA TÊN & CẤM ĐOÁN MÒ: Tuyệt đối KHÔNG tự nghĩ ra tên vật phẩm từ kiến thức bên ngoài, KHÔNG ghi "Vật phẩm lạ" hay "Trang bị lạ". Nếu ô đó trống, hoặc chứa vật phẩm/trang bị chưa có mẫu trong danh sách trên, BẮT BUỘC ghi "name": null để người dùng tự train thêm.
3. SỐ LƯỢNG & ĐỒ KHÔNG XẾP CHỒNG: Chỉ đọc con số màu trắng ở góc dưới bên phải từng ô (bỏ qua nhãn #1..#35 màu vàng ở góc trên trái nếu có). Nếu ô có hình đồ nhưng góc dưới bên phải KHÔNG có chữ số nào, ghi "qty": 1 và "hasStackNum": false. Nếu có chữ số (ví dụ 999, 120, 2...), ghi đúng số đó và "hasStackNum": true. Nếu "name" là null nhưng ô vẫn có hình đồ thì vẫn đọc đúng số lượng ở góc dưới phải (không có số thì qty: 1, hasStackNum: false); nếu ô trống hoàn toàn không có hình đồ thì ghi "qty": 0, "hasStackNum": false.

Trả về đúng mảng JSON 35 phần tử tương ứng với 35 ô (#1 -> #35):
[
  {"name": "Tên vật phẩm khớp trong danh sách", "qty": 999, "hasStackNum": true},
  {"name": null, "qty": 775, "hasStackNum": true},
  {"name": null, "qty": 0, "hasStackNum": false}
]`;

function getRawAiPromptTemplate() {
  if (typeof appState !== "undefined" && typeof appState.customAiPrompt === "string" && appState.customAiPrompt.trim()) {
    return appState.customAiPrompt;
  }
  return DEFAULT_GEMINI_CHEST_PROMPT_TEMPLATE;
}

function buildFinalGeminiPrompt({ gridInstruction, validItemNames, trainingPromptNotes }) {
  let template = getRawAiPromptTemplate();
  const namesJson = JSON.stringify(validItemNames || []);
  const notesText = trainingPromptNotes || "";

  if (template.includes("{{GRID_INSTRUCTION}}")) {
    template = template.replace(/\{\{GRID_INSTRUCTION\}\}/g, gridInstruction);
  } else {
    template = `${gridInstruction}\n\n${template}`;
  }

  if (template.includes("{{VALID_ITEM_NAMES}}")) {
    template = template.replace(/\{\{VALID_ITEM_NAMES\}\}/g, namesJson);
  } else {
    template += `\n\nDANH SÁCH TÊN VẬT PHẨM DUY NHẤT ĐƯỢC PHÉP DÙNG: ${namesJson}.`;
  }

  if (template.includes("{{TRAINING_NOTES}}")) {
    template = template.replace(/\{\{TRAINING_NOTES\}\}/g, notesText);
  } else if (notesText) {
    template += `\n${notesText}`;
  }

  return template;
}

function renderSettingsAiPromptTab() {
  const textarea = document.getElementById("settingsAiPromptTextarea");
  const statusBadge = document.getElementById("settingsAiPromptStatusBadge");
  const btnSave = document.getElementById("btnSaveCustomAiPrompt");
  const btnReset = document.getElementById("btnResetDefaultAiPrompt");

  const isCustom = Boolean(appState.customAiPrompt && appState.customAiPrompt.trim() !== DEFAULT_GEMINI_CHEST_PROMPT_TEMPLATE.trim());

  if (textarea) {
    textarea.value = getRawAiPromptTemplate();
  }

  if (statusBadge) {
    if (isCustom) {
      statusBadge.className = "px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40";
      statusBadge.textContent = "Đang dùng lệnh tùy chỉnh";
    } else {
      statusBadge.className = "px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40";
      statusBadge.textContent = "Mặc định hệ thống";
    }
  }

  if (btnSave && textarea) {
    btnSave.onclick = () => {
      const val = textarea.value.trim();
      if (!val) {
        if (typeof showToast === "function") showToast("Câu lệnh không được để trống!", "error");
        return;
      }
      appState.customAiPrompt = val;
      if (typeof saveBrainState === "function") saveBrainState();
      renderSettingsAiPromptTab();
      if (typeof showToast === "function") showToast("Đã lưu câu lệnh AI mới! Lần quét sau sẽ áp dụng ngay.", "success");
    };
  }

  if (btnReset && textarea) {
    btnReset.onclick = () => {
      appState.customAiPrompt = "";
      textarea.value = DEFAULT_GEMINI_CHEST_PROMPT_TEMPLATE;
      if (typeof saveBrainState === "function") saveBrainState();
      renderSettingsAiPromptTab();
      if (typeof showToast === "function") showToast("Đã khôi phục câu lệnh AI mặc định!", "info");
    };
  }
}
