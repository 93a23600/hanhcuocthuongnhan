/* MODULE ĐIỀU PHỐI: SỬA THÔNG TIN Ô, TRAIN ICON & DẠY SỐ CHO AI (js/sua-o-va-day-ai.js) */

function ensureAutocompleteDropdownEl() {
  const nameInput = document.getElementById("sidePanelItemName");
  if (!nameInput) return null;

  let dropdown = document.getElementById("customAutocompleteList");
  if (!dropdown) {
    const parent = nameInput.parentElement;
    if (!parent) return null;
    parent.classList.add("relative");

    dropdown = document.createElement("div");
    dropdown.id = "customAutocompleteList";
    dropdown.className =
      "hidden absolute left-0 right-0 top-full mt-1 max-h-48 overflow-y-auto bg-slate-900 border border-slate-700 rounded-lg shadow-2xl z-50 divide-y divide-slate-800 text-xs";
    parent.appendChild(dropdown);
  }
  return dropdown;
}

function initSlotEditorAndTrainingEvents() {
  ensureAutocompleteDropdownEl();

  if (!window._slotEditorAutocompleteBound) {
    window._slotEditorAutocompleteBound = true;

    document.addEventListener("input", (e) => {
      if (e.target && e.target.id === "sidePanelItemName") {
        ensureAutocompleteDropdownEl();
        if (typeof renderDropdownSuggestions === "function") {
          renderDropdownSuggestions(e.target.value);
        }
      }
    });

    document.addEventListener("focusin", (e) => {
      if (e.target && e.target.id === "sidePanelItemName") {
        ensureAutocompleteDropdownEl();
        if (typeof renderDropdownSuggestions === "function") {
          renderDropdownSuggestions(e.target.value);
        }
      }
    });

    document.addEventListener("click", (e) => {
      const nameInput = document.getElementById("sidePanelItemName");
      const dropdown = document.getElementById("customAutocompleteList");
      if (!nameInput || !dropdown) return;
      if (!nameInput.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.classList.add("hidden");
      }
    });
  }

  if (typeof bindSaveAndTrainIconEvent === "function") bindSaveAndTrainIconEvent();
  if (typeof bindTrainAiNumberEvent === "function") bindTrainAiNumberEvent();
  if (typeof bindWithdrawSlotItemEvent === "function") bindWithdrawSlotItemEvent();
}
