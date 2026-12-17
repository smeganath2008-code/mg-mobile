/* =====================================
   MG MOBILES - AI PRO
   COMPLETE JAVASCRIPT
===================================== */

/* DEFAULT PRODUCTS */

const defaultProducts = [
  {
    id: 1,
    name: "iPhone 16 Pro Max",
    brand: "Apple",
    price: 129900,
    ram: "8GB",
    storage: "256GB",
    camera: "48MP",
    battery: "4685mAh",
    image: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500"
  },
  {
    id: 2,
    name: "Samsung Galaxy S25 Ultra",
    brand: "Samsung",
    price: 124999,
    ram: "12GB",
    storage: "256GB",
    camera: "200MP",
    battery: "5000mAh",
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500"
  },
  {
    id: 3,
    name: "Vivo V40",
    brand: "Vivo",
    price: 34999,
    ram: "8GB",
    storage: "256GB",
    camera: "50MP",
    battery: "5500mAh",
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500"
  },
  {
    id: 4,
    name: "Oppo Reno 13",
    brand: "Oppo",
    price: 37999,
    ram: "8GB",
    storage: "256GB",
    camera: "50MP",
    battery: "5600mAh",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500"
  },
  {
    id: 5,
    name: "Redmi Note 14",
    brand: "Redmi",
    price: 18999,
    ram: "8GB",
    storage: "128GB",
    camera: "50MP",
    battery: "5500mAh",
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500"
  },
  {
    id: 6,
    name: "Realme 14 Pro",
    brand: "Realme",
    price: 24999,
    ram: "8GB",
    storage: "256GB",
    camera: "50MP",
    battery: "6000mAh",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500"
  }
];


/* =====================================
   LOCAL STORAGE
===================================== */

function load(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

let products = load("mgProducts", defaultProducts);
let cart = load("mgCart", []);
let wishlist = load("mgWishlist", []);
let compareList = load("mgCompare", []);
let orders = load("mgOrders", []);
let reviews = load("mgReviews", []);
let recent = load("mgRecent", []);
let discount = 0;

const $ = id => document.getElementById(id);


function save() {
  localStorage.setItem("mgProducts", JSON.stringify(products));
  localStorage.setItem("mgCart", JSON.stringify(cart));
  localStorage.setItem("mgWishlist", JSON.stringify(wishlist));
  localStorage.setItem("mgCompare", JSON.stringify(compareList));
  localStorage.setItem("mgOrders", JSON.stringify(orders));
  localStorage.setItem("mgReviews", JSON.stringify(reviews));
  localStorage.setItem("mgRecent", JSON.stringify(recent));
}


/* =====================================
   COMMON FUNCTIONS
===================================== */

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}


function money(value) {
  return "₹" + Number(value).toLocaleString("en-IN");
}


function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");

  setTimeout(() => {
    $("toast").classList.remove("show");
  }, 2300);
}


function getProduct(id) {
  return products.find(p => p.id === Number(id));
}


/* =====================================
   PRODUCT DISPLAY
===================================== */

function productCard(p) {
  const wished = wishlist.includes(p.id);
  const compared = compareList.includes(p.id);

  return `
    <article class="product-card">

      <div class="product-image">
        <img
          src="${escapeHTML(p.image)}"
          alt="${escapeHTML(p.name)}"
          loading="lazy"
          onerror="this.style.display='none'"
        >
      </div>

      <h3>${escapeHTML(p.name)}</h3>

      <p>${escapeHTML(p.brand)}</p>

      <p>RAM: ${escapeHTML(p.ram || "Not specified")}</p>

      <p>Storage: ${escapeHTML(p.storage || "Not specified")}</p>

      <p class="price">${money(p.price)}</p>

      <div class="product-actions">

        <button data-action="add" data-id="${p.id}">
          🛒 Add
        </button>

        <button data-action="wish" data-id="${p.id}">
          ${wished ? "💖 Saved" : "❤️ Wishlist"}
        </button>

        <button data-action="compare" data-id="${p.id}">
          ${compared ? "✓ Added" : "⚖️ Compare"}
        </button>

        <button data-action="view" data-id="${p.id}">
          Details
        </button>

      </div>

    </article>
  `;
}


function renderProducts(list = products) {
  $("productGrid").innerHTML = list.length
    ? list.map(productCard).join("")
    : '<p class="empty">No matching mobiles found.</p>';

  $("resultCount").textContent = `${list.length} mobiles found`;
}


/* =====================================
   SEARCH AND FILTER
===================================== */

function filterProducts() {

  const query = $("searchInput").value.toLowerCase().trim();

  const brand = $("brandFilter").value;

  const maxPrice = Number($("priceFilter").value) || Infinity;

  const sort = $("sortFilter").value;

  let result = products.filter(p =>
    (
      p.name.toLowerCase().includes(query) ||
      p.brand.toLowerCase().includes(query)
    ) &&
    (!brand || p.brand === brand) &&
    p.price <= maxPrice
  );

  if (sort === "low") {
    result.sort((a, b) => a.price - b.price);
  }

  if (sort === "high") {
    result.sort((a, b) => b.price - a.price);
  }

  if (sort === "name") {
    result.sort((a, b) => a.name.localeCompare(b.name));
  }

  renderProducts(result);
}


["searchInput", "brandFilter", "priceFilter", "sortFilter"].forEach(id => {

  $(id).addEventListener(
    id === "searchInput" ? "input" : "change",
    filterProducts
  );

});


/* =====================================
   SHOPPING CART
===================================== */

function addToCart(id) {

  const item = cart.find(p => p.id === Number(id));

  if (item) {
    item.qty++;
  } else {
    cart.push({
      id: Number(id),
      qty: 1
    });
  }

  save();
  renderCart();

  toast("Added to cart!");
}


function changeQuantity(id, amount) {

  const item = cart.find(p => p.id === Number(id));

  if (!item) return;

  item.qty += amount;

  if (item.qty <= 0) {
    cart = cart.filter(p => p.id !== Number(id));
  }

  discount = 0;

  save();
  renderCart();
}


function removeCart(id) {

  cart = cart.filter(p => p.id !== Number(id));

  discount = 0;

  save();
  renderCart();
}


function cartSubtotal() {

  return cart.reduce((sum, item) => {

    const p = getProduct(item.id);

    return sum + (p ? p.price * item.qty : 0);

  }, 0);

}


function renderCart() {

  cart = cart.filter(item => getProduct(item.id));

  $("cartCount").textContent = cart.reduce(
    (sum, p) => sum + p.qty,
    0
  );

  $("cartItems").innerHTML = cart.length

    ? cart.map(item => {

        const p = getProduct(item.id);

        return `
          <div class="cart-item">

            <div>
              <strong>${escapeHTML(p.name)}</strong>

              <p>${money(p.price)} each</p>

              <p>Subtotal: ${money(p.price * item.qty)}</p>
            </div>

            <div class="cart-controls">

              <button data-action="minus" data-id="${p.id}">
                −
              </button>

              <strong>${item.qty}</strong>

              <button data-action="plus" data-id="${p.id}">
                +
              </button>

              <button
                class="remove-btn"
                data-action="remove"
                data-id="${p.id}"
              >
                Remove
              </button>

            </div>

          </div>
        `;

      }).join("")

    : '<p class="empty">Your cart is empty.</p>';

  const total = Math.max(0, cartSubtotal() - discount);

  $("cartTotal").textContent = `Total: ${money(total)}`;

  $("cartCount").textContent = cart.reduce(
    (sum, p) => sum + p.qty,
    0
  );
}


/* =====================================
   WISHLIST
===================================== */

function toggleWishlist(id) {

  id = Number(id);

  wishlist = wishlist.includes(id)

    ? wishlist.filter(x => x !== id)

    : [...wishlist, id];

  save();

  renderWishlist();
  renderProducts();

  toast("Wishlist updated!");
}


function renderWishlist() {

  $("wishCount").textContent = wishlist.length;

  const list = products.filter(p => wishlist.includes(p.id));

  $("wishlistGrid").innerHTML = list.length

    ? list.map(productCard).join("")

    : '<p class="empty">Your wishlist is empty.</p>';
}


/* =====================================
   PRODUCT COMPARISON
===================================== */

function toggleCompare(id) {

  id = Number(id);

  if (compareList.includes(id)) {

    compareList = compareList.filter(x => x !== id);

  } else if (compareList.length >= 3) {

    toast("You can compare maximum 3 mobiles.");

    return;

  } else {

    compareList.push(id);

  }

  save();

  renderCompare();
  renderProducts();
}


function renderCompare() {

  compareList = compareList.filter(id => getProduct(id));

  $("compareCount").textContent = compareList.length;

  const list = compareList.map(getProduct);

  if (!list.length) {

    $("compareArea").innerHTML =
      '<p class="empty">Add mobiles using Compare button.</p>';

    return;
  }

  const rows = [

    ["Name", p => p.name],

    ["Brand", p => p.brand],

    ["Price", p => money(p.price)],

    ["RAM", p => p.ram || "N/A"],

    ["Storage", p => p.storage || "N/A"],

    ["Camera", p => p.camera || "N/A"],

    ["Battery", p => p.battery || "N/A"]

  ];

  $("compareArea").innerHTML = `

    <table class="compare-table">

      <thead>
        <tr>
          <th>Specification</th>

          ${list.map(p => `
            <th>${escapeHTML(p.name)}</th>
          `).join("")}

        </tr>
      </thead>

      <tbody>

        ${rows.map(row => `

          <tr>

            <th>${row[0]}</th>

            ${list.map(p => `
              <td>${escapeHTML(row[1](p))}</td>
            `).join("")}

          </tr>

        `).join("")}

      </tbody>

    </table>

  `;
}


$("clearCompare").addEventListener("click", () => {

  compareList = [];

  save();

  renderCompare();
  renderProducts();

});


/* =====================================
   PRODUCT DETAILS
===================================== */

function viewProduct(id) {

  const p = getProduct(id);

  if (!p) return;

  recent = [
    p.id,
    ...recent.filter(x => x !== p.id)
  ].slice(0, 4);

  save();

  renderRecent();

  alert(
    `${p.name}\n` +
    `Brand: ${p.brand}\n` +
    `Price: ${money(p.price)}\n` +
    `RAM: ${p.ram}\n` +
    `Storage: ${p.storage}\n` +
    `Camera: ${p.camera}\n` +
    `Battery: ${p.battery}`
  );

}


function renderRecent() {

  const list = recent.map(getProduct).filter(Boolean);

  $("recentGrid").innerHTML = list.length

    ? list.map(productCard).join("")

    : '<p class="empty">Products you view will appear here.</p>';

}


/* =====================================
   AI MOBILE FINDER
===================================== */

function recommendMobile() {

  const budget = Number($("aiBudget").value);

  const usage = $("aiUsage").value;

  if (!budget || budget <= 0) {

    toast("Please enter a valid budget.");

    return;
  }

  let matches = products.filter(p => p.price <= budget);

  if (!matches.length) {

    $("aiResult").innerHTML =
      '<p class="empty">No mobile found in this budget. Try a higher budget.</p>';

    return;
  }

  if (usage === "camera") {

    matches.sort(
      (a, b) => parseInt(b.camera) - parseInt(a.camera)
    );

  } else if (usage === "battery") {

    matches.sort(
      (a, b) => parseInt(b.battery) - parseInt(a.battery)
    );

  } else if (usage === "gaming" || usage === "performance") {

    matches.sort(
      (a, b) =>
        parseInt(b.ram) - parseInt(a.ram) ||
        b.price - a.price
    );

  } else {

    matches.sort((a, b) => b.price - a.price);

  }

  const p = matches[0];

  $("aiResult").innerHTML = `

    <div class="recommendation">

      <h3>✨ Recommended for you</h3>

      <h2>${escapeHTML(p.name)}</h2>

      <p>
        ${escapeHTML(p.brand)} |
        ${escapeHTML(p.ram)} RAM |
        ${escapeHTML(p.storage)}
      </p>

      <h3 class="price">${money(p.price)}</h3>

      <button
        class="btn"
        data-action="add"
        data-id="${p.id}"
      >
        Add to Cart
      </button>

    </div>

  `;

}


$("aiFindBtn").addEventListener("click", recommendMobile);


/* =====================================
   AI CHAT ASSISTANT
===================================== */

function addChatMessage(message, type) {

  const p = document.createElement("p");

  p.className = type === "user"
    ? "user-message"
    : "bot-message";

  p.textContent = message;

  $("chatMessages").appendChild(p);

  $("chatMessages").scrollTop =
    $("chatMessages").scrollHeight;

}


function assistantReply(message) {

  const text = message.toLowerCase();

  const budgetMatch = text.match(
    /(?:under|below|budget|₹|rs\.?)\s*([\d,]+)/i
  );

  const budget = budgetMatch
    ? Number(budgetMatch[1].replace(/,/g, ""))
    : null;


  if (budget && Number.isFinite(budget)) {

    const matches = products
      .filter(p => p.price <= budget)
      .sort((a, b) => b.price - a.price);

    return matches.length

      ? `Within ₹${budget.toLocaleString("en-IN")}, I suggest ${matches[0].name} at ${money(matches[0].price)}.`

      : "I couldn't find a mobile within that budget in our current demo catalogue.";

  }


  if (text.includes("camera")) {

    return "For camera specifications, compare the listed camera details. Samsung Galaxy S25 Ultra has a listed 200MP main camera in this demo catalogue.";

  }


  if (text.includes("gaming")) {

    return "For gaming, check RAM, processor and battery specifications before buying. Use the Compare feature to check available models.";

  }


  if (text.includes("battery")) {

    return "You can compare battery capacity in the Compare section. Real battery life depends on usage.";

  }


  if (text.includes("apple") || text.includes("iphone")) {

    return "Our demo catalogue includes the iPhone 16 Pro Max. Check its price and specifications in the product list.";

  }


  if (text.includes("samsung")) {

    return "Our demo catalogue includes Samsung Galaxy S25 Ultra. You can add it to your wishlist or compare it.";

  }


  if (text.includes("hello") || text.includes("hi")) {

    return "Hello! Welcome to MG MOBILES. Tell me your budget or what feature you need.";

  }


  if (text.includes("price")) {

    return "You can see prices in the Mobiles section. Use filters to find phones within your budget.";

  }


  if (text.includes("order")) {

    return "Your demo orders are displayed in the My Orders section after checkout.";

  }


  return "I can help with mobile budgets, camera, battery, gaming and product comparisons. What is your budget?";

}


$("chatForm").addEventListener("submit", event => {

  event.preventDefault();

  const input = $("chatInput");

  const message = input.value.trim();

  if (!message) return;

  addChatMessage(message, "user");

  input.value = "";

  setTimeout(() => {

    addChatMessage(assistantReply(message), "bot");

  }, 300);

});


/* =====================================
   COUPON SYSTEM
===================================== */

function applyCoupon() {

  const code = $("couponInput").value.trim().toUpperCase();

  const subtotal = cartSubtotal();

  discount = 0;

  if (!subtotal) {

    $("couponMessage").textContent =
      "Add products to your cart first.";

  } else if (code === "MG10") {

    discount = Math.round(subtotal * .10);

    $("couponMessage").textContent =
      `10% discount applied: ${money(discount)}`;

  } else if (code === "MG500" && subtotal >= 5000) {

    discount = 500;

    $("couponMessage").textContent =
      "₹500 discount applied!";

  } else {

    $("couponMessage").textContent =
      "Invalid coupon or minimum order not reached.";

  }

  renderCart();

}


$("applyCoupon").addEventListener("click", applyCoupon);


document.querySelectorAll(".copyCoupon").forEach(button => {

  button.addEventListener("click", () => {

    $("couponInput").value = button.dataset.code;

    applyCoupon();

    $("cart").scrollIntoView({
      behavior: "smooth"
    });

  });

});


/* =====================================
   CHECKOUT
===================================== */

$("checkoutBtn").addEventListener("click", () => {

  if (!cart.length) {

    toast("Your cart is empty.");

    return;
  }

  $("checkout").scrollIntoView({
    behavior: "smooth"
  });

});


$("checkoutForm").addEventListener("submit", event => {

  event.preventDefault();

  if (!cart.length) {

    toast("Your cart is empty.");

    return;
  }

  const order = {

    id: "MG" + Date.now(),

    name: $("customerName").value.trim(),

    phone: $("customerPhone").value.trim(),

    address: $("customerAddress").value.trim(),

    payment: $("paymentMethod").value,

    items: cart.map(item => {

      const p = getProduct(item.id);

      return `${p.name} × ${item.qty}`;

    }),

    total: Math.max(0, cartSubtotal() - discount),

    date: new Date().toLocaleString("en-IN"),

    status: "Order Placed (Demo)"

  };


  orders.unshift(order);

  cart = [];

  discount = 0;

  save();

  renderCart();
  renderOrders();
  renderAdmin();

  $("checkoutForm").reset();

  $("couponInput").value = "";

  $("couponMessage").textContent = "";

  toast("Demo order placed successfully!");

  $("orders").scrollIntoView({
    behavior: "smooth"
  });

});


/* =====================================
   ORDER HISTORY
===================================== */

function renderOrders() {

  $("orderHistory").innerHTML = orders.length

    ? orders.map(order => `

        <div class="order-card">

          <h3>Order: ${escapeHTML(order.id)}</h3>

          <p>Date: ${escapeHTML(order.date)}</p>

          <p>
            Products:
            ${escapeHTML(order.items.join(", "))}
          </p>

          <p>
            Total:
            <strong>${money(order.total)}</strong>
          </p>

          <p>Status: ${escapeHTML(order.status)}</p>

          <p>Payment: ${escapeHTML(order.payment)}</p>

        </div>

      `).join("")

    : '<p class="empty">No orders yet.</p>';

}


/* =====================================
   CUSTOMER REVIEWS
===================================== */

$("reviewForm").addEventListener("submit", event => {

  event.preventDefault();

  reviews.unshift({

    name: $("reviewName").value.trim(),

    rating: Number($("reviewRating").value),

    text: $("reviewText").value.trim()

  });

  save();

  renderReviews();
  renderAdmin();

  $("reviewForm").reset();

  toast("Review submitted!");

});


function renderReviews() {

  $("reviewList").innerHTML = reviews.length

    ? reviews.map(r => `

        <div class="review-card">

          <strong>${escapeHTML(r.name)}</strong>

          <p>
            ${"⭐".repeat(
              Math.max(1, Math.min(5, Number(r.rating)))
            )}
          </p>

          <p>${escapeHTML(r.text)}</p>

        </div>

      `).join("")

    : '<p class="empty">No reviews yet.</p>';

}


/* =====================================
   ADMIN - ADD PRODUCT
===================================== */

$("addProductForm").addEventListener("submit", event => {

  event.preventDefault();

  const name = $("newName").value.trim();

  const brand = $("newBrand").value.trim();

  const price = Number($("newPrice").value);

  const image = $("newImage").value.trim();


  if (
    !name ||
    !brand ||
    !Number.isFinite(price) ||
    price <= 0 ||
    !image
  ) {

    toast("Please enter valid product details.");

    return;
  }


  products.push({

    id: Date.now(),

    name,

    brand,

    price,

    image,

    ram: "Not specified",

    storage: "Not specified",

    camera: "Not specified",

    battery: "Not specified"

  });


  save();

  renderProducts();
  renderAdmin();

  event.target.reset();

  toast("Product added to demo catalogue!");

});


/* =====================================
   ADMIN - DELETE PRODUCT
===================================== */

function deleteProduct(id) {

  products = products.filter(p => p.id !== Number(id));

  cart = cart.filter(p => p.id !== Number(id));

  wishlist = wishlist.filter(x => x !== Number(id));

  compareList = compareList.filter(x => x !== Number(id));

  recent = recent.filter(x => x !== Number(id));

  save();

  renderAll();

  toast("Product deleted.");

}


/* =====================================
   ADMIN DASHBOARD
===================================== */

function renderAdmin() {

  $("adminProducts").textContent = products.length;

  $("adminOrders").textContent = orders.length;

  $("adminReviews").textContent = reviews.length;


  $("adminProductList").innerHTML = products.map(p => `

    <div class="admin-product">

      <span>
        ${escapeHTML(p.name)} – ${money(p.price)}
      </span>

      <button
        data-action="delete"
        data-id="${p.id}"
      >
        Delete
      </button>

    </div>

  `).join("");

}


/* =====================================
   GLOBAL BUTTON ACTIONS
===================================== */

document.addEventListener("click", event => {

  const button = event.target.closest("[data-action]");

  if (!button) return;

  const id = Number(button.dataset.id);

  const action = button.dataset.action;


  if (action === "add") {
    addToCart(id);
  }

  if (action === "wish") {
    toggleWishlist(id);
  }

  if (action === "compare") {
    toggleCompare(id);
  }

  if (action === "view") {
    viewProduct(id);
  }

  if (action === "plus") {
    changeQuantity(id, 1);
  }

  if (action === "minus") {
    changeQuantity(id, -1);
  }

  if (action === "remove") {
    removeCart(id);
  }

  if (action === "delete") {
    deleteProduct(id);
  }

});


/* =====================================
   DARK / LIGHT THEME
===================================== */

$("themeBtn").addEventListener("click", () => {

  document.body.classList.toggle("light");

  const light = document.body.classList.contains("light");

  $("themeBtn").textContent = light ? "☀️" : "🌙";

  localStorage.setItem(
    "mgTheme",
    light ? "light" : "dark"
  );

});


if (localStorage.getItem("mgTheme") === "light") {

  document.body.classList.add("light");

  $("themeBtn").textContent = "☀️";

}


/* =====================================
   MOBILE NAVIGATION
===================================== */

$("menuBtn").addEventListener("click", () => {

  $("navLinks").classList.toggle("open");

});


$("navLinks").addEventListener("click", event => {

  if (event.target.tagName === "A") {

    $("navLinks").classList.remove("open");

  }

});


/* =====================================
   VOICE SEARCH
===================================== */

$("voiceBtn").addEventListener("click", () => {

  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {

    toast("Voice search is not supported in this browser.");

    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = "en-IN";

  recognition.onresult = event => {

    $("searchInput").value =
      event.results[0][0].transcript;

    filterProducts();

  };

  recognition.onerror = () => {

    toast("Voice search could not start.");

  };

  recognition.start();

});


/* =====================================
   NEON CURSOR GLOW EFFECT
===================================== */

const cursorGlow = $("cursorGlow");

if (
  cursorGlow &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches
) {

  document.addEventListener("mousemove", event => {

    cursorGlow.style.left = `${event.clientX}px`;

    cursorGlow.style.top = `${event.clientY}px`;

  });

}


/* =====================================
   RENDER ALL WEBSITE DATA
===================================== */

function renderAll() {

  renderProducts();

  renderCart();

  renderWishlist();

  renderCompare();

  renderOrders();

  renderReviews();

  renderRecent();

  renderAdmin();

}


/* =====================================
   WEBSITE START
===================================== */

renderAll();
