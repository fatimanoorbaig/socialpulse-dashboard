
import { escapeHTML } from "./utils.js";

// ساخت کارت هر پست
export function createPostCard(post, author, favoriteIds = []) {
  const card = document.createElement("article");
  card.className = "post-card";

  const authorName = author?.name || "Unknown author";
  const isFavorite = favoriteIds.includes(Number(post.id));

  const top = document.createElement("div");
  top.className = "post-card-top";

  // دکمه نمایش نام نویسنده
  const authorButton = document.createElement("button");
  authorButton.className = "author-link";
  authorButton.type = "button";
  authorButton.dataset.userId = String(post.userId);
  authorButton.textContent = `Author: ${authorName}`;

  // دکمه علاقه‌مندی
  const favoriteButton = document.createElement("button");
  favoriteButton.className = `favorite-btn ${isFavorite ? "saved" : ""}`;
  favoriteButton.type = "button";
  favoriteButton.dataset.favoriteId = String(post.id);
  favoriteButton.setAttribute(
    "aria-label",
    isFavorite ? "Remove favorite" : "Add favorite"
  );
  favoriteButton.textContent = isFavorite ? "♥" : "♡";

  top.append(authorButton, favoriteButton);

  // عنوان پست
  const title = document.createElement("h3");
  title.textContent = post.title;

  // متن پست
  const body = document.createElement("p");
  body.className = "post-body";
  body.textContent = post.body;

  const actions = document.createElement("div");
  actions.className = "post-card-actions";

  // دکمه مشاهده جزئیات
  const details = document.createElement("button");
  details.className = "small-btn primary-small";
  details.type = "button";
  details.dataset.postId = String(post.id);
  details.textContent = "View Details";

  // دکمه ویرایش
  const edit = document.createElement("button");
  edit.className = "small-btn";
  edit.type = "button";
  edit.dataset.editPostId = String(post.id);
  edit.textContent = "Edit";

  // دکمه حذف
  const remove = document.createElement("button");
  remove.className = "small-btn";
  remove.type = "button";
  remove.dataset.deletePostId = String(post.id);
  remove.textContent = "Delete";

  actions.append(details, edit, remove);
  card.append(top, title, body, actions);

  return card;
}

// نمایش جزئیات کامل یک پست
export function createPostDetails(post, author) {
  const article = document.createElement("article");
  article.className = "detail-card";

  const authorLine = document.createElement("p");
  authorLine.className = "detail-meta";
  authorLine.textContent =
    `POST #${post.id} · ${author?.name || "Unknown author"}`;

  const title = document.createElement("h2");
  title.textContent = post.title;

  const body = document.createElement("p");
  body.textContent = post.body;

  article.append(authorLine, title, body);

  return article;
}

// ساخت کارت کامنت
export function createCommentCard(comment) {
  const article = document.createElement("article");
  article.className = "comment-card";

  const name = document.createElement("h3");
  name.textContent = comment.name;

  const email = document.createElement("span");
  email.className = "comment-email";
  email.textContent = comment.email;

  const body = document.createElement("p");
  body.textContent = comment.body;

  article.append(name, email, body);

  return article;
}
