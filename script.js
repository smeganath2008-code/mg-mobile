
const products = [
    {
        id: 1,
        name: "iPhone 16 Pro Max",
        brand: "Apple",
        price: 129900,
        image: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500",
        rating: "⭐⭐⭐⭐⭐"
    },
    {
        id: 2,
        name: "Samsung Galaxy S25 Ultra",
        brand: "Samsung",
        price: 124999,
        image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500",
        rating: "⭐⭐⭐⭐⭐"
    },
    {
        id: 3,
        name: "Vivo V40",
        brand: "Vivo",
        price: 34999,
        image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500",
        rating: "⭐⭐⭐⭐"
    },
    {
        id: 4,
        name: "Oppo Reno 13",
        brand: "Oppo",
        price: 37999,
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500",
        rating: "⭐⭐⭐⭐"
    },
    {
        id: 5,
        name: "Redmi Note 14",
        brand: "Redmi",
        price: 18999,
        image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500",
        rating: "⭐⭐⭐⭐"
    },
    {
        id: 6,
        name: "Realme 14 Pro",
        brand: "Realme",
        price: 24999,
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500",
        rating: "⭐⭐⭐⭐"
    }
];

let cart = JSON.parse(localStorage.getItem("mgCart")) || [];
let wishlist = JSON.parse(localStorage.getItem("mgWishlist")) || [];
let orders = JSON.parse(localStorage.getItem("mgOrders")) || [];
let reviews = JSON.parse(localStorage.getItem("mgReviews")) || [];
let discount = 0;

const $ = id => document.getElementById(id);

function saveData() {
    localStorage.setItem("mgCart", JSON.stringify(cart));
    localStorage.setItem("mgWishlist", JSON.stringify(wishlist));
    localStorage.setItem("mgOrders", JSON.stringify(orders));
    localStorage.setItem("mgReviews", JSON.stringify(reviews));
}

function money(amount) {
    return "₹" + amount.toLocaleString("en-IN");
}

function toast(message) {
    $("toast").textContent = message;
    $("toast").classList.add("show");
    setTimeout(() => $("toast").classList.remove("show"), 2200);
}

function renderProducts(list = products) {
    $("productGrid").innerHTML = list.map(p => `
        <div class="product-card">
            <div class="product-image">
                <img src="${p.image}" alt="${p.name}" loading="lazy">
            </div>
            <h3>${p.name}</h3>
            <p>${p.brand}</p>
            <p>${p.rating}</p>
            <p class="price">${money(p.price)}</p>
            <div class="card-buttons">
                <button onclick="addToCart(${p.id})">🛒 Add</button>
                <button onclick="toggleWishlist(${p.id})">❤️</button>
            </div>
        </div>
    `).join("");
}

function filterProducts() {
    const search = $("searchInput").value.toLowerCase();
    const brand = $("brandFilter").value;
    const sort = $("sortFilter").value;

    let filtered = products.filter(p =>
        p.name.toLowerCase().includes(search) &&
        (!brand || p.brand === brand)
    );

    if (sort === "low") filtered.sort((a,b) => a.price - b.price);
    if (sort === "high") filtered.sort((a,b) => b.price - a.price);

    renderProducts(filtered);
}

$("searchInput").addEventListener("input", filterProducts);
$("brandFilter").addEventListener("change", filterProducts);
$("sortFilter").addEventListener("change", filterProducts);

function addToCart(id) {
    const item = cart.find(p => p.id === id);

    if (item) item.qty++;
    else cart.push({id, qty: 1});

    saveData();
    renderCart();
    toast("Added to cart!");
}

function removeFromCart(id) {
    cart = cart.filter(p => p.id !== id);
    discount = 0;
    saveData();
    renderCart();
}

function renderCart() {
    $("cartCount").textContent =
        cart.reduce((sum,p) => sum + p.qty, 0);

    $("cartItems").innerHTML = cart.length
        ? cart.map(item => {
            const p = products.find(x => x.id === item.id);
            return `
                <div class="cart-item">
                    <div>
                        <strong>${p.name}</strong>
                        <p>${money(p.price)} × ${item.qty}</p>
                    </div>
                    <button onclick="removeFromCart(${p.id})">Remove</button>
                </div>
            `;
        }).join("")
        : "<p>Your cart is empty.</p>";

    const subtotal = cart.reduce((sum,item) => {
        const p = products.find(x => x.id === item.id);
        return sum + p.price * item.qty;
    }, 0);

    const total = Math.max(0, subtotal - discount);
    $("cartTotal").textContent = "Total: " + money(total);
}

function toggleWishlist(id) {
    if (wishlist.includes(id)) {
        wishlist = wishlist.filter(x => x !== id);
        toast("Removed from wishlist");
    } else {
        wishlist.push(id);
        toast("Added to wishlist!");
    }

    saveData();
    renderWishlist();
}

function renderWishlist() {
    const list = products.filter(p => wishlist.includes(p.id));

    $("wishlistGrid").innerHTML = list.length
        ? list.map(p => `
            <div class="product-card">
                <div class="product-image">
                    <img src="${p.image}" alt="${p.name}">
                </div>
                <h3>${p.name}</h3>
                <p class="price">${money(p.price)}</p>
                <button class="main-btn" onclick="toggleWishlist(${p.id})">
                    Remove ❤️
                </button>
                <button class="main-btn" onclick="addToCart(${p.id})">
                    Add to Cart
                </button>
            </div>
        `).join("")
        : "<p>No wishlist products yet.</p>";
}

$("findMobileBtn").addEventListener("click", () => {
    const budget = Number($("finderBudget").value);

    if (!budget || budget <= 0) {
        toast("Enter a valid budget!");
        return;
    }

    const matches = products
        .filter(p => p.price <= budget)
        .sort((a,b) => b.price - a.price);

    $("finderResult").innerHTML = matches.length
        ? `<h3>Recommended Mobile</h3>
           <p>${matches[0].name}</p>
           <p class="price">${money(matches[0].price)}</p>
           <button class="main-btn" onclick="addToCart(${matches[0].id})">
             Add to Cart
           </button>`
        : "<p>No mobile found within this budget.</p>";
});

$("applyCoupon").addEventListener("click", () => {
    const code = $("couponInput").value.trim().toUpperCase();
    const subtotal = cart.reduce((sum,item) => {
        const p = products.find(x => x.id === item.id);
        return sum + p.price * item.qty;
    }, 0);

    if (subtotal === 0) {
        $("couponMessage").textContent = "Add products first!";
        return;
    }

    if (code === "MG10") {
        discount = Math.round(subtotal * 0.10);
        $("couponMessage").textContent = "10% discount applied!";
    } else if (code === "MG500" && subtotal >= 5000) {
        discount = 500;
        $("couponMessage").textContent = "₹500 discount applied!";
    } else {
        discount = 0;
        $("couponMessage").textContent = "Invalid coupon code!";
    }

    renderCart();
});

document.querySelectorAll(".copy-coupon").forEach(button => {
    button.addEventListener("click", () => {
        $("couponInput").value = button.dataset.coupon;
        $("applyCoupon").click();
        $("cart").scrollIntoView({behavior: "smooth"});
    });
});

$("placeOrderBtn").addEventListener("click", () => {
    if (cart.length === 0) {
        toast("Your cart is empty!");
        return;
    }

    const totalText = $("cartTotal").textContent;
    const order = {
        id: "MG" + Date.now(),
        date: new Date().toLocaleDateString("en-IN"),
        items: cart.map(item => {
            const p = products.find(x => x.id === item.id);
            return `${p.name} × ${item.qty}`;
        }),
        total: totalText
    };

    orders.unshift(order);
    cart = [];
    discount = 0;
    saveData();
    renderCart();
    renderOrders();
    $("couponMessage").textContent = "";
    $("couponInput").value = "";
    toast("Demo order placed successfully!");
    $("orders").scrollIntoView({behavior: "smooth"});
});

function renderOrders() {
    $("orderHistory").innerHTML = orders.length
        ? orders.map(order => `
            <div class="order-card">
                <h3>Order ID: ${order.id}</h3>
                <p>Date: ${order.date}</p>
                <p>${order.items.join(", ")}</p>
                <strong>${order.total}</strong>
                <p>Demo Status: Order Placed</p>
            </div>
        `).join("")
        : "No orders yet.";
}

$("reviewForm").addEventListener("submit", event => {
    event.preventDefault();

    reviews.unshift({
        name: $("reviewName").value.trim(),
        rating: $("reviewRating").value,
        text: $("reviewText").value.trim()
    });

    saveData();
    renderReviews();
    $("reviewForm").reset();
    toast("Review submitted!");
});

function renderReviews() {
    $("reviewList").innerHTML = reviews.map(review => `
        <div class="review-card">
            <h3>${escapeHTML(review.name)}</h3>
            <p>${"⭐".repeat(Number(review.rating))}</p>
            <p>${escapeHTML(review.text)}</p>
        </div>
    `).join("");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

$("themeBtn").addEventListener("click", () => {
    document.body.classList.toggle("light");
    $("themeBtn").textContent =
        document.body.classList.contains("light") ? "☀️" : "🌙";
});

renderProducts();
renderCart();
renderWishlist();
renderOrders();
renderReviews();
