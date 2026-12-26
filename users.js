
import { escapeHTML } from "./utils.js";

// ساخت کارت هر کاربر
export function createUserCard(user) {
  const card = document.createElement("article");
  card.className = "user-card";

  // حروف اول نام کاربر برای آواتار
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = user.name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // نام کاربر
  const name = document.createElement("h3");
  name.textContent = user.name;

  // نام کاربری
  const username = document.createElement("p");
  username.textContent = `Username: @${user.username}`;

  // ایمیل کاربر
  const email = document.createElement("p");
  email.textContent = `Email: ${user.email}`;

  // دکمه مشاهده پروفایل
  const profileButton = document.createElement("button");
  profileButton.className = "button primary";
  profileButton.type = "button";
  profileButton.dataset.userId = String(user.id);
  profileButton.textContent = "View Profile";

  card.append(avatar, name, username, email, profileButton);

  return card;
}

// ساخت پروفایل کامل کاربر
export function createUserProfile(user) {
  const section = document.createElement("section");
  section.className = "profile-card";

  const heading = document.createElement("h2");
  heading.textContent = user.name;

  const username = document.createElement("p");
  username.textContent = `Username: @${user.username}`;

  const email = document.createElement("p");
  email.textContent = `Email: ${user.email}`;

  const phone = document.createElement("p");
  phone.textContent = `Phone: ${user.phone}`;

  const website = document.createElement("p");
  website.textContent = `Website: ${user.website}`;

  const companyTitle = document.createElement("h3");
  companyTitle.textContent = "Company Information";

  const company = document.createElement("p");
  company.textContent = user.company?.name || "Not available";

  const catchPhrase = document.createElement("p");
  catchPhrase.textContent = user.company?.catchPhrase || "";

  const addressTitle = document.createElement("h3");
  addressTitle.textContent = "Address";

  const address = document.createElement("p");
  address.textContent = [
    user.address?.street,
    user.address?.suite,
    user.address?.city,
    user.address?.zipcode
  ].filter(Boolean).join(", ");

  section.append(
    heading,
    username,
    email,
    phone,
    website,
    companyTitle,
    company,
    catchPhrase,
    addressTitle,
    address
  );

  return section;
}

// ساخت کارت پست‌های یک کاربر در پروفایل
export function createUserPostCard(post) {
  const article = document.createElement("article");
  article.className = "post-card";

  const title = document.createElement("h3");
  title.textContent = post.title;

  const body = document.createElement("p");
  body.className = "post-body";
  body.textContent = post.body;

  article.append(title, body);

  return article;
}
