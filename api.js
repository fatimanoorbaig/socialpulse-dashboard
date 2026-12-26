
const BASE_URL = "https://jsonplaceholder.typicode.com";

async function request(endpoint, options = {}) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      ...options.headers
    },
    ...options
  });

  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status} ${response.statusText}`
    );
  }

  // DELETE requests may return an empty response body.
  if (options.method === "DELETE") return {};

  return response.json();
}

// دریافت تمام پست‌ها
export const getPosts = () => request("/posts");

// دریافت یک پست مشخص
export const getPost = (postId) => request(`/posts/${postId}`);

// دریافت تمام کاربران
export const getUsers = () => request("/users");

// دریافت یک کاربر مشخص
export const getUser = (userId) => request(`/users/${userId}`);

// دریافت تمام کارهای روزانه
export const getTodos = () => request("/todos");

// دریافت کامنت‌های یک پست
export const getComments = (postId) =>
  request(`/posts/${postId}/comments`);

// دریافت پست‌های یک کاربر
export const getUserPosts = (userId) =>
  request(`/posts?userId=${encodeURIComponent(userId)}`);

// ساخت یک پست جدید
export const createPost = (post) =>
  request("/posts", {
    method: "POST",
    body: JSON.stringify(post)
  });

// ویرایش یک پست
export const updatePost = (postId, changes) =>
  request(`/posts/${postId}`, {
    method: "PATCH",
    body: JSON.stringify(changes)
  });

// حذف یک پست//
export const deletePost = (postId) =>
  request(`/posts/${postId}`, {
    method: "DELETE"
  });
