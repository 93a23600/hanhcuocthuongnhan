/* MODULE ĐIỀU PHỐI: SỬA THÔNG TIN Ô, TRAIN ICON & DẠY SỐ CHO AI (js/sua-o-va-day-ai.js) */

function initSlotEditorAndTrainingEvents() {
  const nameInput = document.getElementById("sidePanelItemName");
  const dropdown = document.getElementById("customAutocompleteList");
  if (nameInput && dropdown) {
    nameInput.addEventListener("input", (e) => {
      if (typeof renderDropdownSuggestions === "function") renderDropdownSuggestions(e.target.value);
    });
    nameInput.addEventListener("focus", (e) => {
      if (typeof renderDropdownSuggestions === "function") renderDropdownSuggestions(e.target.value);
    });
    document.addEventListener("click", (e) => {
      if (!nameInput.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.classList.add("hidden");
      }
    });
  }

  if (typeof bindSaveAndTrainIconEvent === "function") bindSaveAndTrainIconEvent();
  if (typeof bindTrainAiNumberEvent === "function") bindTrainAiNumberEvent();
  if (typeof bindWithdrawSlotItemEvent === "function") bindWithdrawSlotItemEvent();
}
```[cite: 16]
