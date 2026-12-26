
import {
  getPosts,
  getUsers,
  getTodos,
  getPost,
  getUser,
  getComments,
  getUserPosts,
  createPost,
  updatePost,
  deletePost
} from "./api.js";

import {
  showMessage,
  readStorage,
  writeStorage
} from "./utils.js";

import {
  createPostCard,
  createPostDetails,
  createCommentCard
} from "./posts.js";

import {
  createUserCard,
  createUserProfile,
  createUserPostCard
} from "./users.js";

import {
  createTodoItem,
  getTodoStats,
  filterTodos
} from "./todos.js";

// ------------------------------------
// 1. Application state
// ------------------------------------

let posts = [];
let users = [];
let todos = [];

let currentPage = 1;
const postsPerPage = 9;

let currentTodoFilter = "all";

let favoriteIds = readStorage("socialPulseFavorites", []);
let savedTodoState = readStorage("socialPulseTodoState", {});

let currentPostId = null;
let currentUserId = null;

// ------------------------------------
// 2. Get HTML elements
// ------------------------------------

const elements = {
  navButtons: document.querySelectorAll(".nav-btn"),
  views: document.querySelectorAll(".view"),

  todayLabel: document.getElementById("today-label"),
  userCount: document.getElementById("user-count"),

  overviewPosts: document.getElementById("overview-posts"),
  overviewUsers: document.getElementById("overview-users"),
  overviewCompleted: document.getElementById("overview-completed"),
  overviewPending: document.getElementById("overview-pending"),

  postsContainer: document.getElementById("posts-container"),
  postsStatus: document.getElementById("posts-status"),
  searchInput: document.getElementById("search-input"),
  authorFilter: document.getElementById("author-filter"),
  postScope: document.getElementById("post-scope"),
  clearFilters: document.getElementById("clear-filters"),
  pagination: document.getElementById("pagination"),

  usersContainer: document.getElementById("users-container"),
  usersStatus: document.getElementById("users-status"),
  userSearch: document.getElementById("user-search"),

  postDetailsView: document.getElementById("post-details-view"),
  postDetails: document.getElementById("post-details"),
  detailStatus: document.getElementById("detail-status"),
  commentsContainer: document.getElementById("comments-container"),
  backToPosts: document.getElementById("back-to-posts"),

  profileDetails: document.getElementById("profile-details"),
  profilePosts: document.getElementById("profile-posts"),
  profileStatus: document.getElementById("profile-status"),
  backToUsers: document.getElementById("back-to-users"),

  todosContainer: document.getElementById("todos-container"),
  todosStatus: document.getElementById("todos-status"),
  totalTasks: document.getElementById("total-tasks"),
  completedTasks: document.getElementById("completed-tasks"),
  pendingTasks: document.getElementById("pending-tasks"),
  todoUserFilter: document.getElementById("todo-user-filter"),
  todoFilterButtons: document.querySelectorAll(".todo-filter"),

  favoritesContainer: document.getElementById("favorites-container"),
  favoritesStatus: document.getElementById("favorites-status"),

  themeToggle: document.getElementById("theme-toggle"),

  showCreatePost: document.getElementById("show-create-post"),
  postForm: document.getElementById("post-form"),
  newPostTitle: document.getElementById("new-post-title"),
  newPostBody: document.getElementById("new-post-body"),
  newPostUser: document.getElementById("new-post-user"),
  cancelCreatePost: document.getElementById("cancel-create-post"),
  createPostStatus: document.getElementById("create-post-status"),

  editModal: document.getElementById("edit-modal"),
  editPostForm: document.getElementById("edit-post-form"),
  editPostId: document.getElementById("edit-post-id"),
  editPostTitle: document.getElementById("edit-post-title"),
  editPostBody: document.getElementById("edit-post-body"),
  editStatus: document.getElementById("edit-status"),
  closeEditModal: document.getElementById("close-edit-modal"),
  cancelEdit: document.getElementById("cancel-edit")
};

// ------------------------------------
// 3. General helper functions
// ------------------------------------

// Display today's date
function displayToday() {
  elements.todayLabel.textContent =
    new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
}

// Show one page and hide other pages
function showView(viewId) {
  elements.views.forEach((view) => {
    view.classList.toggle("hidden", view.id !== viewId);
  });

  elements.navButtons.forEach((button) => {
    button.classList.toggle(
      "active",
      button.dataset.view === viewId
    );
  });

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// Find a user by ID
function findUser(userId) {
  return users.find(
    (user) => Number(user.id) === Number(userId)
  );
}

// Save favorite posts
function saveFavorites() {
  writeStorage("socialPulseFavorites", favoriteIds);
}

// ------------------------------------
// 4. Dashboard statistics
// ------------------------------------

function updateOverview() {
  const stats = getTodoStats(todos);

  elements.overviewPosts.textContent = posts.length;
  elements.overviewUsers.textContent = users.length;
  elements.overviewCompleted.textContent = stats.completed;
  elements.overviewPending.textContent = stats.pending;

  elements.userCount.textContent = `(${users.length})`;
}

// ------------------------------------
// 5. Posts feed
// ------------------------------------

function renderPosts() {
  const searchText = elements.searchInput.value
    .trim()
    .toLowerCase();

  const selectedAuthor = elements.authorFilter.value;
  const selectedScope = elements.postScope.value;

  let filteredPosts = [...posts];

  // Search posts by title
  if (searchText) {
    filteredPosts = filteredPosts.filter((post) =>
      post.title.toLowerCase().includes(searchText)
    );
  }

  // Filter posts by author
  if (selectedAuthor !== "all") {
    filteredPosts = filteredPosts.filter(
      (post) => String(post.userId) === selectedAuthor
    );
  }

  // Show only favorite posts
  if (selectedScope === "favorites") {
    filteredPosts = filteredPosts.filter((post) =>
      favoriteIds.includes(Number(post.id))
    );
  }

  elements.postsContainer.innerHTML = "";

  if (filteredPosts.length === 0) {
    elements.postsContainer.innerHTML =
      '<div class="empty-state">No posts found.</div>';

    elements.pagination.innerHTML = "";
    showMessage(elements.postsStatus, "No matching posts.");
    return;
  }

  const totalPages = Math.ceil(
    filteredPosts.length / postsPerPage
  );

  if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  const startIndex = (currentPage - 1) * postsPerPage;

  const visiblePosts = filteredPosts.slice(
    startIndex,
    startIndex + postsPerPage
  );

  visiblePosts.forEach((post) => {
    const author = findUser(post.userId);

    const card = createPostCard(
      post,
      author,
      favoriteIds
    );

    elements.postsContainer.appendChild(card);
  });

  showMessage(
    elements.postsStatus,
    `Showing ${visiblePosts.length} of ${filteredPosts.length} posts.`
  );

  renderPagination(totalPages);
}

// Create pagination buttons
function renderPagination(totalPages) {
  elements.pagination.innerHTML = "";

  if (totalPages <= 1) return;

  const previousButton = document.createElement("button");
  previousButton.type = "button";
  previousButton.textContent = "Previous";
  previousButton.disabled = currentPage === 1;

  previousButton.addEventListener("click", () => {
    currentPage--;
    renderPosts();
  });

  elements.pagination.appendChild(previousButton);

  for (let page = 1; page <= totalPages; page++) {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = page;

    if (page === currentPage) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => {
      currentPage = page;
      renderPosts();
    });

    elements.pagination.appendChild(button);
  }

  const nextButton = document.createElement("button");
  nextButton.type = "button";
  nextButton.textContent = "Next";
  nextButton.disabled = currentPage === totalPages;

  nextButton.addEventListener("click", () => {
    currentPage++;
    renderPosts();
  });

  elements.pagination.appendChild(nextButton);
}

// Fill author filter options
function populateAuthorFilter() {
  elements.authorFilter.innerHTML =
    '<option value="all">All authors</option>';

  users.forEach((user) => {
    const option = document.createElement("option");

    option.value = user.id;
    option.textContent = user.name;

    elements.authorFilter.appendChild(option);
  });
}

// ------------------------------------
// 6. Post details and comments
// ------------------------------------

async function openPostDetails(postId) {
  currentPostId = Number(postId);

  showView("post-details-view");

  elements.postDetails.innerHTML = "";
  elements.commentsContainer.innerHTML = "";

  showMessage(
    elements.detailStatus,
    "Loading post details and comments..."
  );

  try {
    const post = await getPost(postId);

    let author = findUser(post.userId);

    if (!author) {
      author = await getUser(post.userId);
    }

    const comments = await getComments(postId);

    elements.postDetails.innerHTML = "";
    elements.commentsContainer.innerHTML = "";

    elements.postDetails.appendChild(
      createPostDetails(post, author)
    );

    if (comments.length === 0) {
      elements.commentsContainer.innerHTML =
        '<div class="empty-state">No comments found.</div>';
    } else {
      comments.forEach((comment) => {
        elements.commentsContainer.appendChild(
          createCommentCard(comment)
        );
      });
    }

    showMessage(
      elements.detailStatus,
      `${comments.length} comments found.`
    );

  } catch (error) {
    console.error(error);

    showMessage(
      elements.detailStatus,
      "Could not load post details. Please try again.",
      true
    );
  }
}

// ------------------------------------
// 7. Users and profiles
// ------------------------------------

function renderUsers() {
  const searchText = elements.userSearch.value
    .trim()
    .toLowerCase();

  const filteredUsers = users.filter((user) => {
    return (
      user.name.toLowerCase().includes(searchText) ||
      user.username.toLowerCase().includes(searchText)
    );
  });

  elements.usersContainer.innerHTML = "";

  if (filteredUsers.length === 0) {
    elements.usersContainer.innerHTML =
      '<div class="empty-state">No users found.</div>';

    showMessage(elements.usersStatus, "No matching users.");
    return;
  }

  filteredUsers.forEach((user) => {
    elements.usersContainer.appendChild(
      createUserCard(user)
    );
  });

  showMessage(
    elements.usersStatus,
    `${filteredUsers.length} users found.`
  );
}

// Open a user's profile
async function openUserProfile(userId) {
  currentUserId = Number(userId);

  showView("profile-view");

  elements.profileDetails.innerHTML = "";
  elements.profilePosts.innerHTML = "";

  showMessage(
    elements.profileStatus,
    "Loading user profile..."
  );

  try {
    const user = await getUser(userId);
    const userPosts = await getUserPosts(userId);

    elements.profileDetails.innerHTML = "";

    elements.profileDetails.appendChild(
      createUserProfile(user)
    );

    if (userPosts.length === 0) {
      elements.profilePosts.innerHTML =
        '<div class="empty-state">This user has no posts.</div>';
    } else {
      userPosts.forEach((post) => {
        elements.profilePosts.appendChild(
          createUserPostCard(post)
        );
      });
    }

    showMessage(
      elements.profileStatus,
      `${userPosts.length} posts by ${user.name}.`
    );

  } catch (error) {
    console.error(error);

    showMessage(
      elements.profileStatus,
      "Could not load this profile. Please try again.",
      true
    );
  }
}

// ------------------------------------
// 8. Todo dashboard
// ------------------------------------

// Restore saved todo completion states
function restoreTodoState() {
  todos = todos.map((todo) => {
    if (
      Object.prototype.hasOwnProperty.call(
        savedTodoState,
        todo.id
      )
    ) {
      return {
        ...todo,
        completed: savedTodoState[todo.id]
      };
    }

    return todo;
  });
}

// Save todo completion states
function saveTodoState() {
  const state = {};

  todos.forEach((todo) => {
    state[todo.id] = Boolean(todo.completed);
  });

  savedTodoState = state;

  writeStorage("socialPulseTodoState", state);
}

// Fill todo user filter
function populateTodoUserFilter() {
  elements.todoUserFilter.innerHTML =
    '<option value="all">All users</option>';

  users.forEach((user) => {
    const option = document.createElement("option");

    option.value = user.id;
    option.textContent = user.name;

    elements.todoUserFilter.appendChild(option);
  });
}

// Update todo statistics
function renderTodoStats() {
  const stats = getTodoStats(todos);

  elements.totalTasks.textContent = stats.total;
  elements.completedTasks.textContent = stats.completed;
  elements.pendingTasks.textContent = stats.pending;

  elements.overviewCompleted.textContent = stats.completed;
  elements.overviewPending.textContent = stats.pending;
}

// Display todo items
function renderTodos() {
  renderTodoStats();

  let filtered = filterTodos(
    todos,
    currentTodoFilter
  );

  const selectedUser = elements.todoUserFilter.value;

  if (selectedUser !== "all") {
    filtered = filtered.filter(
      (todo) => String(todo.userId) === selectedUser
    );
  }

  elements.todosContainer.innerHTML = "";

  if (filtered.length === 0) {
    elements.todosContainer.innerHTML =
      '<div class="empty-state">No tasks found.</div>';

    showMessage(elements.todosStatus, "No matching tasks.");
    return;
  }

  filtered.forEach((todo) => {
    elements.todosContainer.appendChild(
      createTodoItem(todo)
    );
  });

  showMessage(
    elements.todosStatus,
    `Showing ${filtered.length} tasks.`
  );
}

// Change todo status
function toggleTodo(todoId, completed) {
  todos = todos.map((todo) => {
    if (Number(todo.id) === Number(todoId)) {
      return {
        ...todo,
        completed
      };
    }

    return todo;
  });

  saveTodoState();
  renderTodos();
  updateOverview();
}

// ------------------------------------
// 9. Favorites
// ------------------------------------

function toggleFavorite(postId) {
  const id = Number(postId);

  if (favoriteIds.includes(id)) {
    favoriteIds = favoriteIds.filter(
      (favoriteId) => favoriteId !== id
    );
  } else {
    favoriteIds.push(id);
  }

  saveFavorites();

  renderPosts();
  renderFavorites();
}

// Display favorite posts
function renderFavorites() {
  elements.favoritesContainer.innerHTML = "";

  const favoritePosts = posts.filter((post) =>
    favoriteIds.includes(Number(post.id))
  );

  if (favoritePosts.length === 0) {
    elements.favoritesContainer.innerHTML =
      '<div class="empty-state">You have not saved any favorite posts yet.</div>';

    showMessage(
      elements.favoritesStatus,
      "No favorite posts."
    );

    return;
  }

  favoritePosts.forEach((post) => {
    const author = findUser(post.userId);

    elements.favoritesContainer.appendChild(
      createPostCard(post, author, favoriteIds)
    );
  });

  showMessage(
    elements.favoritesStatus,
    `${favoritePosts.length} favorite posts.`
  );
}

// ------------------------------------
// 10. Create a new post
// ------------------------------------

function populatePostUserSelect() {
  elements.newPostUser.innerHTML = "";

  users.forEach((user) => {
    const option = document.createElement("option");

    option.value = user.id;
    option.textContent = user.name;

    elements.newPostUser.appendChild(option);
  });
}

function openCreatePostForm() {
  elements.postForm.classList.remove("hidden");
  elements.newPostTitle.focus();
}

function closeCreatePostForm() {
  elements.postForm.classList.add("hidden");
  elements.postForm.reset();

  showMessage(elements.createPostStatus, "");
}

async function handleCreatePost(event) {
  event.preventDefault();

  const title = elements.newPostTitle.value.trim();
  const body = elements.newPostBody.value.trim();
  const userId = Number(elements.newPostUser.value);

  if (!title || !body || !userId) {
    showMessage(
      elements.createPostStatus,
      "Please complete all fields.",
      true
    );
    return;
  }

  const newPost = {
    title,
    body,
    userId
  };

  showMessage(
    elements.createPostStatus,
    "Publishing your post..."
  );

  try {
    const response = await createPost(newPost);

    const createdPost = {
      ...newPost,
      id: Math.max(0, ...posts.map((post) => Number(post.id))) + 1
    };

    // JSONPlaceholder returns a simulated response.
    // Add the post locally so it appears in this dashboard.
    posts.unshift(createdPost);

    currentPage = 1;

    closeCreatePostForm();
    renderPosts();
    updateOverview();

    showMessage(
      elements.postsStatus,
      "Your post was added to the dashboard."
    );

  } catch (error) {
    console.error(error);

    showMessage(
      elements.createPostStatus,
      "Could not publish the post. Please try again.",
      true
    );
  }
}

// ------------------------------------
// 11. Edit a post
// ------------------------------------

function openEditModal(postId) {
  const post = posts.find(
    (item) => Number(item.id) === Number(postId)
  );

  if (!post) return;

  elements.editPostId.value = post.id;
  elements.editPostTitle.value = post.title;
  elements.editPostBody.value = post.body;

  showMessage(elements.editStatus, "");

  elements.editModal.classList.remove("hidden");
  elements.editPostTitle.focus();
}

function closeEditModal() {
  elements.editModal.classList.add("hidden");
  elements.editPostForm.reset();

  showMessage(elements.editStatus, "");
}

async function handleEditPost(event) {
  event.preventDefault();

  const postId = Number(elements.editPostId.value);
  const title = elements.editPostTitle.value.trim();
  const body = elements.editPostBody.value.trim();

  if (!title || !body) {
    showMessage(
      elements.editStatus,
      "Title and post content are required.",
      true
    );
    return;
  }

  showMessage(elements.editStatus, "Saving changes...");

  try {
    await updatePost(postId, { title, body });

    posts = posts.map((post) => {
      if (Number(post.id) === postId) {
        return {
          ...post,
          title,
          body
        };
      }

      return post;
    });

    closeEditModal();
    renderPosts();
    renderFavorites();

    showMessage(
      elements.postsStatus,
      "Post updated successfully."
    );

  } catch (error) {
    console.error(error);

    showMessage(
      elements.editStatus,
      "Could not update the post. Please try again.",
      true
    );
  }
}

// ------------------------------------
// 12. Delete a post
// ------------------------------------

async function handleDeletePost(postId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this post?"
  );

  if (!confirmed) return;

  try {
    await deletePost(postId);

    posts = posts.filter(
      (post) => Number(post.id) !== Number(postId)
    );

    favoriteIds = favoriteIds.filter(
      (id) => Number(id) !== Number(postId)
    );

    saveFavorites();

    renderPosts();
    renderFavorites();
    updateOverview();

    showMessage(
      elements.postsStatus,
      "Post deleted from this dashboard."
    );

  } catch (error) {
    console.error(error);

    showMessage(
      elements.postsStatus,
      "Could not delete the post. Please try again.",
      true
    );
  }
}

// ------------------------------------
// 13. Dark mode
// ------------------------------------

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;

  elements.themeToggle.textContent =
    theme === "dark" ? "☀" : "☾";

  writeStorage("socialPulseTheme", theme);
}

function toggleTheme() {
  const currentTheme =
    document.documentElement.dataset.theme || "light";

  const newTheme =
    currentTheme === "dark" ? "light" : "dark";

  applyTheme(newTheme);
}

function initializeTheme() {
  const savedTheme = readStorage(
    "socialPulseTheme",
    "light"
  );

  applyTheme(savedTheme);
}

// ------------------------------------
// 14. Event listeners
// ------------------------------------

// Navigation buttons
elements.navButtons.forEach((button) => {
  button.addEventListener("click", () => {
    showView(button.dataset.view);
  });
});

// Search posts
elements.searchInput.addEventListener("input", () => {
  currentPage = 1;
  renderPosts();
});

// Filter posts by author
elements.authorFilter.addEventListener("change", () => {
  currentPage = 1;
  renderPosts();
});

// Filter favorites in posts feed
elements.postScope.addEventListener("change", () => {
  currentPage = 1;
  renderPosts();
});

// Clear post filters
elements.clearFilters.addEventListener("click", () => {
  elements.searchInput.value = "";
  elements.authorFilter.value = "all";
  elements.postScope.value = "all";

  currentPage = 1;
  renderPosts();
});

// Search users
elements.userSearch.addEventListener("input", renderUsers);

// Back buttons
elements.backToPosts.addEventListener("click", () => {
  showView("posts-view");
});

elements.backToUsers.addEventListener("click", () => {
  showView("users-view");
});

// Todo filters
elements.todoFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentTodoFilter = button.dataset.filter;

    elements.todoFilterButtons.forEach((item) => {
      item.classList.toggle("active", item === button);
    });

    renderTodos();
  });
});

// Filter todos by user
elements.todoUserFilter.addEventListener("change", renderTodos);

// Todo checkbox changes
elements.todosContainer.addEventListener("change", (event) => {
  if (event.target.matches("[data-todo-id]")) {
    toggleTodo(
      event.target.dataset.todoId,
      event.target.checked
    );
  }
});

// Post card buttons
function handlePostCardClick(event) {
  const detailsButton = event.target.closest("[data-post-id]");
  const favoriteButton = event.target.closest("[data-favorite-id]");
  const editButton = event.target.closest("[data-edit-post-id]");
  const deleteButton = event.target.closest("[data-delete-post-id]");
  const userButton = event.target.closest("[data-user-id]");

  if (detailsButton) {
    openPostDetails(detailsButton.dataset.postId);
    return;
  }

  if (favoriteButton) {
    toggleFavorite(favoriteButton.dataset.favoriteId);
    return;
  }

  if (editButton) {
    openEditModal(editButton.dataset.editPostId);
    return;
  }

  if (deleteButton) {
    handleDeletePost(deleteButton.dataset.deletePostId);
    return;
  }

  if (userButton) {
    openUserProfile(userButton.dataset.userId);
  }
}

elements.postsContainer.addEventListener(
  "click",
  handlePostCardClick
);

elements.favoritesContainer.addEventListener(
  "click",
  handlePostCardClick
);

// User profile buttons
elements.usersContainer.addEventListener("click", (event) => {
  const button = event.target.closest("[data-user-id]");

  if (button) {
    openUserProfile(button.dataset.userId);
  }
});

// Create post buttons
elements.showCreatePost.addEventListener(
  "click",
  openCreatePostForm
);

elements.cancelCreatePost.addEventListener(
  "click",
  closeCreatePostForm
);

elements.postForm.addEventListener(
  "submit",
  handleCreatePost
);

// Edit post buttons
elements.editPostForm.addEventListener(
  "submit",
  handleEditPost
);

elements.closeEditModal.addEventListener(
  "click",
  closeEditModal
);

elements.cancelEdit.addEventListener(
  "click",
  closeEditModal
);

// Close edit modal by clicking outside the form
elements.editModal.addEventListener("click", (event) => {
  if (event.target === elements.editModal) {
    closeEditModal();
  }
});

// Dark mode button
elements.themeToggle.addEventListener(
  "click",
  toggleTheme
);

// ------------------------------------
// 15. Load API data
// ------------------------------------

async function initializeApp() {
  displayToday();
  initializeTheme();

  showMessage(elements.postsStatus, "Loading posts...");
  showMessage(elements.usersStatus, "Loading users...");
  showMessage(elements.todosStatus, "Loading tasks...");

  try {
    const [postsData, usersData, todosData] =
      await Promise.all([
        getPosts(),
        getUsers(),
        getTodos()
      ]);

    posts = postsData;
    users = usersData;
    todos = todosData;

    // Restore locally saved todo changes
    restoreTodoState();

    // Prepare filters and forms
    populateAuthorFilter();
    populateTodoUserFilter();
    populatePostUserSelect();

    // Render all dashboard sections
    renderPosts();
    renderUsers();
    renderTodos();
    renderFavorites();

    updateOverview();

  } catch (error) {
    console.error("Application loading error:", error);

    showMessage(
      elements.postsStatus,
      "Could not load posts. Check your internet connection and refresh the page.",
      true
    );

    showMessage(
      elements.usersStatus,
      "Could not load users. Please refresh the page.",
      true
    );

    showMessage(
      elements.todosStatus,
      "Could not load tasks. Please refresh the page.",
      true
    );
  }
}

// Start the application
initializeApp();
