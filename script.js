/* ================= MENU DATA ================= */
// Each category has a picture, and each flavor has its own price. Edit freely!
const menu = [
  {
    category: "Burgers", emoji: "🍔",
    img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600",
    name: "J's Burger", desc: "Juicy patty, fresh lettuce, tomato and our house sauce.",
    recommended: true,
    flavors: [
      { name: "Classic Beef", price: 89 },
      { name: "Cheesy Beef", price: 109 },
      { name: "Bacon Burger", price: 129 },
      { name: "Spicy Chicken", price: 99 }
    ]
  },
  {
    category: "Milk Tea", emoji: "🧋",
    img: "https://images.unsplash.com/photo-1558857563-b371033873b8?w=600",
    name: "J's Milk Tea", desc: "Creamy milk tea with chewy pearls.",
    recommended: true,
    flavors: [
      { name: "Classic", price: 75 },
      { name: "Wintermelon", price: 79 },
      { name: "Taro", price: 85 },
      { name: "Okinawa", price: 85 },
      { name: "Matcha", price: 95 }
    ]
  },
  {
    category: "Iced Tea", emoji: "🍹",
    img: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600",
    name: "J's Iced Tea", desc: "Refreshing fruity iced tea.",
    recommended: false,
    flavors: [
      { name: "Lemon", price: 55 },
      { name: "Peach", price: 59 },
      { name: "Lychee", price: 65 },
      { name: "Strawberry", price: 65 }
    ]
  },
  {
    category: "Iced Coffee", emoji: "☕",
    img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600",
    name: "J's Iced Coffee", desc: "Bold, smooth coffee served ice cold.",
    recommended: true,
    flavors: [
      { name: "Caramel", price: 85 },
      { name: "Spanish Latte", price: 95 },
      { name: "Mocha", price: 90 },
      { name: "Vanilla", price: 85 }
    ]
  },
  {
    category: "Fries", emoji: "🍟",
    img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600",
    name: "J's Fries", desc: "Crispy golden fries with your choice of flavor.",
    recommended: false,
    flavors: [
      { name: "Plain Salted", price: 49 },
      { name: "Cheese", price: 59 },
      { name: "Sour Cream", price: 59 },
      { name: "BBQ", price: 59 }
    ]
  }
];

/* ================= STATE ================= */
let cart = [];
let currentUser = localStorage.getItem("jsCraveCurrentUser") || null;
let isSignUp = false;

const getUsers = () => JSON.parse(localStorage.getItem("jsCraveUsers") || "{}");
const saveUsers = (u) => localStorage.setItem("jsCraveUsers", JSON.stringify(u));
const $ = (id) => document.getElementById(id);

/* ================= BUILD CARDS ================= */
function cardHTML(item, index, isReco) {
  const flavorList = item.flavors
    .map(f => `<li>${f.name} - ₱${f.price}</li>`).join("");
  const options = item.flavors
    .map((f, i) => `<option value="${i}">${f.name} - ₱${f.price}</option>`).join("");
  const prefix = isReco ? "reco" : "menu";

  return `
    <div class="card">
      ${item.recommended ? '<span class="reco-tag">⭐ Recommended</span>' : ""}
      <img src="${item.img}" alt="${item.name}"
           onerror="this.outerHTML='<div class=\\'img-fallback\\'>${item.emoji}</div>'">
      <div class="card-body">
        <h3>${item.name}</h3>
        <p class="desc">${item.desc}</p>
        <ul class="flavor-list">${flavorList}</ul>
        <select id="${prefix}-flavor-${index}" onchange="updatePrice('${prefix}', ${index})">${options}</select>
        <div class="price" id="${prefix}-price-${index}">₱${item.flavors[0].price}</div>
        <button class="btn" onclick="addToOrder('${prefix}', ${index})">Add to Order</button>
      </div>
    </div>`;
}

function renderMenu() {
  // Recommended
  let reco = "";
  menu.forEach((item, i) => { if (item.recommended) reco += cardHTML(item, i, true); });
  $("recoGrid").innerHTML = reco;

  // Full menu
  let html = `<div class="grid">`;
  menu.forEach((item, i) => { html += cardHTML(item, i, false); });
  html += `</div>`;
  $("menuContainer").innerHTML = html;
}

function updatePrice(prefix, index) {
  const sel = $(`${prefix}-flavor-${index}`).value;
  $(`${prefix}-price-${index}`).textContent = "₱" + menu[index].flavors[sel].price;
}

/* ================= ORDER LIST ================= */
function addToOrder(prefix, index) {
  if (!currentUser) {
    alert("Please sign in or create an account first to order.");
    openModal();
    return;
  }
  const item = menu[index];
  const flavor = item.flavors[$(`${prefix}-flavor-${index}`).value];
  const key = item.name + "|" + flavor.name;
  const existing = cart.find(c => c.key === key);

  if (existing) existing.qty++;
  else cart.push({ key, name: item.name, flavor: flavor.name, price: flavor.price, qty: 1 });

  $("orderStatus").classList.add("hidden");
  renderCart();
}

function changeQty(key, delta) {
  const c = cart.find(x => x.key === key);
  if (!c) return;
  c.qty += delta;
  if (c.qty <= 0) cart = cart.filter(x => x.key !== key);
  renderCart();
}

function removeItem(key) {
  cart = cart.filter(x => x.key !== key);
  renderCart();
}

function renderCart() {
  if (cart.length === 0) {
    $("orderList").innerHTML = `<p class="empty">Your order list is empty.</p>`;
  } else {
    $("orderList").innerHTML = cart.map(c => `
      <div class="order-item">
        <div>
          <strong>${c.name}</strong><br>
          <small>Flavor: ${c.flavor} • ₱${c.price} each</small>
        </div>
        <div class="qty-controls">
          <button onclick="changeQty('${c.key}', -1)">−</button>
          <span>${c.qty}</span>
          <button onclick="changeQty('${c.key}', 1)">+</button>
        </div>
        <strong>₱${c.price * c.qty}</strong>
        <button class="remove-btn" onclick="removeItem('${c.key}')">🗑</button>
      </div>`).join("");
  }
  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
  $("orderTotal").textContent = "₱" + total;
  $("cartCount").textContent = cart.reduce((s, c) => s + c.qty, 0);
}

$("placeOrderBtn").addEventListener("click", () => {
  if (!currentUser) { alert("Please sign in first."); openModal(); return; }
  if (cart.length === 0) { alert("Your order list is empty. Please add items first."); return; }

  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const orderNo = "JC-" + Math.floor(1000 + Math.random() * 9000);

  $("orderStatus").innerHTML = `
    ✅ Your order has been placed, ${currentUser}!<br>
    Order No: <strong>${orderNo}</strong> • Total: <strong>₱${total}</strong><br>
    ⏳ Please wait for your order to arrive. Thank you for choosing J's Crave!`;
  $("orderStatus").classList.remove("hidden");

  cart = [];
  renderCart();
});

/* ================= AUTH ================= */
function updateAuthUI() {
  if (currentUser) {
    $("welcomeUser").textContent = "👤 " + currentUser;
    $("signInBtn").classList.add("hidden");
    $("signOutBtn").classList.remove("hidden");
  } else {
    $("welcomeUser").textContent = "";
    $("signInBtn").classList.remove("hidden");
    $("signOutBtn").classList.add("hidden");
  }
}

function openModal() { $("authModal").classList.remove("hidden"); setMode(false); }
function closeModal() {
  $("authModal").classList.add("hidden");
  $("username").value = ""; $("password").value = ""; $("authMsg").textContent = "";
}

function setMode(signUp) {
  isSignUp = signUp;
  $("authTitle").textContent = signUp ? "Create Account" : "Sign In";
  $("authSubmit").textContent = signUp ? "Create Account" : "Sign In";
  $("switchText").textContent = signUp ? "Already have an account?" : "No account yet?";
  $("switchLink").textContent = signUp ? "Sign In" : "Create one";
  $("authMsg").textContent = "";
}

$("signInBtn").addEventListener("click", openModal);
$("closeModal").addEventListener("click", closeModal);
$("switchLink").addEventListener("click", (e) => { e.preventDefault(); setMode(!isSignUp); });

$("authSubmit").addEventListener("click", () => {
  const user = $("username").value.trim();
  const pass = $("password").value;
  const users = getUsers();

  if (user.length < 3) { $("authMsg").textContent = "Username must be at least 3 characters."; return; }
  if (pass.length < 4) { $("authMsg").textContent = "Password must be at least 4 characters."; return; }

  if (isSignUp) {
    if (users[user]) { $("authMsg").textContent = "Username already taken."; return; }
    users[user] = pass;
    saveUsers(users);
    alert("Account created! You can now sign in.");
    setMode(false);
    return;
  }

  if (users[user] && users[user] === pass) {
    currentUser = user;
    localStorage.setItem("jsCraveCurrentUser", user);
    updateAuthUI();
    closeModal();
  } else {
    $("authMsg").textContent = "Wrong username or password.";
  }
});

$("signOutBtn").addEventListener("click", () => {
  currentUser = null;
  localStorage.removeItem("jsCraveCurrentUser");
  cart = [];
  renderCart();
  $("orderStatus").classList.add("hidden");
  updateAuthUI();
  alert("You have signed out.");
});

/* ================= START ================= */
renderMenu();
renderCart();
updateAuthUI();