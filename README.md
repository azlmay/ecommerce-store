# ShopNest - E-Commerce Store

A responsive online storefront with a slide-out shopping cart,
built with vanilla HTML, CSS and JavaScript using FakeStoreAPI.

**Live Demo:** [azlmay.github.io/ecommerce-store](https://azlmay.github.io/ecommerce-store/)

![Product grid](screenshot/1.png)

![Shopping cart](screenshot/2.png)

![Order confirmation](screenshot/3.png)

Built as part of the **Datheon Full Stack Web Development Internship** (Task 4).

## Features

- **Product catalog** loaded from FakeStoreAPI with images, prices, star ratings and badges ("Top Rated", "Popular")
- **Category filters**: All, Electronics, Jewelry, Men and Women
- **Live search** that works together with the category filter
- **Slide-out cart drawer** with a badge counter in the navbar
- **Quantity controls** (+ / -) and remove buttons for each cart item
- **Order summary**: subtotal, 8% tax, shipping (free over $100) and total
- **Simulated checkout** with an order confirmation modal
- **Persistent cart** saved in localStorage, so it survives a page reload
- **Responsive design** for mobile, tablet and desktop
- **Accessible** controls with ARIA labels and keyboard support (Esc closes the cart and modal)

## Tech Stack

- HTML5 (semantic layout, inline SVG icons)
- CSS3 (CSS variables, CSS Grid, Flexbox, transitions and keyframe animations)
- JavaScript ES6+ (Fetch API, async/await, try/catch, localStorage)
- Array methods: `filter`, `map`, `find`, `reduce`, `forEach`
- [FakeStoreAPI](https://fakestoreapi.com) for product data (no API key needed)

## How to Run Locally

1. Clone this repository:

   ```bash
   git clone https://github.com/azlmay/ecommerce-store.git
   ```

2. Open `index.html` with Live Server (or in any browser).

## How It Works

- `loadProducts()` fetches all products from FakeStoreAPI and stores them in a `products` array.
- `applyFilters()` combines the selected category and the search text with `filter()`,
  then `renderProducts()` draws the matching cards.
- The cart is an array of `{ id, title, price, image, quantity }` objects.
  - `addToCart()` uses `find()` to increase the quantity of an existing item or add a new one.
  - `updateQuantity()` changes the quantity and removes the item when it reaches 0.
  - `removeFromCart()` removes an item with `filter()`.
- `calculateTotal()` uses `reduce()` to compute the subtotal, then adds tax and shipping.
- Every change goes through `updateCart()`, which redraws the cart, updates the badge
  and totals, and saves the cart to localStorage.

## Project Structure

```
ecommerce-store/
├── index.html      # Page structure
├── style.css       # Styles and animations
├── script.js       # Products, filters, cart and checkout logic
├── screenshot/     # README images
└── README.md
```

## Author

**Azlal Ahamed**