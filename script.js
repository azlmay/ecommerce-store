// ===== 1. Get HTML elements =====
const productGrid = document.getElementById("product-grid");
const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelectorAll(".filter-btn");
const loading = document.getElementById("loading");
const errorMessage = document.getElementById("error-message");
const emptyMessage = document.getElementById("empty-message");

const cartBtn = document.getElementById("cart-btn");
const cartCount = document.getElementById("cart-count");
const cartDrawer = document.getElementById("cart-drawer");
const overlay = document.getElementById("overlay");
const closeCartBtn = document.getElementById("close-cart");
const cartItemsEl = document.getElementById("cart-items");
const cartEmpty = document.getElementById("cart-empty");

const subtotalEl = document.getElementById("subtotal");
const taxEl = document.getElementById("tax");
const shippingEl = document.getElementById("shipping");
const totalEl = document.getElementById("total");
const checkoutBtn = document.getElementById("checkout-btn");

const checkoutModal = document.getElementById("checkout-modal");
const closeModalBtn = document.getElementById("close-modal");
const orderNumberEl = document.getElementById("order-number");
const orderTotalEl = document.getElementById("order-total");
// ===== 2. Settings =====
const API_URL = "https://fakestoreapi.com/products";
const TAX_RATE = 0.08;
const SHIPPING_FEE = 5.99;
const FREE_SHIPPING_MIN = 100;
const CART_KEY = "shopnest-cart";

// ===== 3. State =====
let products = [];
let currentCategory = "all";
let searchText = "";
let cart = [];
// ===== 4. Helpers =====
function formatPrice(amount) {
  return `$${amount.toFixed(2)}`;
}

function createStars(rate) {
  const full = Math.round(rate);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function getBadge(product) {
  if (product.rating.rate >= 4.5) {
    return "Top Rated";
  }
  if (product.rating.count >= 400) {
    return "Popular";
  }
  return "";
}
const categoryLabels = {
  electronics: "Electronics",
  jewelery: "Jewelry",
  "men's clothing": "Men's Clothing",
  "women's clothing": "Women's Clothing",
};
// ===== 5. Create one product card =====
function createProductCard(product) {
  const card = document.createElement("div");
  card.className = "product-card";

  // Badge
  const badgeText = getBadge(product);
  if (badgeText) {
    const badge = document.createElement("span");
    badge.className = "product-badge";
    badge.textContent = badgeText;
    card.appendChild(badge);
  }

  // Image
  const imageBox = document.createElement("div");
  imageBox.className = "product-image";
  const img = document.createElement("img");
  img.src = product.image;
  img.alt = product.title;
  img.loading = "lazy";
  imageBox.appendChild(img);

  // Category
  const category = document.createElement("span");
  category.className = "product-category";
  category.textContent = categoryLabels[product.category] || product.category;

  // Title
  const title = document.createElement("h3");
  title.className = "product-title";
  title.textContent = product.title;
  title.title = product.title;

  // Rating
  const rating = document.createElement("div");
  rating.className = "product-rating";

  const stars = document.createElement("span");
  stars.className = "stars";
  stars.textContent = createStars(product.rating.rate);

  const ratingCount = document.createElement("span");
  ratingCount.className = "rating-count";
  ratingCount.textContent = `${product.rating.rate} (${product.rating.count})`;

  rating.appendChild(stars);
  rating.appendChild(ratingCount);

  // Footer: price + button
  const footer = document.createElement("div");
  footer.className = "product-footer";

  const price = document.createElement("span");
  price.className = "product-price";
  price.textContent = formatPrice(product.price);

  const addBtn = document.createElement("button");
  addBtn.className = "add-btn";
  addBtn.textContent = "Add to Cart";
  addBtn.addEventListener("click", function () {
    addToCart(product.id);

    addBtn.textContent = "Added ✓";
    addBtn.classList.add("added");
    setTimeout(function () {
      addBtn.textContent = "Add to Cart";
      addBtn.classList.remove("added");
    }, 1000);
  });

  footer.appendChild(price);
  footer.appendChild(addBtn);

  // Put it all together
  card.appendChild(imageBox);
  card.appendChild(category);
  card.appendChild(title);
  card.appendChild(rating);
  card.appendChild(footer);

  return card;
}
// ===== 6. Show products in the grid =====
function renderProducts(list) {
  productGrid.innerHTML = "";

  list.forEach(function (product) {
    productGrid.appendChild(createProductCard(product));
  });

  if (list.length === 0 && products.length > 0) {
    emptyMessage.classList.remove("hidden");
  } else {
    emptyMessage.classList.add("hidden");
  }
}
// ===== 6b. Apply category filter + search =====
function applyFilters() {
  let list = products;

  if (currentCategory !== "all") {
    list = list.filter(function (product) {
      return product.category === currentCategory;
    });
  }

  if (searchText !== "") {
    list = list.filter(function (product) {
      return product.title.toLowerCase().includes(searchText);
    });
  }

  renderProducts(list);
}
// ===== 6c. Filter buttons =====
filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    currentCategory = button.dataset.category;

    filterButtons.forEach(function (btn) {
      btn.classList.remove("active");
    });
    button.classList.add("active");

    applyFilters();
  });
});

// ===== 6d. Live search =====
searchInput.addEventListener("input", function () {
  searchText = searchInput.value.trim().toLowerCase();
  applyFilters();
});

// ===== 7. Load products from the API =====
async function loadProducts() {
  loading.classList.remove("hidden");
  errorMessage.classList.add("hidden");

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error("Could not load products. Please try again later.");
    }
    products = await response.json();
    applyFilters();
  } catch (error) {
    if (error instanceof TypeError) {
      errorMessage.textContent =
        "Network error. Please check your internet connection.";
    } else {
      errorMessage.textContent = error.message;
    }
    errorMessage.classList.remove("hidden");
  } finally {
    loading.classList.add("hidden");
  }
}

// ===== 8. Cart actions =====
function addToCart(productId) {
  const product = products.find(function (p) {
    return p.id === productId;
  });

  const existing = cart.find(function (item) {
    return item.id === productId;
  });

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      quantity: 1,
    });
  }

  updateCart();
}

function updateQuantity(productId, change) {
  const item = cart.find(function (item) {
    return item.id === productId;
  });

  item.quantity += change;

  if (item.quantity <= 0) {
    removeFromCart(productId);
  } else {
    updateCart();
  }
}

function removeFromCart(productId) {
  cart = cart.filter(function (item) {
    return item.id !== productId;
  });
  updateCart();
}

// ===== 9. Draw one cart item =====
function createCartItem(item) {
  const row = document.createElement("div");
  row.className = "cart-item";

  const img = document.createElement("img");
  img.className = "cart-item-img";
  img.src = item.image;
  img.alt = item.title;

  const info = document.createElement("div");
  info.className = "cart-item-info";

  const title = document.createElement("p");
  title.className = "cart-item-title";
  title.textContent = item.title;
  title.title = item.title;

  const price = document.createElement("p");
  price.className = "cart-item-price";
  price.textContent = `${formatPrice(item.price)} × ${
    item.quantity
  } = ${formatPrice(item.price * item.quantity)}`;

  const qtyControls = document.createElement("div");
  qtyControls.className = "qty-controls";

  const minusBtn = document.createElement("button");
  minusBtn.className = "qty-btn";
  minusBtn.textContent = "−";
  minusBtn.setAttribute("aria-label", "Decrease quantity");
  minusBtn.addEventListener("click", function () {
    updateQuantity(item.id, -1);
  });

  const qty = document.createElement("span");
  qty.className = "qty";
  qty.textContent = item.quantity;

  const plusBtn = document.createElement("button");
  plusBtn.className = "qty-btn";
  plusBtn.textContent = "+";
  plusBtn.setAttribute("aria-label", "Increase quantity");
  plusBtn.addEventListener("click", function () {
    updateQuantity(item.id, 1);
  });

  qtyControls.appendChild(minusBtn);
  qtyControls.appendChild(qty);
  qtyControls.appendChild(plusBtn);

  info.appendChild(title);
  info.appendChild(price);
  info.appendChild(qtyControls);

  const removeBtn = document.createElement("button");
  removeBtn.className = "remove-btn";
  removeBtn.setAttribute("aria-label", "Remove item");
  removeBtn.innerHTML =
    '<svg viewBox="0 0 24 24">' +
    '<polyline points="3 6 5 6 21 6"></polyline>' +
    '<path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>' +
    '<path d="M10 11v6M14 11v6"></path>' +
    '<path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>' +
    "</svg>";
  removeBtn.addEventListener("click", function () {
    removeFromCart(item.id);
  });

  row.appendChild(img);
  row.appendChild(info);
  row.appendChild(removeBtn);

  return row;
}

// ===== 10. Update the whole cart UI =====
function renderCart() {
  cartItemsEl.innerHTML = "";

  cart.forEach(function (item) {
    cartItemsEl.appendChild(createCartItem(item));
  });

  if (cart.length === 0) {
    cartEmpty.classList.remove("hidden");
  } else {
    cartEmpty.classList.add("hidden");
  }

  checkoutBtn.disabled = cart.length === 0;
}

function updateCartCount() {
  const count = cart.reduce(function (sum, item) {
    return sum + item.quantity;
  }, 0);

  cartCount.textContent = count;

  if (count === 0) {
    cartCount.classList.add("hidden");
  } else {
    cartCount.classList.remove("hidden");
  }
}

// ===== 12. Totals =====
function calculateTotal() {
  const subtotal = cart.reduce(function (sum, item) {
    return sum + item.price * item.quantity;
  }, 0);

  const tax = subtotal * TAX_RATE;

  let shipping = 0;
  if (subtotal > 0 && subtotal < FREE_SHIPPING_MIN) {
    shipping = SHIPPING_FEE;
  }

  const total = subtotal + tax + shipping;

  return {
    subtotal: subtotal,
    tax: tax,
    shipping: shipping,
    total: total,
  };
}

function updateTotals() {
  const totals = calculateTotal();

  subtotalEl.textContent = formatPrice(totals.subtotal);
  taxEl.textContent = formatPrice(totals.tax);
  totalEl.textContent = formatPrice(totals.total);

  if (totals.subtotal > 0 && totals.shipping === 0) {
    shippingEl.textContent = "FREE";
  } else {
    shippingEl.textContent = formatPrice(totals.shipping);
  }
}

// ===== 13. Save / load cart =====
function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function loadCart() {
  const saved = localStorage.getItem(CART_KEY);
  if (saved) {
    try {
      cart = JSON.parse(saved);
    } catch (error) {
      cart = [];
    }
  }
}

// ===== 14. One function to refresh everything =====
function updateCart() {
  renderCart();
  updateCartCount();
  updateTotals();
  saveCart();
}

// ===== 15. Open / close the cart drawer =====
function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.remove("hidden");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  overlay.classList.add("hidden");
}

cartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

// ===== 16. Checkout =====
function openModal() {
  checkoutModal.classList.remove("hidden");
  closeModalBtn.focus();
}

function closeModal() {
  checkoutModal.classList.add("hidden");
}

checkoutBtn.addEventListener("click", function () {
  if (cart.length === 0) {
    return;
  }

  const totals = calculateTotal();

  orderNumberEl.textContent = "#SN" + Date.now().toString().slice(-6);
  orderTotalEl.textContent = formatPrice(totals.total);

  cart = [];
  updateCart();
  closeCart();
  openModal();
});

closeModalBtn.addEventListener("click", closeModal);

checkoutModal.addEventListener("click", function (event) {
  if (event.target === checkoutModal) {
    closeModal();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeCart();
    closeModal();
  }
});

// ===== Start the app =====
loadCart();
updateCart();
loadProducts();
