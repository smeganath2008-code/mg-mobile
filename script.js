
const defaultProducts = [
  {id:1,name:"iPhone 16 Pro Max",brand:"Apple",price:129900,ram:"8GB",storage:"256GB",camera:"48MP",battery:"4685mAh",rating:4.9,category:"Flagship",image:"https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500"},
  {id:2,name:"Samsung Galaxy S25 Ultra",brand:"Samsung",price:124999,ram:"12GB",storage:"256GB",camera:"200MP",battery:"5000mAh",rating:4.9,category:"Flagship",image:"https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500"},
  {id:3,name:"Vivo V40",brand:"Vivo",price:34999,ram:"8GB",storage:"256GB",camera:"50MP",battery:"5500mAh",rating:4.5,category:"Mid-range",image:"https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500"},
  {id:4,name:"Oppo Reno 13",brand:"Oppo",price:37999,ram:"8GB",storage:"256GB",camera:"50MP",battery:"5600mAh",rating:4.4,category:"Mid-range",image:"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500"},
  {id:5,name:"Redmi Note 14",brand:"Redmi",price:18999,ram:"8GB",storage:"128GB",camera:"50MP",battery:"5500mAh",rating:4.3,category:"Budget",image:"https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500"},
  {id:6,name:"Realme 14 Pro",brand:"Realme",price:24999,ram:"8GB",storage:"256GB",camera:"50MP",battery:"6000mAh",rating:4.4,category:"Budget",image:"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500"}
];

const $ = id => document.getElementById(id);

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

let products = load("mgProducts", defaultProducts);
let cart = load("mgCart", []);
let wishlist = load("mgWishlist", []);
let compareList = load("mgCompare", []);
let reviews = load("mgReviews", []);

let selectedCategory = "All";
let showingWishlist = false;
let toastTimer;

function save() {
  const data = {
    mgProducts: products,
    mgCart: cart,
    mgWishlist: wishlist,
    mgCompare: compareList,
    mgReviews: reviews
  };

  Object.entries(data).forEach(([key,value]) => {
    localStorage.setItem(key, JSON.stringify(value));
  });
}

function money(value) {
  return "₹" + Number(value).toLocaleString("en-IN");
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#039;"
  })[char]);
}

function toast(message) {
  const box = $("toast");
  if (!box) return;

  box.textContent = message;
  box.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("show"), 2500);
}

function getProduct(id) {
  return products.find(p => p.id === Number(id));
}

/* BRAND FILTER */

function renderBrands() {
  const select = $("brandFilter");
  if (!select) return;

  const current = select.value || "all";
  const brands = [...new Set(products.map(p => p.brand))];

  select.innerHTML =
    '<option value="all">All brands</option>' +
    brands.map(b => `<option value="${escapeHTML(b)}">${escapeHTML(b)}</option>`).join("");

  select.value = brands.includes(current) ? current : "all";
}

/* PRODUCT CARDS */

function productCard(p) {
  const wished = wishlist.includes(p.id);
  const compared = compareList.includes(p.id);

  return `
    <article class="product-card">
      <div class="product-image">
        <img src="${escapeHTML(p.image)}"
             alt="${escapeHTML(p.name)}"
             loading="lazy"
             onerror="this.style.display='none'">
      </div>

      <div class="product-info">
        <span class="product-brand">${escapeHTML(p.brand)}</span>
        <h3>${escapeHTML(p.name)}</h3>

        <p>⭐ ${Number(p.rating || 4.5).toFixed(1)}</p>
        <p>${escapeHTML(p.ram || "8GB")} RAM · ${escapeHTML(p.storage || "128GB")}</p>

        <h3 class="price">${money(p.price)}</h3>

        <div class="product-actions">
          <button data-action="add" data-id="${p.id}">🛒 Add</button>
          <button data-action="wish" data-id="${p.id}">
            ${wished ? "♥ Saved" : "♡ Wishlist"}
          </button>
          <button data-action="compare" data-id="${p.id}">
            ${compared ? "✓ Added" : "⚖ Compare"}
          </button>
          <button data-action="view" data-id="${p.id}">Details ↗</button>
        </div>
      </div>
    </article>
  `;
}

function renderProducts() {
  const grid = $("productGrid");
  if (!grid) return;

  let list = showingWishlist
    ? products.filter(p => wishlist.includes(p.id))
    : [...products];

  const query = $("searchInput")?.value.toLowerCase().trim() || "";
  const brand = $("brandFilter")?.value || "all";
  const sort = $("sortFilter")?.value || "featured";

  list = list.filter(p => {
    const matchesSearch =
      p.name.toLowerCase().includes(query) ||
      p.brand.toLowerCase().includes(query) ||
      (p.ram || "").toLowerCase().includes(query) ||
      (p.camera || "").toLowerCase().includes(query);

    const matchesBrand = brand === "all" || p.brand === brand;
    const matchesCategory =
      selectedCategory === "All" || p.category === selectedCategory;

    return matchesSearch && matchesBrand && matchesCategory;
  });

  if (sort === "low") list.sort((a,b) => a.price - b.price);
  if (sort === "high") list.sort((a,b) => b.price - a.price);
  if (sort === "rating") list.sort((a,b) => (b.rating || 0) - (a.rating || 0));

  grid.innerHTML = list.map(productCard).join("");

  if ($("emptyState")) {
    $("emptyState").classList.toggle("hidden", list.length > 0);
  }
}

/* CATEGORY FILTER */

$("categoryRow")?.addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  selectedCategory = button.dataset.category;

  document.querySelectorAll(".category-pill").forEach(item => {
    item.classList.remove("selected");
  });

  button.classList.add("selected");
  renderProducts();
});

/* SEARCH AND SORT */

$("searchInput")?.addEventListener("input", renderProducts);
$("brandFilter")?.addEventListener("change", renderProducts);
$("sortFilter")?.addEventListener("change", renderProducts);

/* CART */

function addToCart(id) {
  const product = getProduct(id);
  if (!product) return;

  const item = cart.find(p => p.id === Number(id));

  if (item) {
    item.qty++;
  } else {
    cart.push({id:Number(id),qty:1});
  }

  save();
  renderCart();
  toast("Added to cart successfully!");
}

function changeQuantity(id, amount) {
  const item = cart.find(p => p.id === Number(id));
  if (!item) return;

  item.qty += amount;

  if (item.qty <= 0) {
    cart = cart.filter(p => p.id !== Number(id));
  }

  save();
  renderCart();
}

function removeCart(id) {
  cart = cart.filter(p => p.id !== Number(id));
  save();
  renderCart();
}

function renderCart() {
  const count = cart.reduce((sum,item) => sum + item.qty, 0);

  if ($("cartCount")) $("cartCount").textContent = count;

  if (!$("cartItems")) return;

  cart = cart.filter(item => getProduct(item.id));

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
              <button data-action="minus" data-id="${p.id}">−</button>
              <strong>${item.qty}</strong>
              <button data-action="plus" data-id="${p.id}">+</button>
              <button data-action="remove" data-id="${p.id}">Remove</button>
            </div>
          </div>
        `;
      }).join("")
    : "<p>Your cart is empty.</p>";

  const total = cart.reduce((sum,item) => {
    const p = getProduct(item.id);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);

  if ($("cartTotal")) $("cartTotal").textContent = money(total);
  if ($("cartCount")) $("cartCount").textContent = count;
}

$("cartOpen")?.addEventListener("click", () => {
  $("cartOverlay")?.classList.add("active");
});

$("cartClose")?.addEventListener("click", () => {
  $("cartOverlay")?.classList.remove("active");
});

$("cartOverlay")?.addEventListener("click", event => {
  if (event.target === $("cartOverlay")) {
    $("cartOverlay").classList.remove("active");
  }
});

$("checkoutBtn")?.addEventListener("click", () => {
  if (!cart.length) {
    toast("Your cart is empty!");
    return;
  }

  toast("Demo checkout: no payment will be collected.");
});

/* WISHLIST */

function toggleWishlist(id) {
  id = Number(id);

  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(x => x !== id);
    toast("Removed from wishlist");
  } else {
    wishlist.push(id);
    toast("Added to wishlist!");
  }

  save();
  renderWishlist();
  renderProducts();
}

function renderWishlist() {
  if ($("wishlistCount")) {
    $("wishlistCount").textContent = wishlist.length;
  }
}

$("wishlistTop")?.addEventListener("click", () => {
  showingWishlist = !showingWishlist;

  selectedCategory = "All";

  document.querySelectorAll(".category-pill").forEach(item => {
    item.classList.toggle("selected", item.dataset.category === "All");
  });

  $("mobiles")?.scrollIntoView({behavior:"smooth"});

  toast(showingWishlist ? "Showing wishlist" : "Showing all mobiles");
  renderProducts();
});

/* COMPARE */

function toggleCompare(id) {
  id = Number(id);

  if (compareList.includes(id)) {
    compareList = compareList.filter(x => x !== id);
    toast("Removed from comparison");
  } else if (compareList.length >= 3) {
    toast("Maximum 3 mobiles can be compared!");
    return;
  } else {
    compareList.push(id);
    toast("Added to comparison!");
  }

  save();
  renderCompare();
  renderProducts();
}

function renderCompare() {
  const box = $("compareBox");
  if (!box) return;

  compareList = compareList.filter(id => getProduct(id));

  const list = compareList.map(getProduct);

  if (!list.length) {
    box.innerHTML = `
      <div class="compare-empty">
        ＋ Select “Compare” on any mobile card to build your comparison.
      </div>
    `;
    return;
  }

  const rows = [
    ["Image", p => `<img src="${escapeHTML(p.image)}" alt="" width="65">`],
    ["Name", p => escapeHTML(p.name)],
    ["Brand", p => escapeHTML(p.brand)],
    ["Price", p => money(p.price)],
    ["RAM", p => escapeHTML(p.ram)],
    ["Storage", p => escapeHTML(p.storage)],
    ["Camera", p => escapeHTML(p.camera)],
    ["Battery", p => escapeHTML(p.battery)],
    ["Rating", p => "⭐ " + (p.rating || 4.5)]
  ];

  box.innerHTML = `
    <div class="compare-table-wrap">
      <table class="compare-table">
        <thead>
          <tr>
            <th>Specification</th>
            ${list.map(p => `<th>${escapeHTML(p.name)}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          ${rows.map(([label,getValue]) => `
            <tr>
              <th>${label}</th>
              ${list.map(p => `<td>${getValue(p)}</td>`).join("")}
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
    <button class="btn btn-ghost" id="clearCompareBtn">Clear comparison</button>
  `;

  $("clearCompareBtn")?.addEventListener("click", () => {
    compareList = [];
    save();
    renderCompare();
    renderProducts();
  });
}

/* PRODUCT DETAILS */

function viewProduct(id) {
  const p = getProduct(id);
  if (!p) return;

  $("detailContent").innerHTML = `
    <div class="detail-product">
      <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}">
      <span class="eyebrow">${escapeHTML(p.brand)}</span>
      <h2>${escapeHTML(p.name)}</h2>
      <h3 class="price">${money(p.price)}</h3>
      <p>⭐ ${p.rating || 4.5} Rating</p>
      <p>RAM: ${escapeHTML(p.ram)}</p>
      <p>Storage: ${escapeHTML(p.storage)}</p>
      <p>Camera: ${escapeHTML(p.camera)}</p>
      <p>Battery: ${escapeHTML(p.battery)}</p>
      <button class="btn btn-primary" data-action="add" data-id="${p.id}">
        Add to Cart
      </button>
    </div>
  `;

  $("detailModal")?.classList.add("active");
}

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => {
    $(button.dataset.close)?.classList.remove("active");
  });
});

document.querySelectorAll(".modal-backdrop").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) modal.classList.remove("active");
  });
});

/* REVIEWS */

function renderReviews() {
  const grid = $("reviewGrid");
  if (!grid) return;

  const demoReviews = [
    {name:"Arun",rating:5,comment:"Great mobile collection and easy comparison."},
    {name:"Karthik",rating:4,comment:"Useful website to explore smartphones."},
    {name:"Priya",rating:5,comment:"Simple design and helpful product details."}
  ];

  const allReviews = [...reviews,...demoReviews];

  grid.innerHTML = allReviews.map(r => `
    <article class="review-card">
      <h3>${escapeHTML(r.name)}</h3>
      <p class="review-stars">${"★".repeat(Math.max(1,Math.min(5,Number(r.rating))))}</p>
      <p>${escapeHTML(r.comment)}</p>
    </article>
  `).join("");
}

function renderReviewOptions() {
  const select = $("reviewProduct");
  if (!select) return;

  select.innerHTML = products.map(p => `
    <option value="${p.id}">${escapeHTML(p.name)}</option>
  `).join("");
}

$("writeReviewBtn")?.addEventListener("click", () => {
  renderReviewOptions();
  $("reviewModal")?.classList.add("active");
});

$("reviewForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const form = event.target;
  const data = new FormData(form);

  reviews.unshift({
    name: String(data.get("name") || "").trim(),
    product: Number(data.get("product")),
    rating: Number(data.get("rating")),
    comment: String(data.get("comment") || "").trim()
  });

  save();
  renderReviews();
  form.reset();

  $("reviewModal")?.classList.remove("active");
  toast("Thank you! Review submitted.");
});

/* THEME */

$("themeToggle")?.addEventListener("click", () => {
  document.body.classList.toggle("light");

  const theme = document.body.classList.contains("light") ? "light" : "dark";

  localStorage.setItem("mgTheme", theme);
});

if (localStorage.getItem("mgTheme") === "light") {
  document.body.classList.add("light");
}

/* MOBILE MENU */

$("menuToggle")?.addEventListener("click", () => {
  $("mainNav")?.classList.toggle("open");
});

$("mainNav")?.addEventListener("click", event => {
  if (event.target.closest("a")) {
    $("mainNav")?.classList.remove("open");
  }
});

/* ACTIVE NAVIGATION */

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => {
      item.classList.remove("active");
    });

    link.classList.add("active");
  });
});

/* GENERAL BUTTON ACTIONS */

document.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "add") addToCart(id);
  if (action === "wish") toggleWishlist(id);
  if (action === "compare") toggleCompare(id);
  if (action === "view") viewProduct(id);
  if (action === "plus") changeQuantity(id,1);
  if (action === "minus") changeQuantity(id,-1);
  if (action === "remove") removeCart(id);
});

/* FOOTER YEAR */

if ($("year")) {
  $("year").textContent = new Date().getFullYear();
}

/* INITIAL LOAD */

function renderAll() {
  renderBrands();
  renderProducts();
  renderCart();
  renderWishlist();
  renderCompare();
  renderReviews();
  renderReviewOptions();
}

renderAll();
