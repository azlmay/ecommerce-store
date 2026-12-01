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

// ===== 3. State =====
let products = [];
let currentCategory = "all";
let searchText = "";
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
  
  // ===== Cart (coming next) =====
  function addToCart(productId) {
    console.log("Add to cart:", productId);
  }
  
  // ===== Start the app =====
  loadProducts();