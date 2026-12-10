/* MODULE: CHUẨN HÓA DANH SÁCH & GỢI Ý TÊN VẬT PHẨM (js/goi-y-ten-vat-pham.js) */

function escapeHtmlText(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getLearnedSamplesByName(state, itemName) {
  const learned = state?.learnedIcons;
  if (!learned || typeof learned !== "object" || !itemName) return null;
  if (Object.prototype.hasOwnProperty.call(learned, itemName)) {
    return learned[itemName];
  }
  const targetLower = itemName.trim().toLowerCase();
  const matchedKey = Object.keys(learned).find(k => k.trim().toLowerCase() === targetLower);
  return matchedKey ? learned[matchedKey] : null;
}

function getAllUniqueItemNames() {
  const set = new Set();

  if (typeof KNOWN_ITEMS !== "undefined" && Array.isArray(KNOWN_ITEMS)) {
    KNOWN_ITEMS.forEach(name => {
      if (name && typeof name === "string" && name.trim()) {
        set.add(name.trim());
      }
    });
  }

  const state = typeof appState !== "undefined" ? appState : null;
  if (state?.customKnownItems && Array.isArray(state.customKnownItems)) {
    state.customKnownItems.forEach(name => {
      if (name && typeof name === "string" && name.trim()) {
        set.add(name.trim());
      }
    });
  }

  if (state?.learnedIcons && typeof state.learnedIcons === "object") {
    Object.keys(state.learnedIcons).forEach(name => {
      if (name && typeof name === "string" && name.trim()) {
        set.add(name.trim());
      }
    });
  }

  const uniqueMap = new Map();
  Array.from(set).forEach(name => {
    const lower = name.toLowerCase();
    if (!uniqueMap.has(lower)) {
      uniqueMap.set(lower, name);
    }
  });

  return Array.from(uniqueMap.values());
}

function renderDropdownSuggestions(query = "") {
  const dropdown = document.getElementById("customAutocompleteList");
  const nameInput = document.getElementById("sidePanelItemName");
  if (!dropdown || !nameInput) return;

  const state = typeof appState !== "undefined" ? appState : null;
  const allItems = getAllUniqueItemNames();
  const q = String(query || "").trim().toLowerCase();
  const matched = allItems.filter(item => item.toLowerCase().includes(q));

  dropdown.innerHTML = "";

  matched.forEach(item => {
    const samples = getLearnedSamplesByName(state, item);
    const sampleCount = Array.isArray(samples) ? samples.length : (samples ? 1 : 0);
    const badgeHtml = sampleCount > 0
      ? `<span class="text-[10px] text-emerald-400 font-mono">${sampleCount} mẫu</span>`
      : `<span class="text-[10px] text-slate-500 font-mono">Có sẵn</span>`;

    const itemEl = document.createElement("div");
    itemEl.className = "px-3 py-2 hover:bg-emerald-950/60 hover:text-emerald-300 text-slate-200 cursor-pointer flex items-center justify-between transition text-xs";
    itemEl.innerHTML = `<span>${escapeHtmlText(item)}</span>${badgeHtml}`;

    itemEl.onmousedown = (e) => {
      e.preventDefault();
      nameInput.value = item;
      dropdown.classList.add("hidden");
    };
    dropdown.appendChild(itemEl);
  });

  const cleanQuery = String(query || "").trim();
  const exactMatch = allItems.some(i => i.toLowerCase() === q);
  if (q && !exactMatch) {
    const newEl = document.createElement("div");
    newEl.className = "px-3 py-2 bg-slate-950 hover:bg-emerald-900/40 text-amber-300 hover:text-amber-200 cursor-pointer flex items-center gap-1.5 font-semibold border-t border-slate-700/80 text-xs";
    newEl.innerHTML = `
      <i data-lucide="plus-circle" class="w-3.5 h-3.5 text-emerald-400"></i>
      <span>Thêm mới: "<strong>${escapeHtmlText(cleanQuery)}</strong>"</span>
    `;
    newEl.onmousedown = (e) => {
      e.preventDefault();
      nameInput.value = cleanQuery;
      dropdown.classList.add("hidden");
    };
    dropdown.appendChild(newEl);
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  if (matched.length > 0 || (q && !exactMatch)) {
    dropdown.classList.remove("hidden");
  } else {
    dropdown.classList.add("hidden");
  }
}
