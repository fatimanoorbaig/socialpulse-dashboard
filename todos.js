
import { escapeHTML } from "./utils.js";

// ساخت کارت هر کار روزانه
export function createTodoItem(todo) {
  const item = document.createElement("label");
  item.className = `todo-item ${todo.completed ? "completed" : ""}`;

  // چک‌باکس تکمیل کار
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = Boolean(todo.completed);
  checkbox.dataset.todoId = String(todo.id);
  checkbox.setAttribute(
    "aria-label",
    `Mark ${todo.title} as ${todo.completed ? "pending" : "completed"}`
  );

  // عنوان کار
  const title = document.createElement("span");
  title.textContent = todo.title;

  // وضعیت کار
  const status = document.createElement("strong");
  status.className = `todo-badge ${todo.completed ? "done" : "pending"}`;
  status.textContent = todo.completed ? "Completed" : "Pending";

  item.append(checkbox, title, status);

  return item;
}

// محاسبه تعداد کل، تکمیل‌شده و باقی‌مانده
export function getTodoStats(todos) {
  const total = todos.length;
  const completed = todos.filter((todo) => todo.completed).length;
  const pending = total - completed;

  return {
    total,
    completed,
    pending
  };
}

// فیلتر کردن کارها بر اساس وضعیت
export function filterTodos(todos, filter = "all") {
  if (filter === "completed") {
    return todos.filter((todo) => todo.completed);
  }

  if (filter === "pending") {
    return todos.filter((todo) => !todo.completed);
  }

  return todos;
}
