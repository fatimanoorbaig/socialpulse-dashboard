
// جلوگیری از اجرای کدهای HTML ناخواسته
export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

// نمایش پیام در صفحه
export function showMessage(container, message, isError = false) {
  container.textContent = message;
  container.classList.toggle("error", isError);
}

// خواندن اطلاعات از localStorage
export function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

// ذخیره اطلاعات در localStorage
export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("Could not save data in localStorage:", error);
  }
}
