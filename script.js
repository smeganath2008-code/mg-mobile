
const products = [
  {id:1,name:"iPhone 16 Pro Max",brand:"Apple",price:129900,oldPrice:144900,rating:4.9,category:"Flagship",display:"6.9-inch OLED",processor:"A18 Pro",camera:"48MP + 48MP + 12MP",battery:"4685 mAh",storage:"256GB",image:"https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=700",desc:"A premium flagship experience with a powerful chip, advanced camera system and a large immersive display."},
  {id:2,name:"Samsung Galaxy S25",brand:"Samsung",price:89999,oldPrice:94999,rating:4.8,category:"Flagship",display:"6.2-inch AMOLED",processor:"Snapdragon 8 Elite",camera:"50MP + 10MP + 12MP",battery:"4000 mAh",storage:"256GB",image:"https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=700",desc:"A compact premium Android phone with a bright display, versatile cameras and flagship performance."},
  {id:3,name:"OnePlus 13",brand:"OnePlus",price:69999,oldPrice:74999,rating:4.7,category:"Flagship",display:"6.82-inch AMOLED",processor:"Snapdragon 8 Elite",camera:"50MP triple camera",battery:"6000 mAh",storage:"256GB",image:"https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=700",desc:"A performance-focused flagship with a smooth display, fast charging and a capable camera setup."},
  {id:4,name:"Google Pixel 9 Pro",brand:"Google",price:99999,oldPrice:109999,rating:4.8,category:"Flagship",display:"6.3-inch LTPO OLED",processor:"Google Tensor G4",camera:"50MP triple camera",battery:"4700 mAh",storage:"256GB",image:"https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=700",desc:"A clean Android experience with smart software features and a camera system designed for everyday photography."},
  {id:5,name:"iPhone 15",brand:"Apple",price:59900,oldPrice:69900,rating:4.6,category:"Mid-range",display:"6.1-inch OLED",processor:"A16 Bionic",camera:"48MP + 12MP",battery:"3349 mAh",storage:"128GB",image:"https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=700",desc:"A balanced Apple experience with a bright display, capable cameras and dependable everyday performance."},
  {id:6,name:"Samsung Galaxy A55",brand:"Samsung",price:38999,oldPrice:42999,rating:4.5,category:"Mid-range",display:"6.6-inch AMOLED",processor:"Exynos 1480",camera:"50MP triple camera",battery:"5000 mAh",storage:"128GB",image:"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700",desc:"A versatile mid-range option with a vivid display, long-lasting battery and everyday camera features."},
  {id:7,name:"Redmi Note 14",brand:"Xiaomi",price:18999,oldPrice:21999,rating:4.4,category:"Budget",display:"6.67-inch AMOLED",processor:"Dimensity series",camera:"50MP main camera",battery:"5500 mAh",storage:"128GB",image:"https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=700",desc:"A value-focused phone for daily tasks, entertainment and practical everyday use."},
  {id:8,name:"Vivo T3x",brand:"Vivo",price:13999,oldPrice:15999,rating:4.3,category:"Budget",display:"6.72-inch LCD",processor:"Snapdragon 6 Gen 1",camera:"50MP + 2MP",battery:"6000 mAh",storage:"128GB",image:"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700",desc:"A budget-friendly choice focused on battery life, a large screen and smooth daily usage."}
];

const $ = id => document.getElementById(id);
const money = n => "₹" + Number(n).toLocaleString("en-IN");

let cart = JSON.parse(localStorage.getItem("mgCart") || "[]");
let wishlist = JSON.parse(localStorage.getItem("mgWishlist") || "[]");
let compared = [];
let activeCategory = "All";
let userReviews = JSON.parse(localStorage.getItem("mgReviews") || "[]");
let toastTimer;

function save() {
  localStorage.setItem("mgCart", JSON.stringify(cart));
  localStorage.setItem("mgWishlist", JSON.stringify(wishlist));
  localStorage.setItem("mgReviews", JSON.stringify(userReviews));
}

function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2300);
}

function fillBrands() {
  [...new Set(products.map(p => p.brand))].forEach(brand => {
    const option = document.createElement("option");
    option.value = brand;
    option.textContent = brand;
    $("brandFilter").append(option);
  });
}

function productCard(p) {
  return `
    <article class="product-card">
      <div class="product-image">
        <span class="product-tag">${p.category}</span>
        <button class="wish-btn ${wishlist.includes(p.id) ? "on" : ""}"
          data-wish="${p.id}">${wishlist.includes(p.id) ? "♥" : "♡"}</button>
        <img src="${p.image}" alt="${p.name}" loading="lazy"
          onerror="this.style.opacity='.15'">
      </div>
      <div class="product-info">
        <span class="product-brand">${p.brand.toUpperCase()}</span>
        <h3>${p.name}</h3>
        <div class="rating-line">★ ${p.rating}
          <span>${p.rating >= 4.8 ? "Excellent" : "Very good"}</span>
        </div>
        <div class="spec-chips">
          <span>${p.display}</span>
          <span>${p.storage}</span>
          <span>${p.battery}</span>
        </div>
        <div class="price-line">
          <div><strong>${money(p.price)}</strong>
          <del>${money(p.oldPrice)}</del></div>
        </div>
        <div class="card-actions">
          <button data-details="${p.id}">View review</button>
          <button class="add-btn" data-add="${p.id}">Add to cart +</button>
        </div>
        <button class="text-link compare-add" data-compare="${p.id}"
          style="margin-top:12px;background:none;border:0">
          ＋ Add to compare
        </button>
      </div>
    </article>`;
}

function renderProducts() {
  let list = [...products];

  const q = $("searchInput").value.trim().toLowerCase();
  const brand = $("brandFilter").value;
  const sort = $("sortFilter").value;

  list = list.filter(p =>
    (activeCategory === "All" || p.category === activeCategory) &&
    (brand === "all" || p.brand === brand) &&
    `${p.name} ${p.brand} ${p.processor}`.toLowerCase().includes(q)
  );

  if (sort === "low") list.sort((a,b) => a.price - b.price);
  if (sort === "high") list.sort((a,b) => b.price - a.price);
  if (sort === "rating") list.sort((a,b) => b.rating - a.rating);

  $("productGrid").innerHTML = list.map(productCard).join("");
  $("emptyState").classList.toggle("hidden", list.length > 0);
}

function addToCart(id) {
  const item = cart.find(x => x.id === id);

  if (item) item.qty++;
  else cart.push({id, qty:1});

  save();
  updateCart();
  toast("Added to your cart");
}

function updateCart() {
  const count = cart.reduce((n,x) => n + x.qty, 0);

  $("cartCount").textContent = count;
  $("wishlistCount").textContent = wishlist.length;

  const rows = cart.map(x => {
    const p = products.find(y => y.id === x.id);
    if (!p) return "";

    return `
      <div class="cart-row">
        <img src="${p.image}" alt="${p.name}">
        <div>
          <b>${p.name}</b>
          <small>${money(p.price)}</small>
          <div class="qty-controls">
            <button data-qty="${p.id}" data-change="-1">−</button>
            <span>${x.qty}</span>
            <button data-qty="${p.id}" data-change="1">+</button>
          </div>
        </div>
        <button class="cart-remove" data-remove="${p.id}">Remove</button>
      </div>`;
  }).join("");

  $("cartItems").innerHTML = rows ||
    '<p class="empty-state">Your cart is empty. Explore mobiles to add one.</p>';

  const total = cart.reduce((n,x) => {
    const p = products.find(y => y.id === x.id);
    return n + (p ? p.price * x.qty : 0);
  }, 0);

  $("cartTotal").textContent = money(total);
}

function openCart() {
  $("cartOverlay").classList.add("open");
}

function closeCart() {
  $("cartOverlay").classList.remove("open");
}

function updateWishlist(id) {
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(x => x !== id);
  } else {
    wishlist.push(id);
  }

  save();
  updateCart();
  renderProducts();

  toast(wishlist.includes(id) ? "Added to wishlist" : "Removed from wishlist");
}

function renderCompare() {
  const selected = compared
    .map(id => products.find(p => p.id === id))
    .filter(Boolean);

  if (!selected.length) {
    $("compareBox").innerHTML =
      '<div class="compare-empty">＋ Select “Compare” on any mobile card to build your comparison.</div>';
    return;
  }

  const rows = [
    ["Brand","brand"],
    ["Price","price"],
    ["Display","display"],
    ["Processor","processor"],
    ["Camera","camera"],
    ["Battery","battery"],
    ["Storage","storage"],
    ["Rating","rating"]
  ];

  $("compareBox").innerHTML = `
    <table class="compare-table">
      <thead>
        <tr>
          <th>Specification</th>
          ${selected.map(p => `
            <th>${p.name}<br>
              <button class="remove-compare" data-uncompare="${p.id}">
                Remove ×
              </button>
            </th>`).join("")}
        </tr>
      </thead>
      <tbody>
        ${rows.map(([label,key]) => `
          <tr>
            <td>${label}</td>
            ${selected.map(p => `
              <td>${key === "price" ? money(p[key]) :
                key === "rating" ? "★ " + p[key] : p[key]}</td>
            `).join("")}
          </tr>`).join("")}
      </tbody>
    </table>`;
}

function openDetails(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;

  $("detailContent").innerHTML = `
    <div class="detail-layout">
      <img src="${p.image}" alt="${p.name}">
      <div>
        <span class="product-brand">${p.brand.toUpperCase()} · ${p.category.toUpperCase()}</span>
        <h2>${p.name}</h2>
        <div class="rating-line">★ ${p.rating} / 5</div>
        <h2>${money(p.price)}</h2>
        <p>${p.desc}</p>
        <div class="detail-specs">
          ${[
            ["Display",p.display],
            ["Processor",p.processor],
            ["Camera",p.camera],
            ["Battery",p.battery],
            ["Storage",p.storage],
            ["Category",p.category]
          ].map(x => `
            <div><small>${x[0]}</small><b>${x[1]}</b></div>
          `).join("")}
        </div>
        <button class="btn btn-primary" data-add="${p.id}">
          Add to cart +
        </button>
      </div>
    </div>`;

  $("detailModal").classList.add("open");
}

const sampleReviews = [
  {name:"Arun K.",product:"iPhone 16 Pro Max",rating:5,comment:"The display is beautiful and the camera is excellent for everyday photos."},
  {name:"Priya S.",product:"Samsung Galaxy S25",rating:5,comment:"Smooth performance and a comfortable size. The comparison feature is useful."},
  {name:"Karthik R.",product:"OnePlus 13",rating:4,comment:"Great performance and battery details. Easy to compare phones."}
];

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));
}

function renderReviews() {
  const all = [...userReviews, ...sampleReviews];

  $("reviewGrid").innerHTML = all.slice(0,6).map(r => `
    <article class="review-card">
      <div class="stars">
        ${"★".repeat(Number(r.rating))}${"☆".repeat(5-Number(r.rating))}
      </div>
      <p>“${escapeHtml(r.comment)}”</p>
      <div class="review-author">
        <div class="avatar">${escapeHtml(r.name.charAt(0).toUpperCase())}</div>
        <div>
          <b>${escapeHtml(r.name)}</b>
          <small>${escapeHtml(r.product)}</small>
        </div>
      </div>
    </article>`).join("");
}

function showModal(id) {
  $(id).classList.add("open");
}

function hideModal(id) {
  $(id).classList.remove("open");
}

/* INITIAL SETUP */
fillBrands();
renderProducts();
updateCart();
renderCompare();
renderReviews();

$("year").textContent = new Date().getFullYear();

$("reviewProduct").innerHTML = products
  .map(p => `<option>${p.name}</option>`)
  .join("");

/* SEARCH AND FILTERS */
$("searchInput").addEventListener("input", renderProducts);
$("brandFilter").addEventListener("change", renderProducts);
$("sortFilter").addEventListener("change", renderProducts);

$("categoryRow").addEventListener("click", e => {
  const b = e.target.closest("[data-category]");
  if (!b) return;

  activeCategory = b.dataset.category;

  document.querySelectorAll(".category-pill").forEach(x => {
    x.classList.toggle("selected", x === b);
  });

  renderProducts();
});

/* PRODUCT BUTTONS */
document.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (add) {
    addToCart(Number(add.dataset.add));
    return;
  }

  const wish = e.target.closest("[data-wish]");
  if (wish) {
    updateWishlist(Number(wish.dataset.wish));
    return;
  }

  const detail = e.target.closest("[data-details]");
  if (detail) {
    openDetails(Number(detail.dataset.details));
    return;
  }

  const comp = e.target.closest("[data-compare]");
  if (comp) {
    const id = Number(comp.dataset.compare);

    if (!compared.includes(id)) {
      if (compared.length >= 3) {
        toast("Compare up to three phones");
        return;
      }

      compared.push(id);
      renderCompare();
      toast("Added to comparison");
    } else {
      toast("Already in comparison");
    }
    return;
  }

  const un = e.target.closest("[data-uncompare]");
  if (un) {
    compared = compared.filter(x => x !== Number(un.dataset.uncompare));
    renderCompare();
    return;
  }

  const qty = e.target.closest("[data-qty]");
  if (qty) {
    const id = Number(qty.dataset.qty);
    const item = cart.find(x => x.id === id);

    if (!item) return;

    item.qty += Number(qty.dataset.change);

    if (item.qty <= 0) {
      cart = cart.filter(x => x.id !== id);
    }

    save();
    updateCart();
    return;
  }

  const rem = e.target.closest("[data-remove]");
  if (rem) {
    cart = cart.filter(x => x.id !== Number(rem.dataset.remove));
    save();
    updateCart();
    return;
  }

  const close = e.target.closest("[data-close]");
  if (close) {
    hideModal(close.dataset.close);
  }
});

/* CART */
$("cartOpen").addEventListener("click", openCart);
$("cartClose").addEventListener("click", closeCart);

$("cartOverlay").addEventListener("click", e => {
  if (e.target === $("cartOverlay")) closeCart();
});

/* WISHLIST */
$("wishlistTop").addEventListener("click", () => {
  if (!wishlist.length) {
    toast("Your wishlist is empty");
    return;
  }

  activeCategory = "All";
  $("searchInput").value = "";
  $("brandFilter").value = "all";

  renderProducts();
  toast("Your wishlist items are marked with ♥");
});

/* THEME */
$("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("light");

  localStorage.setItem(
    "mgTheme",
    document.body.classList.contains("light") ? "light" : "dark"
  );
});

if (localStorage.getItem("mgTheme") === "light") {
  document.body.classList.add("light");
}

/* MOBILE MENU */
$("menuToggle").addEventListener("click", () => {
  $("mainNav").classList.toggle("open");
});

$("mainNav").addEventListener("click", e => {
  if (e.target.matches("a")) {
    $("mainNav").classList.remove("open");
  }
});

/* REVIEWS */
$("writeReviewBtn").addEventListener("click", () => {
  showModal("reviewModal");
});

$("reviewForm").addEventListener("submit", e => {
  e.preventDefault();

  const d = new FormData(e.target);

  userReviews.unshift({
    name: d.get("name"),
    product: d.get("product"),
    rating: Number(d.get("rating")),
    comment: d.get("comment")
  });

  save();
  renderReviews();
  e.target.reset();
  hideModal("reviewModal");

  toast("Thanks! Your review is saved on this browser.");
});

/* DEMO CHECKOUT */
$("checkoutBtn").addEventListener("click", () => {
  if (!cart.length) {
    toast("Your cart is empty");
    return;
  }

  alert("Demo checkout only. No payment or order has been placed.");
});

/* KEYBOARD */
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    closeCart();

    document.querySelectorAll(".modal-backdrop.open")
      .forEach(x => x.classList.remove("open"));
  }
});
