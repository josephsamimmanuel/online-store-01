const state = {
  theme: "dark",
  route: { path: "/home", query: {} },
  alert: null,
  cartGuest: [],
  cartsByUser: {},
  auth: {
    userId: null,
    role: null,
    accessExp: 0,
    refreshExp: 0,
    googleSignedIn: false,
  },
  selectedBookId: null,
  editingReviewId: null,
  checkout: {
    razorpayOrderId: null,
    amount: 0,
    currency: "INR",
    keyId: "rzp_test_mock_key",
    bookIds: [],
  },
  paymentPendingOrder: null,
  admin: {
    editingBookId: null,
    trendMode: "daily",
    orderPage: 1,
    userPage: 1,
    generatedPutUrl: "",
    uploadKey: "",
    uploadReady: false,
  },
};

const db = {
  genres: ["Business", "Technology", "Finance", "Productivity", "Fiction", "Wellness"],
  books: [
    {
      id: "b1",
      title: "Practical MERN in Production",
      author: "Aarav Menon",
      description: "Hands-on guide to shipping secure MERN products.",
      genres: ["Technology"],
      price: 79900,
      averageRating: 4.6,
      totalReviews: 32,
      status: "published",
      coverUrl: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=600&q=80",
      popularity: 95,
      createdAt: "2026-07-14",
      featured: true,
      newRelease: false,
      bestseller: true,
      previewR2Key: "preview/b1.pdf",
      r2Key: "full/b1.pdf",
    },
    {
      id: "b2",
      title: "Founder Finance Blueprint",
      author: "Nisha Kapoor",
      description: "Financial playbook for bootstrapped digital founders.",
      genres: ["Finance", "Business"],
      price: 59900,
      averageRating: 4.3,
      totalReviews: 22,
      status: "published",
      coverUrl: "https://images.unsplash.com/photo-1463320726281-696a485928c7?auto=format&fit=crop&w=600&q=80",
      popularity: 83,
      createdAt: "2026-08-01",
      featured: true,
      newRelease: true,
      bestseller: false,
      previewR2Key: "preview/b2.pdf",
      r2Key: "full/b2.pdf",
    },
    {
      id: "b3",
      title: "Deep Work Habit Lab",
      author: "Rehan Iqbal",
      description: "Daily systems for focus, routines, and personal output.",
      genres: ["Productivity", "Wellness"],
      price: 49900,
      averageRating: 4.8,
      totalReviews: 65,
      status: "published",
      coverUrl: "https://images.unsplash.com/photo-1474366521946-c3d4b507abf2?auto=format&fit=crop&w=600&q=80",
      popularity: 98,
      createdAt: "2026-07-30",
      featured: false,
      newRelease: true,
      bestseller: true,
      previewR2Key: "preview/b3.pdf",
      r2Key: "full/b3.pdf",
    },
    {
      id: "b4",
      title: "Moonlight Fiction Collection",
      author: "Sara Dev",
      description: "Short psychological fiction stories with immersive worlds.",
      genres: ["Fiction"],
      price: 39900,
      averageRating: 4.1,
      totalReviews: 14,
      status: "draft",
      coverUrl: "https://images.unsplash.com/photo-1524578271613-d550eacf6090?auto=format&fit=crop&w=600&q=80",
      popularity: 46,
      createdAt: "2026-07-21",
      featured: false,
      newRelease: false,
      bestseller: false,
      previewR2Key: "preview/b4.pdf",
      r2Key: "full/b4.pdf",
    },
  ],
  users: [
    {
      id: "u_admin",
      name: "Store Owner",
      email: "admin@ebookix.com",
      password: "pass@123",
      role: "admin",
      isVerified: true,
      isBlocked: false,
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80",
      wishlist: [],
      createdAt: "2026-01-02",
    },
    {
      id: "u_1",
      name: "Riya Sharma",
      email: "riya@mail.com",
      password: "Riya1234",
      role: "buyer",
      isVerified: true,
      isBlocked: false,
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&q=80",
      wishlist: ["b2"],
      createdAt: "2026-06-10",
    },
  ],
  orders: [
    {
      id: "ord_1001",
      userId: "u_1",
      books: [{ bookId: "b1", downloadCount: 2, downloadLimit: 5 }],
      razorpayOrderId: "order_mock_a",
      razorpayPaymentId: "pay_mock_a",
      totalAmount: 79900,
      status: "paid",
      createdAt: "2026-07-18",
    },
  ],
  reviews: [
    {
      id: "rv_1",
      bookId: "b1",
      userId: "u_1",
      rating: 5,
      comment: "Practical and very implementation-friendly.",
      createdAt: "2026-07-20",
    },
  ],
};

const screens = {
  "/home": "homeScreen",
  "/search": "searchScreen",
  "/book": "bookDetailScreen",
  "/cart": "cartScreen",
  "/wishlist": "wishlistScreen",
  "/checkout": "checkoutScreen",
  "/orders/success": "orderSuccessScreen",
  "/library": "libraryScreen",
  "/account/orders": "ordersScreen",
  "/account/profile": "profileScreen",
  "/login": "loginScreen",
  "/signup": "signupScreen",
  "/admin/login": "adminLoginScreen",
  "/admin/dashboard": "adminDashboardScreen",
  "/admin/books": "adminBooksScreen",
  "/admin/orders": "adminOrdersScreen",
  "/admin/users": "adminUsersScreen",
  "/admin/analytics": "adminAnalyticsScreen",
};

function uid(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

function parseHashRoute() {
  const raw = location.hash.replace(/^#/, "") || "/home";
  const [pathPart, queryPart] = raw.split("?");
  const query = {};
  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    params.forEach((value, key) => {
      query[key] = value;
    });
  }
  return { path: pathPart || "/home", query };
}

function setRoute(path, query = {}) {
  const qs = new URLSearchParams(query).toString();
  location.hash = `${path}${qs ? `?${qs}` : ""}`;
}

function currentUser() {
  return db.users.find((u) => u.id === state.auth.userId) || null;
}

function isBuyerAuthed() {
  return state.auth.userId && state.auth.role === "buyer";
}

function isAdminAuthed() {
  return state.auth.userId && state.auth.role === "admin";
}

function showAlert(message, type = "success") {
  state.alert = { message, type };
  renderAlert();
  setTimeout(() => {
    state.alert = null;
    renderAlert();
  }, 3500);
}

function renderAlert() {
  const holder = document.getElementById("appAlerts");
  if (!state.alert) {
    holder.innerHTML = "";
    return;
  }
  holder.innerHTML = `<div class="alert ${state.alert.type}">${state.alert.message}</div>`;
}

function inr(paise) {
  return `\u20B9${(paise / 100).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function encodeQuery(obj) {
  const clean = {};
  Object.keys(obj).forEach((k) => {
    if (obj[k] !== "" && obj[k] !== undefined && obj[k] !== null) clean[k] = obj[k];
  });
  return clean;
}

function hasPurchased(bookId, userId) {
  return db.orders.some(
    (o) => o.userId === userId && o.status === "paid" && o.books.some((b) => b.bookId === bookId),
  );
}

function getActiveCart() {
  if (isBuyerAuthed()) {
    if (!state.cartsByUser[state.auth.userId]) state.cartsByUser[state.auth.userId] = [];
    return state.cartsByUser[state.auth.userId];
  }
  return state.cartGuest;
}

function replaceActiveCart(next) {
  if (isBuyerAuthed()) state.cartsByUser[state.auth.userId] = next;
  else state.cartGuest = next;
}

function validatePassword(pwd) {
  return /^(?=.*\d).{8,}$/.test(pwd);
}

function loginSession(user, isGoogle = false) {
  const now = Date.now();
  state.auth.userId = user.id;
  state.auth.role = user.role;
  state.auth.accessExp = now + 15 * 60 * 1000;
  state.auth.refreshExp = now + 7 * 24 * 60 * 60 * 1000;
  state.auth.googleSignedIn = isGoogle;
  mergeGuestCartAfterLogin();
  renderHeader();
}

function logoutSession() {
  state.auth = { userId: null, role: null, accessExp: 0, refreshExp: 0, googleSignedIn: false };
  renderHeader();
}

function tryRefreshToken() {
  if (Date.now() < state.auth.refreshExp) {
    state.auth.accessExp = Date.now() + 15 * 60 * 1000;
    state.auth.refreshExp = Date.now() + 7 * 24 * 60 * 60 * 1000;
    return true;
  }
  return false;
}

function requireBuyerAuth() {
  if (!isBuyerAuthed()) {
    showAlert("Please login to continue.", "error");
    setRoute("/login");
    return false;
  }
  const user = currentUser();
  if (user && user.isBlocked) {
    logoutSession();
    showAlert("403: Account suspended.", "error");
    setRoute("/login");
    return false;
  }
  if (Date.now() > state.auth.accessExp) {
    const refreshed = tryRefreshToken();
    if (!refreshed) {
      logoutSession();
      showAlert("Session expired. Please login again.", "error");
      setRoute("/login");
      return false;
    }
  }
  return true;
}

function requireAdminAuth() {
  if (!isAdminAuthed()) {
    showAlert("403 Forbidden: admin role required.", "error");
    setRoute("/admin/login");
    return false;
  }
  return true;
}

function mergeGuestCartAfterLogin() {
  if (!state.cartGuest.length || !isBuyerAuthed()) return;
  const existing = new Set(state.cartsByUser[state.auth.userId] || []);
  state.cartGuest.forEach((id) => existing.add(id));
  state.cartsByUser[state.auth.userId] = [...existing];
  state.cartGuest = [];
}

function renderHeader() {
  const mainNav = document.getElementById("mainNav");
  const authButton = document.getElementById("authButton");
  const brand = document.querySelector(".brand");
  if (!mainNav || !authButton) return;

  const currentPath = state.route ? state.route.path : "/home";
  const isAdminRoute = currentPath.startsWith("/admin/") && currentPath !== "/admin/login";
  const isAdminView = isAdminAuthed() || isAdminRoute;

  if (isAdminView) {
    if (brand) brand.dataset.link = "#/admin/dashboard";
    mainNav.innerHTML = `
      <button data-link="#/admin/dashboard">Dashboard</button>
      <button data-link="#/admin/books">Books</button>
      <button data-link="#/admin/orders">Orders</button>
      <button data-link="#/admin/users">Users</button>
      <button data-link="#/admin/analytics">Analytics</button>
    `;
    if (state.auth.userId && state.auth.role === "admin") {
      authButton.textContent = "Logout";
      authButton.dataset.link = "";
    } else {
      authButton.textContent = "Admin Login";
      authButton.dataset.link = "#/admin/login";
    }
  } else {
    if (brand) brand.dataset.link = "#/home";
    mainNav.innerHTML = `
      <button data-link="#/home">Home</button>
      <button data-link="#/search">Browse</button>
      <button data-link="#/cart">Cart</button>
      <button data-link="#/wishlist">Wishlist</button>
      <button data-link="#/library">Library</button>
      <button data-link="#/account/orders">Orders</button>
      <button data-link="#/account/profile">Profile</button>
      <button id="adminNavLink" data-link="#/admin/login">Admin Portal</button>
    `;
    const adminNavLink = document.getElementById("adminNavLink");
    if (adminNavLink) {
      adminNavLink.classList.toggle("hidden", Boolean(state.auth.userId));
    }
    if (!state.auth.userId) {
      authButton.textContent = "Login";
      authButton.dataset.link = "#/login";
    } else {
      const user = currentUser();
      authButton.textContent = user ? user.name.split(" ")[0] : "Account";
      authButton.dataset.link = "";
    }
  }
  updateActiveNav(currentPath);
}

function navigateFromDataLink(target) {
  const link = target.closest("[data-link]");
  if (!link) return;
  const path = link.dataset.link;
  if (!path) return;
  location.hash = path;
}

function getPublishedBooks() {
  return db.books.filter((b) => b.status === "published");
}

function createBookCard(book) {
  const tpl = document.getElementById("bookCardTemplate");
  const node = tpl.content.firstElementChild.cloneNode(true);
  node.querySelector("img").src = book.coverUrl;
  node.querySelector("img").alt = `Cover of ${book.title}`;
  node.querySelector("h3").textContent = book.title;
  node.querySelector(".card-author").textContent = book.author;
  node.querySelector(".card-price").textContent = inr(book.price);
  const stars = Math.round(book.averageRating);
  node.querySelector(".card-rating").innerHTML = `<span class="stars">${"★".repeat(stars)}${"☆".repeat(5 - stars)}</span> ${book.averageRating.toFixed(1)}`;
  node.querySelector(".detail-btn").onclick = () => setRoute("/book", { id: book.id });
  node.querySelector(".cart-btn").onclick = () => addToCart(book.id);
  node.querySelector(".wish-btn").onclick = () => toggleWishlist(book.id);
  return node;
}

function createSkeletonCards(count) {
  let html = "";
  for (let i = 0; i < count; i++) {
    html += `<article class="card">
      <div class="card-cover"><div class="skeleton" style="width:100%;height:100%;border-radius:0;"></div></div>
      <div class="card-body">
        <div class="skeleton" style="height:16px;width:85%;margin-bottom:8px;"></div>
        <div class="skeleton" style="height:12px;width:55%;margin-bottom:12px;"></div>
        <div class="skeleton" style="height:14px;width:40%;"></div>
      </div>
    </article>`;
  }
  return html;
}

function renderHome() {
  const featured = getPublishedBooks().filter((b) => b.featured);
  const newReleases = getPublishedBooks().filter((b) => b.newRelease);
  const bestsellers = getPublishedBooks().filter((b) => b.bestseller);

  ["featuredRow", "newReleasesRow", "bestsellersRow"].forEach((id) => {
    document.getElementById(id).innerHTML = createSkeletonCards(3);
  });

  setTimeout(() => {
    const pairs = [
      ["featuredRow", featured],
      ["newReleasesRow", newReleases],
      ["bestsellersRow", bestsellers],
    ];
    pairs.forEach(([id, items]) => {
      const row = document.getElementById(id);
      row.innerHTML = "";
      if (items.length === 0) {
        row.innerHTML = `<div class="empty-state"><p>No books in this category yet.</p></div>`;
      } else {
        items.forEach((book) => row.appendChild(createBookCard(book)));
      }
    });
  }, 300);
}

function applySearchFilters() {
  const q = (state.route.query.q || "").toLowerCase().trim();
  const genres = (state.route.query.genres || "").split(",").filter(Boolean);
  const maxPrice = Number(state.route.query.maxPrice || "1999") * 100;
  const author = state.route.query.author || "";
  const minRating = Number(state.route.query.minRating || "0");
  const sort = state.route.query.sort || "newest";

  let list = getPublishedBooks().filter((b) => {
    const matchesQ =
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.description.toLowerCase().includes(q);
    const matchesGenre = !genres.length || genres.every((g) => b.genres.includes(g));
    const matchesPrice = b.price <= maxPrice;
    const matchesAuthor = !author || b.author === author;
    const matchesRating = b.averageRating >= minRating;
    return matchesQ && matchesGenre && matchesPrice && matchesAuthor && matchesRating;
  });

  if (sort === "priceAsc") list.sort((a, b) => a.price - b.price);
  if (sort === "priceDesc") list.sort((a, b) => b.price - a.price);
  if (sort === "popular") list.sort((a, b) => b.popularity - a.popularity);
  if (sort === "newest") list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return list;
}

function renderSearch() {
  const genreBox = document.getElementById("genreFilterList");
  const authorSel = document.getElementById("authorFilter");
  const maxPriceInput = document.getElementById("priceRange");
  const maxPriceText = document.getElementById("priceRangeText");
  const currentGenres = (state.route.query.genres || "").split(",").filter(Boolean);

  genreBox.innerHTML = db.genres
    .map(
      (g) =>
        `<label><input type="checkbox" value="${g}" ${currentGenres.includes(g) ? "checked" : ""}/> ${g}</label>`,
    )
    .join("");
  const authors = [...new Set(getPublishedBooks().map((b) => b.author))];
  authorSel.innerHTML =
    `<option value="">All Authors</option>` +
    authors
      .map((a) => `<option ${state.route.query.author === a ? "selected" : ""} value="${a}">${a}</option>`)
      .join("");
  maxPriceInput.value = state.route.query.maxPrice || "1999";
  maxPriceText.textContent = `Up to ${inr(Number(maxPriceInput.value) * 100)}`;
  document.getElementById("ratingFilter").value = state.route.query.minRating || "0";
  document.getElementById("sortFilter").value = state.route.query.sort || "newest";

  const grid = document.getElementById("searchResultGrid");
  grid.innerHTML = createSkeletonCards(6);

  setTimeout(() => {
    const results = applySearchFilters();
    grid.innerHTML = "";
    results.forEach((book) => grid.appendChild(createBookCard(book)));
    if (!results.length) grid.innerHTML = `<div class="empty-state"><p>No books match your filters.</p><button class="btn subtle" onclick="setRoute('/search')">Clear filters</button></div>`;
  }, 280);
}

function addToCart(bookId) {
  const user = currentUser();
  if (user && hasPurchased(bookId, user.id)) {
    showAlert("You already own this book.", "error");
    return;
  }
  const cart = getActiveCart();
  if (!cart.includes(bookId)) {
    replaceActiveCart([...cart, bookId]);
    showAlert("Added to cart.");
  } else {
    showAlert("Already in cart.", "error");
  }
  renderCart();
}

function toggleWishlist(bookId) {
  if (!requireBuyerAuth()) return;
  const user = currentUser();
  if (!user.wishlist.includes(bookId)) {
    user.wishlist.push(bookId);
    showAlert("Added to wishlist.");
  } else {
    user.wishlist = user.wishlist.filter((id) => id !== bookId);
    showAlert("Removed from wishlist.");
  }
}

function renderBookDetail() {
  const id = state.route.query.id;
  const book = db.books.find((b) => b.id === id && b.status === "published");
  if (!book) {
    document.getElementById("bookDetailWrap").innerHTML = `<div class="empty-state"><p>Book not found.</p><button class="btn subtle" data-link="#/search">Back to Browse</button></div>`;
    return;
  }
  state.selectedBookId = id;
  const user = currentUser();
  const purchased = user ? hasPurchased(id, user.id) : false;
  document.getElementById("bookDetailWrap").innerHTML = `
    <div class="auth-grid" style="align-items: start;">
      <div style="overflow:hidden; border-radius: var(--radius-lg); border: 1px solid var(--border);">
        <img src="${book.coverUrl}" alt="Cover of ${book.title}" style="width:100%; height:auto; display:block; max-height:400px; object-fit:cover;" />
      </div>
      <div class="stack">
        <div>
          <p class="tiny" style="margin-bottom: var(--space-2);">${book.genres.join(" / ")}</p>
          <h2 style="margin-bottom: var(--space-2);">${book.title}</h2>
          <p class="muted" style="font-size: 0.9375rem;">by ${book.author}</p>
        </div>
        <p style="line-height: 1.7; color: var(--text-secondary);">${book.description}</p>
        <div style="display:flex; gap: var(--space-6); align-items:center; flex-wrap:wrap;">
          <span style="font-size: 1.5rem; font-weight: 800; letter-spacing: -0.02em;">${inr(book.price)}</span>
          <span class="tiny" style="color: var(--accent);">${"★".repeat(Math.round(book.averageRating))} ${book.averageRating.toFixed(1)} (${book.totalReviews} reviews)</span>
        </div>
        <div class="inline" style="margin-top: var(--space-2);">
          <button class="btn accent lg" id="detailBuyBtn">${purchased ? "Go to Library" : "Buy Now"}</button>
          <button class="btn subtle" id="detailCartBtn" ${purchased ? 'style="display:none"' : ""}>Add to Cart</button>
          <button class="btn ghost" id="detailWishlistBtn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            Wishlist
          </button>
        </div>
      </div>
    </div>`;
  document.getElementById("detailWishlistBtn").onclick = () => toggleWishlist(book.id);
  document.getElementById("detailCartBtn").onclick = () => addToCart(book.id);
  document.getElementById("detailBuyBtn").onclick = () => {
    if (purchased) setRoute("/library");
    else {
      addToCart(book.id);
      setRoute("/checkout");
    }
  };
  const previews = document.getElementById("previewPages");
  previews.innerHTML = "";
  for (let i = 1; i <= 10; i += 1) {
    previews.innerHTML += `<div class="preview-page">Page ${i}</div>`;
  }
  renderReviews(book.id);
}

function renderReviews(bookId) {
  const list = document.getElementById("reviewList");
  const rows = db.reviews.filter((r) => r.bookId === bookId);
  if (!rows.length) {
    list.innerHTML = `<p class="tiny" style="text-align:center; padding: var(--space-6) 0;">No reviews yet. Be the first to review!</p>`;
  } else {
    list.innerHTML = rows
      .map((r) => {
        const u = db.users.find((x) => x.id === r.userId);
        const mine = r.userId === state.auth.userId;
        return `<article class="panel" style="margin-bottom: var(--space-3);">
          <div class="avatar-line" style="margin-bottom: var(--space-3);">
            <img src="${u?.avatar || "https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=80&q=80"}" alt="${u ? u.name : "Reviewer"}" />
            <div>
              <p style="font-weight: 600; font-size: 0.875rem;">${u ? u.name : "Buyer"}</p>
              <p class="tiny" style="margin:0;">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)} • ${r.createdAt}</p>
            </div>
          </div>
          <p style="font-size: 0.9375rem; color: var(--text-secondary); line-height: 1.6;">${r.comment || "No comment"}</p>
          ${mine ? `<div class="inline" style="margin-top: var(--space-3);">
            <button class="btn ghost sm" onclick="window.mockEditReview('${r.id}')">Edit</button>
            <button class="btn ghost sm" style="color: var(--danger);" onclick="window.mockDeleteReview('${r.id}')">Delete</button>
          </div>` : ""}
        </article>`;
      })
      .join("");
  }
}

window.mockEditReview = (reviewId) => {
  const row = db.reviews.find((r) => r.id === reviewId);
  if (!row) return;
  state.editingReviewId = reviewId;
  document.getElementById("reviewRating").value = String(row.rating);
  document.getElementById("reviewComment").value = row.comment || "";
};

window.mockDeleteReview = (reviewId) => {
  const row = db.reviews.find((r) => r.id === reviewId);
  if (!row || row.userId !== state.auth.userId) return;
  db.reviews = db.reviews.filter((r) => r.id !== reviewId);
  state.editingReviewId = null;
  renderReviews(state.selectedBookId);
  showAlert("Review deleted.");
};

function renderCart() {
  const wrap = document.getElementById("cartList");
  const summary = document.getElementById("cartSummary");
  const countEl = document.getElementById("cartCount");
  const ids = getActiveCart();
  const books = ids.map((id) => db.books.find((b) => b.id === id)).filter(Boolean);
  const total = books.reduce((sum, b) => sum + b.price, 0);

  if (!books.length) {
    wrap.innerHTML = `<div class="empty-state cart-empty"><p>Your cart is empty.</p><button class="btn accent" data-link="#/search">Browse Books</button></div>`;
    summary.classList.add("hidden");
    countEl.textContent = "";
  } else {
    countEl.textContent = `${books.length} item${books.length > 1 ? "s" : ""} in your cart`;
    wrap.innerHTML = books
      .map(
        (b) => `<article class="cart-item">
          <img class="cart-item-cover" src="${b.coverUrl}" alt="${b.title}" />
          <div class="cart-item-info">
            <h3>${b.title}</h3>
            <p class="tiny">${b.author}</p>
            <button type="button" class="cart-item-remove" onclick="window.mockRemoveCart('${b.id}')">Remove</button>
          </div>
          <div class="cart-item-price">${inr(b.price)}</div>
        </article>`,
      )
      .join("");
    summary.classList.remove("hidden");
    document.getElementById("cartSubtotal").textContent = inr(total);
    document.getElementById("cartTotal").textContent = inr(total);
  }
}

window.mockRemoveCart = (bookId) => {
  replaceActiveCart(getActiveCart().filter((x) => x !== bookId));
  renderCart();
};

function renderWishlist() {
  if (!requireBuyerAuth()) return;
  const user = currentUser();
  const grid = document.getElementById("wishlistGrid");
  const books = user.wishlist
    .map((id) => db.books.find((b) => b.id === id && b.status === "published"))
    .filter(Boolean);
  if (!books.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;"><p>Your wishlist is empty.</p><button class="btn accent" data-link="#/search">Browse Books</button></div>`;
    return;
  }
  grid.innerHTML = "";
  books.forEach((book) => {
    const card = createBookCard(book);
    grid.appendChild(card);
  });
}

function createRazorpayOrder(bookIds) {
  const books = bookIds.map((id) => db.books.find((b) => b.id === id)).filter(Boolean);
  const amount = books.reduce((sum, b) => sum + b.price, 0);
  state.checkout = {
    razorpayOrderId: `order_${uid("rzp")}`,
    amount,
    currency: "INR",
    keyId: "rzp_test_mock_key",
    bookIds,
  };
  return state.checkout;
}

function openRazorpayModal() {
  document.getElementById("razorpayModal").classList.remove("hidden");
}

function closeRazorpayModal() {
  document.getElementById("razorpayModal").classList.add("hidden");
}

function webhookFulfillPayment(orderPacket) {
  const paymentId = `pay_${uid("ok")}`;
  const order = {
    id: `ord_${uid("new")}`,
    userId: state.auth.userId,
    books: orderPacket.bookIds.map((id) => ({ bookId: id, downloadCount: 0, downloadLimit: 5 })),
    razorpayOrderId: orderPacket.razorpayOrderId,
    razorpayPaymentId: paymentId,
    totalAmount: orderPacket.amount,
    status: "paid",
    createdAt: new Date().toISOString().slice(0, 10),
  };
  db.orders.unshift(order);
  replaceActiveCart([]);
  showAlert("Payment successful! Books added to your library.", "success");
  renderRoute();
}

function renderCheckout() {
  const ids = getActiveCart();
  const status = document.getElementById("checkoutState");
  if (!ids.length) status.textContent = "Your cart is empty. Add books to proceed.";
  else {
    const books = ids.map((id) => db.books.find((b) => b.id === id)).filter(Boolean);
    const total = books.reduce((sum, b) => sum + b.price, 0);
    status.textContent = `${ids.length} book${ids.length > 1 ? "s" : ""} • Total: ${inr(total)}`;
  }
}

function renderLibrary() {
  if (!requireBuyerAuth()) return;
  const wrap = document.getElementById("libraryList");
  const orders = db.orders.filter((o) => o.userId === state.auth.userId && o.status === "paid");
  const rows = orders.flatMap((o) =>
    o.books.map((entry) => ({
      orderId: o.id,
      ...entry,
      book: db.books.find((b) => b.id === entry.bookId),
    })),
  );
  if (!rows.length) {
    wrap.innerHTML = `<div class="empty-state"><p>No purchased books yet.</p><button class="btn accent" data-link="#/search">Browse Books</button></div>`;
    return;
  }
  wrap.innerHTML = rows
    .map(
      (row) => `<article class="panel" style="margin-bottom: var(--space-3);">
      <div class="library-item">
        <img src="${row.book?.coverUrl || ""}" alt="${row.book?.title || "Book"}" />
        <div>
          <h3 style="font-size: 0.9375rem; margin-bottom: 2px;">${row.book ? row.book.title : row.bookId}</h3>
          <p class="tiny">${row.downloadCount} of ${row.downloadLimit} downloads used</p>
        </div>
        <button class="btn accent sm" onclick="window.mockDownload('${row.orderId}','${row.bookId}')">Download</button>
      </div>
    </article>`,
    )
    .join("");
}

window.mockDownload = (orderId, bookId) => {
  if (!requireBuyerAuth()) return;
  const order = db.orders.find((o) => o.id === orderId);
  if (!order || order.userId !== state.auth.userId) {
    showAlert("403: Order does not belong to you.", "error");
    return;
  }
  const line = order.books.find((b) => b.bookId === bookId);
  if (!line) {
    showAlert("403: Book not in this order.", "error");
    return;
  }
  if (line.downloadCount >= line.downloadLimit) {
    showAlert("Download limit reached. Contact support.", "error");
    return;
  }
  line.downloadCount += 1;
  showAlert("Download started.");
  renderLibrary();
};

function renderOrders() {
  if (!requireBuyerAuth()) return;
  const list = document.getElementById("ordersList");
  const rows = db.orders.filter((o) => o.userId === state.auth.userId);
  if (!rows.length) {
    list.innerHTML = `<div class="empty-state"><p>No orders yet.</p></div>`;
    return;
  }
  list.innerHTML = rows
    .map((o) => {
      const names = o.books
        .map((x) => db.books.find((b) => b.id === x.bookId))
        .filter(Boolean)
        .map((b) => b.title)
        .join(", ");
      return `<article class="panel" style="margin-bottom: var(--space-3);">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap: var(--space-4); flex-wrap:wrap;">
          <div>
            <p style="font-weight: 600; margin-bottom: 4px;">${o.id}</p>
            <p class="tiny">${o.createdAt} • ${names}</p>
          </div>
          <div style="text-align:right;">
            <span class="pill ${o.status}">${o.status}</span>
            <p style="font-weight: 700; margin-top: 4px;">${inr(o.totalAmount)}</p>
          </div>
        </div>
      </article>`;
    })
    .join("");
}

function renderProfile() {
  if (!requireBuyerAuth()) return;
  const user = currentUser();

  document.getElementById("profileName").value = user.name;
  document.getElementById("profileAvatar").value = user.avatar || "";

  document.getElementById("profileDisplayName").textContent = user.name;
  document.getElementById("profileEmail").textContent = user.email;
  document.getElementById("profileRole").textContent = user.role === "admin" ? "Admin" : "Buyer";

  const joined = new Date(user.createdAt);
  document.getElementById("profileJoined").textContent = joined.toLocaleDateString("en-US", { month: "short", year: "numeric" });

  const verifiedBadge = document.getElementById("profileVerifiedBadge");
  if (user.isVerified) verifiedBadge.classList.remove("hidden");
  else verifiedBadge.classList.add("hidden");

  const avatarImg = document.getElementById("profileAvatarPreview");
  const avatarFallback = document.getElementById("profileAvatarFallback");
  const avatarMini = document.getElementById("profileAvatarMini");
  if (user.avatar) {
    avatarImg.src = user.avatar;
    avatarImg.classList.remove("hidden-avatar");
    avatarFallback.classList.add("hidden-avatar");
    avatarMini.src = user.avatar;
    avatarMini.classList.remove("hidden-avatar");
  } else {
    avatarImg.classList.add("hidden-avatar");
    avatarFallback.classList.remove("hidden-avatar");
    avatarFallback.textContent = user.name.charAt(0).toUpperCase();
    avatarMini.classList.add("hidden-avatar");
  }

  const userOrders = db.orders.filter((o) => o.userId === user.id && o.status === "paid");
  const bookCount = userOrders.reduce((sum, o) => sum + o.books.length, 0);
  const totalSpent = userOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const reviewCount = db.reviews.filter((r) => r.userId === user.id).length;
  const wishlistCount = (user.wishlist || []).length;

  document.getElementById("statBooks").textContent = bookCount;
  document.getElementById("statReviews").textContent = reviewCount;
  document.getElementById("statWishlist").textContent = wishlistCount;
  document.getElementById("statSpent").textContent = "₹" + (totalSpent / 100).toLocaleString("en-IN");
}

function renderAdminDashboard() {
  if (!requireAdminAuth()) return;
  const metricWrap = document.getElementById("adminMetricCards");
  const publishedCount = db.books.filter((b) => b.status === "published").length;
  const totalOrders = db.orders.length;
  const totalRevenue = db.orders.filter((o) => o.status === "paid").reduce((s, o) => s + o.totalAmount, 0);
  const totalUsers = db.users.filter((u) => u.role === "buyer").length;
  metricWrap.innerHTML = [
    ["Total Revenue", inr(totalRevenue), "var(--success)"],
    ["Total Orders", String(totalOrders), "var(--accent)"],
    ["Active Users", String(totalUsers), "var(--focus)"],
    ["Published Books", String(publishedCount), "var(--text-secondary)"],
  ]
    .map(
      (m) => `<article class="metric">
        <p class="tiny">${m[0]}</p>
        <strong style="color: ${m[2]};">${m[1]}</strong>
      </article>`,
    )
    .join("");
  renderRevenueTrend(state.admin.trendMode);
  const top = topBooksByRevenue().slice(0, 5);
  document.getElementById("topBooksList").innerHTML = top.length
    ? top
        .map(
          (row, i) =>
            `<div style="display:flex; justify-content:space-between; align-items:center; padding: var(--space-3) 0; border-bottom: 1px solid var(--border);"><span class="tiny">${i + 1}. ${row.title}</span><span style="font-weight:600;">${inr(row.revenue)}</span></div>`,
        )
        .join("")
    : `<p class="tiny">No sales data.</p>`;
}

function topBooksByRevenue() {
  const map = {};
  db.orders
    .filter((o) => o.status === "paid")
    .forEach((o) => {
      o.books.forEach((line) => {
        const book = db.books.find((b) => b.id === line.bookId);
        if (!book) return;
        map[book.id] = (map[book.id] || 0) + book.price;
      });
    });
  return Object.entries(map)
    .map(([bookId, revenue]) => ({ title: db.books.find((b) => b.id === bookId)?.title || bookId, revenue }))
    .sort((a, b) => b.revenue - a.revenue);
}

function renderBars(targetId, rows) {
  const el = document.getElementById(targetId);
  if (!rows.length) {
    el.innerHTML = `<p class="tiny">No data available.</p>`;
    return;
  }
  const max = Math.max(...rows.map((x) => x.value), 1);
  el.innerHTML = rows
    .map(
      (r) => `<div class="chart-row">
      <span class="tiny" style="text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">${r.label}</span>
      <div class="bar"><span style="width:${(r.value / max) * 100}%;"></span></div>
      <span class="tiny" style="font-weight:600; white-space:nowrap;">${r.display || r.value}</span>
    </div>`,
    )
    .join("");
}

function revenueByDateBucket(mode) {
  const rows = {};
  db.orders
    .filter((o) => o.status === "paid")
    .forEach((o) => {
      const d = new Date(o.createdAt);
      let key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      if (mode === "monthly") key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (mode === "yearly") key = `${d.getFullYear()}`;
      rows[key] = (rows[key] || 0) + o.totalAmount;
    });
  return Object.entries(rows).map(([label, value]) => ({ label, value, display: inr(value) }));
}

function renderRevenueTrend(mode) {
  state.admin.trendMode = mode;
  renderBars("revenueTrendBars", revenueByDateBucket(mode));
}

function renderAdminBooks() {
  if (!requireAdminAuth()) return;
  const holder = document.getElementById("adminBookList");
  holder.innerHTML = db.books
    .map(
      (b) => `<article class="panel" style="margin-bottom: var(--space-3);">
      <div style="display:flex; justify-content:space-between; align-items:center; gap: var(--space-4); flex-wrap:wrap;">
        <div>
          <h3 style="font-size: 0.9375rem; margin-bottom: 2px;">${b.title}</h3>
          <p class="tiny">${b.author} • ${inr(b.price)} • <span class="pill ${b.status === "published" ? "paid" : b.status === "draft" ? "pending" : "failed"}">${b.status}</span></p>
        </div>
        <div class="inline">
          <button class="btn ghost sm" onclick="window.mockEditBook('${b.id}')">Edit</button>
          <button class="btn ghost sm" onclick="window.mockToggleStatus('${b.id}')">Toggle</button>
          <button class="btn ghost sm" style="color:var(--danger);" onclick="window.mockArchive('${b.id}')">Archive</button>
        </div>
      </div>
    </article>`,
    )
    .join("");
  renderGenreManager();
  document.getElementById("bookUploadState").textContent = state.admin.generatedPutUrl
    ? `Upload URL active: ${state.admin.generatedPutUrl.slice(0, 50)}...`
    : "";
}

window.mockEditBook = (bookId) => {
  const b = db.books.find((x) => x.id === bookId);
  if (!b) return;
  state.admin.editingBookId = bookId;
  document.getElementById("bookTitle").value = b.title;
  document.getElementById("bookAuthor").value = b.author;
  document.getElementById("bookDescription").value = b.description;
  document.getElementById("bookPrice").value = b.price;
  document.getElementById("bookGenres").value = b.genres.join(",");
  document.getElementById("bookCoverUrl").value = b.coverUrl;
  document.getElementById("bookPdfKey").value = b.r2Key;
  showAlert("Editing: " + b.title);
};

window.mockToggleStatus = (bookId) => {
  const b = db.books.find((x) => x.id === bookId);
  if (!b) return;
  if (b.status === "draft") b.status = "published";
  else if (b.status === "published") b.status = "archived";
  else b.status = "draft";
  renderAdminBooks();
  showAlert(`Status changed to: ${b.status}`);
};

window.mockArchive = (bookId) => {
  const b = db.books.find((x) => x.id === bookId);
  if (!b) return;
  b.status = "archived";
  renderAdminBooks();
  showAlert("Book archived.");
};

function renderGenreManager() {
  const list = document.getElementById("genreManagerList");
  list.innerHTML = db.genres
    .map(
      (g) => `<div style="display:flex; justify-content:space-between; align-items:center; padding: var(--space-2) 0; border-bottom: 1px solid var(--border);">
    <span class="tag">${g}</span>
    <div class="inline">
      <button class="btn ghost sm" onclick="window.mockRenameGenre('${g}')">Rename</button>
      <button class="btn ghost sm" style="color:var(--danger);" onclick="window.mockDeleteGenre('${g}')">Delete</button>
    </div>
  </div>`,
    )
    .join("");
}

window.mockRenameGenre = (oldGenre) => {
  const next = prompt("Rename genre", oldGenre);
  if (!next || next === oldGenre) return;
  db.genres = db.genres.map((g) => (g === oldGenre ? next : g));
  db.books.forEach((b) => {
    b.genres = b.genres.map((g) => (g === oldGenre ? next : g));
  });
  renderAdminBooks();
};

window.mockDeleteGenre = (genre) => {
  db.genres = db.genres.filter((g) => g !== genre);
  db.books.forEach((b) => {
    b.genres = b.genres.filter((g) => g !== genre);
  });
  renderAdminBooks();
};

function generateMockPutUrl(pdfKey) {
  const exp = Math.floor(Date.now() / 1000) + 900;
  return `https://r2.mock/upload/${encodeURIComponent(pdfKey)}?expires=${exp}&signature=mock`;
}

function renderAdminOrders() {
  if (!requireAdminAuth()) return;
  const wrap = document.getElementById("adminOrderList");
  const query = state.route.query;
  const start = query.start ? new Date(query.start) : null;
  const end = query.end ? new Date(query.end) : null;
  const status = query.status || "";
  let rows = [...db.orders];
  if (start) rows = rows.filter((o) => new Date(o.createdAt) >= start);
  if (end) rows = rows.filter((o) => new Date(o.createdAt) <= end);
  if (status) rows = rows.filter((o) => o.status === status);
  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  state.admin.orderPage = Math.min(Math.max(1, state.admin.orderPage), totalPages);
  const pageRows = rows.slice((state.admin.orderPage - 1) * pageSize, state.admin.orderPage * pageSize);
  wrap.innerHTML = `
    <div class="panel" style="overflow:auto;">
      <table>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Buyer</th>
            <th>Books</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${pageRows
            .map((o) => {
              const buyer = db.users.find((u) => u.id === o.userId);
              const names = o.books
                .map((line) => db.books.find((b) => b.id === line.bookId)?.title || line.bookId)
                .join(", ");
              return `<tr>
                <td><span style="font-weight:500;">${o.id}</span></td>
                <td>${buyer?.name || "Unknown"}<br/><span class="tiny">${buyer?.email || ""}</span></td>
                <td class="tiny">${names}</td>
                <td style="font-weight:600;">${inr(o.totalAmount)}</td>
                <td><span class="pill ${o.status}">${o.status}</span></td>
                <td class="tiny">${o.createdAt}</td>
                <td><button class="btn ghost sm" onclick="window.mockOpenOrder('${o.id}')">View</button></td>
              </tr>`;
            })
            .join("")}
        </tbody>
      </table>
      <div class="inline" style="margin-top: var(--space-5); justify-content: center;">
        <button class="btn ghost sm" onclick="window.mockOrderPage(-1)" ${state.admin.orderPage <= 1 ? "disabled" : ""}>Previous</button>
        <span class="tiny" style="font-weight:500;">Page ${state.admin.orderPage} of ${totalPages}</span>
        <button class="btn ghost sm" onclick="window.mockOrderPage(1)" ${state.admin.orderPage >= totalPages ? "disabled" : ""}>Next</button>
      </div>
    </div>`;
}

window.mockOrderPage = (delta) => {
  state.admin.orderPage += delta;
  renderAdminOrders();
};

window.mockOpenOrder = (orderId) => {
  const o = db.orders.find((x) => x.id === orderId);
  if (!o) return;
  const buyer = db.users.find((u) => u.id === o.userId);
  document.getElementById("adminOrderDetail").classList.remove("hidden");
  document.getElementById("adminOrderDetail").innerHTML = `
    <h3 style="margin-bottom: var(--space-4);">Order Detail</h3>
    <div class="stack-sm">
      <p><span class="tiny">Order ID:</span> <strong>${o.id}</strong></p>
      <p><span class="tiny">Buyer:</span> ${buyer?.name || ""} (${buyer?.email || ""})</p>
      <p><span class="tiny">Payment ID:</span> ${o.razorpayPaymentId || "—"}</p>
      <p><span class="tiny">Status:</span> <span class="pill ${o.status}">${o.status}</span></p>
    </div>
    <div style="margin-top: var(--space-5); padding-top: var(--space-4); border-top: 1px solid var(--border);">
      <p class="tiny" style="font-weight:600; margin-bottom: var(--space-3);">Books in order:</p>
      ${o.books
        .map(
          (b) =>
            `<p class="tiny" style="margin-bottom: var(--space-2);">${db.books.find((x) => x.id === b.bookId)?.title || b.bookId} — ${b.downloadCount}/${b.downloadLimit} downloads</p>`,
        )
        .join("")}
    </div>`;
};

function renderAdminUsers() {
  if (!requireAdminAuth()) return;
  const users = db.users.filter((u) => u.role === "buyer");
  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(users.length / pageSize));
  state.admin.userPage = Math.min(Math.max(1, state.admin.userPage), totalPages);
  const pageRows = users.slice((state.admin.userPage - 1) * pageSize, state.admin.userPage * pageSize);
  const wrap = document.getElementById("adminUserList");
  wrap.innerHTML = `
    <div class="panel" style="overflow:auto;">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Joined</th>
            <th>Orders</th>
            <th>Spent</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${pageRows
            .map((u) => {
              const orders = db.orders.filter((o) => o.userId === u.id);
              const spent = orders.filter((o) => o.status === "paid").reduce((sum, o) => sum + o.totalAmount, 0);
              return `<tr>
                <td style="font-weight:500;">${u.name}</td>
                <td class="tiny">${u.email}</td>
                <td class="tiny">${u.createdAt}</td>
                <td>${orders.length}</td>
                <td style="font-weight:600;">${inr(spent)}</td>
                <td><span class="pill ${u.isBlocked ? "failed" : "paid"}">${u.isBlocked ? "blocked" : "active"}</span></td>
                <td>
                  <div class="inline">
                    <button class="btn ghost sm" onclick="window.mockToggleBlock('${u.id}')">${u.isBlocked ? "Unblock" : "Block"}</button>
                    <button class="btn ghost sm" onclick="window.mockUserHistory('${u.id}')">History</button>
                  </div>
                </td>
              </tr>`;
            })
            .join("")}
        </tbody>
      </table>
      <div class="inline" style="margin-top: var(--space-5); justify-content: center;">
        <button class="btn ghost sm" onclick="window.mockUserPage(-1)" ${state.admin.userPage <= 1 ? "disabled" : ""}>Previous</button>
        <span class="tiny" style="font-weight:500;">Page ${state.admin.userPage} of ${totalPages}</span>
        <button class="btn ghost sm" onclick="window.mockUserPage(1)" ${state.admin.userPage >= totalPages ? "disabled" : ""}>Next</button>
      </div>
    </div>`;
}

window.mockUserPage = (delta) => {
  state.admin.userPage += delta;
  renderAdminUsers();
};

window.mockToggleBlock = (userId) => {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return;
  user.isBlocked = !user.isBlocked;
  renderAdminUsers();
  showAlert(`User ${user.isBlocked ? "blocked" : "unblocked"}.`);
};

window.mockUserHistory = (userId) => {
  const user = db.users.find((u) => u.id === userId);
  const orders = db.orders.filter((o) => o.userId === userId);
  const holder = document.getElementById("adminUserHistory");
  holder.classList.remove("hidden");
  holder.innerHTML = `
    <h3 style="margin-bottom: var(--space-4);">${user?.name || "User"} — Purchase History</h3>
    ${orders.length
      ? orders
          .map(
            (o) =>
              `<div style="display:flex; justify-content:space-between; padding: var(--space-3) 0; border-bottom: 1px solid var(--border);">
                <span class="tiny">${o.id} • ${o.createdAt}</span>
                <span style="font-weight:600;">${inr(o.totalAmount)} <span class="pill ${o.status}">${o.status}</span></span>
              </div>`,
          )
          .join("")
      : `<p class="tiny">No orders found.</p>`}`;
};

function filteredOrdersByRange(start, end) {
  let list = db.orders.filter((o) => o.status === "paid");
  if (start) list = list.filter((o) => new Date(o.createdAt) >= new Date(start));
  if (end) list = list.filter((o) => new Date(o.createdAt) <= new Date(end));
  return list;
}

function renderAdminAnalytics() {
  if (!requireAdminAuth()) return;
  const start = state.route.query.aStart || "";
  const end = state.route.query.aEnd || "";
  const orders = filteredOrdersByRange(start, end);
  const genreMap = {};
  const bookMap = {};
  const trend = {};
  orders.forEach((o) => {
    o.books.forEach((line) => {
      const book = db.books.find((b) => b.id === line.bookId);
      if (!book) return;
      bookMap[book.title] = (bookMap[book.title] || 0) + book.price;
      book.genres.forEach((g) => {
        genreMap[g] = (genreMap[g] || 0) + book.price;
      });
    });
    trend[o.createdAt] = (trend[o.createdAt] || 0) + o.books.length;
  });
  renderBars(
    "genreRevenueChart",
    Object.entries(genreMap).map(([label, value]) => ({ label, value, display: inr(value) })),
  );
  renderBars(
    "bookRevenueChart",
    Object.entries(bookMap).map(([label, value]) => ({ label, value, display: inr(value) })),
  );
  renderBars(
    "salesTrendChart",
    Object.entries(trend).map(([label, value]) => ({ label, value, display: `${value} sales` })),
  );
}

function showScreen(path) {
  Object.values(screens).forEach((id) => document.getElementById(id).classList.add("hidden"));
  const screenId = screens[path] || screens["/home"];
  document.getElementById(screenId).classList.remove("hidden");
  updateActiveNav(path);
}

function updateActiveNav(path) {
  document.querySelectorAll(".header-nav button[data-link]").forEach((btn) => {
    const href = (btn.dataset.link || "").replace("#", "");
    const isActive = path === href || (href !== "/home" && href !== "/admin/dashboard" && path.startsWith(href));
    btn.classList.toggle("active", isActive);
  });
}

function renderRoute() {
  state.route = parseHashRoute();
  if (!screens[state.route.path]) {
    setRoute("/home");
    return;
  }
  renderHeader();
  showScreen(state.route.path);
  renderAlert();
  if (state.route.path === "/home") renderHome();
  if (state.route.path === "/search") renderSearch();
  if (state.route.path === "/book") renderBookDetail();
  if (state.route.path === "/cart") renderCart();
  if (state.route.path === "/wishlist") renderWishlist();
  if (state.route.path === "/checkout") renderCheckout();
  if (state.route.path === "/library") renderLibrary();
  if (state.route.path === "/account/orders") renderOrders();
  if (state.route.path === "/account/profile") renderProfile();
  if (state.route.path === "/admin/dashboard") renderAdminDashboard();
  if (state.route.path === "/admin/books") renderAdminBooks();
  if (state.route.path === "/admin/orders") renderAdminOrders();
  if (state.route.path === "/admin/users") renderAdminUsers();
  if (state.route.path === "/admin/analytics") renderAdminAnalytics();
}

function wireEvents() {
  document.addEventListener("click", (e) => {
    navigateFromDataLink(e.target);
  });

  // Search toggle
  document.getElementById("searchToggle").addEventListener("click", () => {
    const bar = document.getElementById("globalSearchBar");
    bar.classList.toggle("open");
    if (bar.classList.contains("open")) {
      document.getElementById("globalSearchInput").focus();
    }
  });

  // Mobile menu toggle
  document.getElementById("mobileMenuToggle").addEventListener("click", () => {
    document.getElementById("mainNav").classList.toggle("open");
  });

  // Close mobile nav on route change
  window.addEventListener("hashchange", () => {
    document.getElementById("mainNav").classList.remove("open");
    document.getElementById("globalSearchBar").classList.remove("open");
  });

  // Auth button
  document.getElementById("authButton").addEventListener("click", () => {
    if (!state.auth.userId) return;
    if (state.auth.googleSignedIn) showAlert("Signed out from Google.");
    logoutSession();
    showAlert("Logged out successfully.");
    setRoute("/login");
  });

  // Theme toggle
  document.getElementById("themeToggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    document.body.classList.toggle("light", state.theme === "light");
  });

  // Global search
  document.getElementById("globalSearchSubmit").addEventListener("click", () => {
    const q = document.getElementById("globalSearchInput").value.trim();
    if (q) setRoute("/search", encodeQuery({ q, maxPrice: "1999", sort: "newest", minRating: "0" }));
  });

  document.getElementById("globalSearchInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      document.getElementById("globalSearchSubmit").click();
    }
  });

  // Price range
  document.getElementById("priceRange").addEventListener("input", (e) => {
    document.getElementById("priceRangeText").textContent = `Up to ${inr(Number(e.target.value) * 100)}`;
  });

  // Filter form
  document.getElementById("filterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const genres = [...document.querySelectorAll("#genreFilterList input:checked")]
      .map((x) => x.value)
      .join(",");
    const query = encodeQuery({
      q: state.route.query.q || "",
      genres,
      maxPrice: document.getElementById("priceRange").value,
      author: document.getElementById("authorFilter").value,
      minRating: document.getElementById("ratingFilter").value,
      sort: document.getElementById("sortFilter").value,
    });
    setRoute("/search", query);
  });

  // Review form
  document.getElementById("reviewForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const err = document.getElementById("reviewInlineError");
    err.textContent = "";
    if (!requireBuyerAuth()) return;
    const user = currentUser();
    if (!hasPurchased(state.selectedBookId, user.id)) {
      err.textContent = "Only purchasers can leave a review.";
      return;
    }
    const existing = db.reviews.find((r) => r.bookId === state.selectedBookId && r.userId === user.id);
    const rating = Number(document.getElementById("reviewRating").value);
    const comment = document.getElementById("reviewComment").value.trim();
    if (existing && !state.editingReviewId) {
      err.textContent = "You have already reviewed this book.";
      return;
    }
    if (state.editingReviewId) {
      const row = db.reviews.find((r) => r.id === state.editingReviewId);
      row.rating = rating;
      row.comment = comment;
      state.editingReviewId = null;
      showAlert("Review updated.");
    } else {
      db.reviews.push({
        id: uid("rv"),
        bookId: state.selectedBookId,
        userId: user.id,
        rating,
        comment,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      showAlert("Review submitted.");
    }
    document.getElementById("reviewComment").value = "";
    renderReviews(state.selectedBookId);
  });

  // Cart & Checkout
  document.getElementById("checkoutButton").addEventListener("click", () => setRoute("/checkout"));
  document.getElementById("buyNowButton").addEventListener("click", () => {
    if (!requireBuyerAuth()) return;
    const ids = getActiveCart();
    if (!ids.length) {
      showAlert("Cart is empty.", "error");
      return;
    }
    const packet = createRazorpayOrder(ids);
    state.paymentPendingOrder = packet;
    document.getElementById("checkoutState").textContent =
      `Order: ${packet.razorpayOrderId} • ${inr(packet.amount)}`;
    openRazorpayModal();
  });

  document.getElementById("razorpayCancelButton").addEventListener("click", closeRazorpayModal);
  document.getElementById("razorpayPayButton").addEventListener("click", () => {
    closeRazorpayModal();
    if (!state.paymentPendingOrder) return;
    setRoute("/orders/success");
    setTimeout(() => webhookFulfillPayment(state.paymentPendingOrder), 400);
  });

  // Signup
  document.getElementById("signupForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const err = document.getElementById("signupInlineError");
    err.textContent = "";
    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const pwd = document.getElementById("signupPassword").value;
    if (!validatePassword(pwd)) {
      err.textContent = "Password must be 8+ chars with at least one number.";
      return;
    }
    if (db.users.some((u) => u.email === email)) {
      err.textContent = "This email is already registered.";
      return;
    }
    db.users.push({
      id: uid("u"),
      name,
      email,
      password: pwd,
      role: "buyer",
      isVerified: false,
      isBlocked: false,
      avatar: "",
      wishlist: [],
      createdAt: new Date().toISOString().slice(0, 10),
    });
    showAlert("Account created! Check your email to verify.");
  });

  document.getElementById("verifyEmailButton").addEventListener("click", () => {
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const user = db.users.find((u) => u.email === email);
    if (!user) return showAlert("Register first.", "error");
    user.isVerified = true;
    showAlert("Email verified successfully.");
  });

  document.getElementById("googleOneTapButton").addEventListener("click", () => {
    let user = db.users.find((u) => u.email === "googlebuyer@mail.com");
    if (!user) {
      user = {
        id: uid("u"),
        name: "Google Buyer",
        email: "googlebuyer@mail.com",
        password: "",
        role: "buyer",
        isVerified: true,
        isBlocked: false,
        avatar: "",
        wishlist: [],
        createdAt: new Date().toISOString().slice(0, 10),
      };
      db.users.push(user);
    }
    loginSession(user, true);
    showAlert("Signed in with Google.");
    setRoute("/home");
  });

  // Login
  document.getElementById("loginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const err = document.getElementById("loginInlineError");
    err.textContent = "";
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const pwd = document.getElementById("loginPassword").value;
    const user = db.users.find((u) => u.email === email && u.role === "buyer");
    if (!user || user.password !== pwd) {
      err.textContent = "Invalid email or password.";
      return;
    }
    if (user.isBlocked) {
      err.textContent = "This account has been suspended.";
      return;
    }
    if (!user.isVerified) {
      err.textContent = "Please verify your email first.";
      return;
    }
    loginSession(user, false);
    setRoute("/home");
  });

  // Profile
  document.getElementById("profileForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const err = document.getElementById("profileInlineError");
    err.textContent = "";
    if (!requireBuyerAuth()) return;
    const user = currentUser();
    user.name = document.getElementById("profileName").value.trim();
    user.avatar = document.getElementById("profileAvatar").value.trim();
    showAlert("Profile updated.");
    renderHeader();
    renderProfile();
  });

  document.getElementById("profileAvatar").addEventListener("input", (e) => {
    const url = e.target.value.trim();
    const mini = document.getElementById("profileAvatarMini");
    if (url) {
      mini.src = url;
      mini.classList.remove("hidden-avatar");
    } else {
      mini.classList.add("hidden-avatar");
    }
  });

  document.getElementById("passwordForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const err = document.getElementById("passwordInlineError");
    err.textContent = "";
    if (!requireBuyerAuth()) return;
    const user = currentUser();
    const current = document.getElementById("currentPassword").value;
    const next = document.getElementById("newPassword").value;
    if (user.password !== current) {
      err.textContent = "Current password is incorrect.";
      return;
    }
    if (!validatePassword(next)) {
      err.textContent = "New password must be 8+ chars with at least one number.";
      return;
    }
    user.password = next;
    showAlert("Password changed successfully.");
  });

  // Admin login
  document.getElementById("adminLoginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const err = document.getElementById("adminLoginInlineError");
    err.textContent = "";
    const email = document.getElementById("adminEmail").value.trim().toLowerCase();
    const pwd = document.getElementById("adminPassword").value;
    const user = db.users.find((u) => u.email === email);
    if (!user || user.password !== pwd || user.role !== "admin") {
      err.textContent = "Invalid admin credentials.";
      return;
    }
    loginSession(user, false);
    setRoute("/admin/dashboard");
  });

  // Admin book form
  document.getElementById("bookForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!requireAdminAuth()) return;
    const id = state.admin.editingBookId || uid("b");
    const existing = db.books.find((b) => b.id === id);
    const incomingPdfKey = document.getElementById("bookPdfKey").value.trim();
    const pdfChanged = existing ? existing.r2Key !== incomingPdfKey : Boolean(incomingPdfKey);
    if (pdfChanged && (!state.admin.uploadReady || state.admin.uploadKey !== incomingPdfKey)) {
      showAlert("Complete PDF upload before saving.", "error");
      return;
    }
    const payload = {
      id,
      title: document.getElementById("bookTitle").value.trim(),
      author: document.getElementById("bookAuthor").value.trim(),
      description: document.getElementById("bookDescription").value.trim(),
      price: Number(document.getElementById("bookPrice").value),
      genres: document.getElementById("bookGenres").value.split(",").map((x) => x.trim()).filter(Boolean),
      coverUrl: document.getElementById("bookCoverUrl").value.trim(),
      r2Key: incomingPdfKey,
      previewR2Key: `preview/${id}.pdf`,
      status: existing ? existing.status : "draft",
      averageRating: existing ? existing.averageRating : 0,
      totalReviews: existing ? existing.totalReviews : 0,
      popularity: existing ? existing.popularity : 0,
      createdAt: existing ? existing.createdAt : new Date().toISOString().slice(0, 10),
      featured: existing ? existing.featured : false,
      newRelease: existing ? existing.newRelease : true,
      bestseller: existing ? existing.bestseller : false,
    };
    if (existing) {
      Object.assign(existing, payload);
      showAlert("Book updated.");
    } else {
      db.books.push(payload);
      showAlert("Book created as draft.");
    }
    state.admin.generatedPutUrl = "";
    state.admin.uploadKey = "";
    state.admin.uploadReady = false;
    state.admin.editingBookId = null;
    renderAdminBooks();
  });

  document.getElementById("coverUploadButton").addEventListener("click", () => {
    if (!requireAdminAuth()) return;
    const coverUrl = document.getElementById("bookCoverUrl").value.trim();
    if (!coverUrl) return showAlert("Add a cover URL first.", "error");
    showAlert("Cover uploaded to Cloudinary.");
  });

  document.getElementById("generatePutUrlButton").addEventListener("click", () => {
    if (!requireAdminAuth()) return;
    const pdfKey = document.getElementById("bookPdfKey").value.trim();
    if (!pdfKey) return showAlert("Enter PDF R2 key first.", "error");
    state.admin.generatedPutUrl = generateMockPutUrl(pdfKey);
    state.admin.uploadKey = pdfKey;
    state.admin.uploadReady = false;
    document.getElementById("bookUploadState").textContent = `Upload URL active (900s expiry)`;
    showAlert("Presigned PUT URL generated.");
  });

  document.getElementById("completePdfUploadButton").addEventListener("click", () => {
    if (!requireAdminAuth()) return;
    if (!state.admin.generatedPutUrl) return showAlert("Generate upload URL first.", "error");
    state.admin.uploadReady = true;
    document.getElementById("bookUploadState").textContent = "PDF upload confirmed. Ready to save.";
    showAlert("Upload complete.");
  });

  document.getElementById("genreForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = document.getElementById("genreInput").value.trim();
    if (!v) return;
    if (!db.genres.includes(v)) {
      db.genres.push(v);
      showAlert(`Genre "${v}" added.`);
    } else {
      showAlert("Genre already exists.", "error");
    }
    document.getElementById("genreInput").value = "";
    renderGenreManager();
  });

  document.getElementById("adminOrderFilterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    setRoute(
      "/admin/orders",
      encodeQuery({
        start: document.getElementById("orderStartDate").value,
        end: document.getElementById("orderEndDate").value,
        status: document.getElementById("adminPaymentStatus").value,
      }),
    );
  });

  document.querySelectorAll("[data-trend]").forEach((btn) => {
    btn.addEventListener("click", () => renderRevenueTrend(btn.dataset.trend));
  });

  document.getElementById("analyticsRangeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    setRoute(
      "/admin/analytics",
      encodeQuery({
        aStart: document.getElementById("analyticsStart").value,
        aEnd: document.getElementById("analyticsEnd").value,
      }),
    );
  });

  // Close search on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.getElementById("globalSearchBar").classList.remove("open");
      document.getElementById("mainNav").classList.remove("open");
    }
  });
}

function init() {
  renderHeader();
  wireEvents();
  renderRoute();
}

window.addEventListener("hashchange", renderRoute);
init();
