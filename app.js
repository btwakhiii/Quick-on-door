import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  updateDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDUXWOIgFzy8PlcTSS6xGK0vzdZQtv",
  authDomain: "quick-drop-local.firebaseapp.com",
  projectId: "quick-drop-local",
  storageBucket: "quick-drop-local.firebasestorage.app",
  messagingSenderId: "1035987622256",
  appId: "1:1035987622256:web:7cbbfbe2fb96a45d",
  measurementId: "G-ZD63ENTXLD"
};

const ADMIN_PIN = "8285";
const SESSION_KEY = "quickondoor_user_v1";
const ADMIN_FLAG_KEY = "quickondoor_owner_unlocked_v1";
const MARGIN_GOAL_KEY = "quickondoor_target_margin_v1";
const LOCAL_ORDERS_KEY = "quickondoor_local_orders_v1";
const DELIVERY_FEE = 15;
const FALLBACK_PHOTO = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80";

const CATEGORIES = [
  "All",
  "Dairy & Bread",
  "Fruits & Veggies",
  "Snacks & Munchies",
  "Cold Drinks & Juice",
  "Atta, Rice & Dal",
  "Daily Essentials"
];

const DEFAULT_PRODUCTS = [
  {
    id: "def-1",
    name: "Farm Fresh Milk 500ml",
    price: 28,
    mrp: 30,
    unit: "500 ml",
    category: "Dairy & Bread",
    badge: "12 MINS",
    imageUrl: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-2",
    name: "Brown Sandwich Bread",
    price: 45,
    mrp: 50,
    unit: "400 g",
    category: "Dairy & Bread",
    badge: "12 MINS",
    imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-3",
    name: "Crisp Red Apples",
    price: 110,
    mrp: 130,
    unit: "1 kg",
    category: "Fruits & Veggies",
    badge: "FRESH",
    imageUrl: "https://images.unsplash.com/photo-1567306226416-28f0ebce88ce?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-4",
    name: "Fresh Ripe Tomatoes",
    price: 32,
    mrp: 40,
    unit: "500 g",
    category: "Fruits & Veggies",
    badge: "FRESH",
    imageUrl: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-5",
    name: "Salted Potato Chips",
    price: 20,
    mrp: 20,
    unit: "52 g",
    category: "Snacks & Munchies",
    badge: "FAST",
    imageUrl: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-6",
    name: "Chocolate Cookies Pack",
    price: 35,
    mrp: 40,
    unit: "120 g",
    category: "Snacks & Munchies",
    badge: "POPULAR",
    imageUrl: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-7",
    name: "Chilled Cola Bottle",
    price: 40,
    mrp: 40,
    unit: "750 ml",
    category: "Cold Drinks & Juice",
    badge: "CHILLED",
    imageUrl: "https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-8",
    name: "Fresh Orange Juice",
    price: 65,
    mrp: 75,
    unit: "1 L",
    category: "Cold Drinks & Juice",
    badge: "12 MINS",
    imageUrl: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-9",
    name: "Whole Wheat Chakki Atta",
    price: 235,
    mrp: 260,
    unit: "5 kg",
    category: "Atta, Rice & Dal",
    badge: "SAVER",
    imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-10",
    name: "Basmati Rice Pouch",
    price: 145,
    mrp: 165,
    unit: "1 kg",
    category: "Atta, Rice & Dal",
    badge: "DAILY",
    imageUrl: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-11",
    name: "Dishwash Gel Bottle",
    price: 95,
    mrp: 110,
    unit: "500 ml",
    category: "Daily Essentials",
    badge: "15 MINS",
    imageUrl: "https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "def-12",
    name: "Soft Tissue Box",
    price: 75,
    mrp: 90,
    unit: "200 pulls",
    category: "Daily Essentials",
    badge: "HOME",
    imageUrl: "https://images.unsplash.com/photo-1583947581924-860bda6a26df?auto=format&fit=crop&w=600&q=80"
  }
];

const ORDER_STAGES = [
  "Order Placed",
  "Packed at Store",
  "Out for Delivery",
  "Delivered"
];

let db = null;
try {
  const hasRealKeys =
    Boolean(firebaseConfig.apiKey) &&
    Boolean(firebaseConfig.appId) &&
    !firebaseConfig.apiKey.startsWith("PASTE_") &&
    !firebaseConfig.appId.startsWith("PASTE_");
  if (hasRealKeys) {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  }
} catch (err) {
  console.warn("Firebase init skipped:", err);
}

let currentUser = loadUserSession();
let isAdminUnlocked = localStorage.getItem(ADMIN_FLAG_KEY) === "true";
let targetMarginPct = Number(localStorage.getItem(MARGIN_GOAL_KEY)) || 18;
let firestoreProducts = [];
let remoteOrders = [];
let localOrders = loadLocalOrders();
let cart = {};
let selectedCategory = "All";
let searchQuery = "";
let brandTapCount = 0;
let brandTapTimer = null;

const els = {
  toast: document.getElementById("toast"),
  loginScreen: document.getElementById("loginScreen"),
  loginForm: document.getElementById("loginForm"),
  phoneInput: document.getElementById("phoneInput"),
  nameInput: document.getElementById("nameInput"),
  appShell: document.getElementById("appShell"),
  brandTapZone: document.getElementById("brandTapZone"),
  ordersBtn: document.getElementById("ordersBtn"),
  activeOrderDot: document.getElementById("activeOrderDot"),
  userBadgeBtn: document.getElementById("userBadgeBtn"),
  userPhoneLabel: document.getElementById("userPhoneLabel"),
  searchInput: document.getElementById("searchInput"),
  clearSearchBtn: document.getElementById("clearSearchBtn"),
  categoryBar: document.getElementById("categoryBar"),
  catalogHeading: document.getElementById("catalogHeading"),
  productCount: document.getElementById("productCount"),
  productGrid: document.getElementById("productGrid"),
  liveOrderStrip: document.getElementById("liveOrderStrip"),
  liveOrderTitle: document.getElementById("liveOrderTitle"),
  liveOrderSub: document.getElementById("liveOrderSub"),
  openOrdersFromBanner: document.getElementById("openOrdersFromBanner"),
  floatingCartBar: document.getElementById("floatingCartBar"),
  openCartBtn: document.getElementById("openCartBtn"),
  cartTotalQty: document.getElementById("cartTotalQty"),
  cartItemSummary: document.getElementById("cartItemSummary"),
  cartSubtotal: document.getElementById("cartSubtotal"),
  cartModal: document.getElementById("cartModal"),
  closeCartBtn: document.getElementById("closeCartBtn"),
  cartItemsList: document.getElementById("cartItemsList"),
  checkoutSection: document.getElementById("checkoutSection"),
  addressInput: document.getElementById("addressInput"),
  billItemsTotal: document.getElementById("billItemsTotal"),
  billDeliveryFee: document.getElementById("billDeliveryFee"),
  billGrandTotal: document.getElementById("billGrandTotal"),
  placeOrderBtn: document.getElementById("placeOrderBtn"),
  ordersModal: document.getElementById("ordersModal"),
  closeOrdersBtn: document.getElementById("closeOrdersBtn"),
  ordersList: document.getElementById("ordersList"),
  accountModal: document.getElementById("accountModal"),
  closeAccountBtn: document.getElementById("closeAccountBtn"),
  accountNameText: document.getElementById("accountNameText"),
  accountPhoneText: document.getElementById("accountPhoneText"),
  logoutBtn: document.getElementById("logoutBtn"),
  pinModal: document.getElementById("pinModal"),
  closePinBtn: document.getElementById("closePinBtn"),
  pinForm: document.getElementById("pinForm"),
  pinInput: document.getElementById("pinInput"),
  adminModal: document.getElementById("adminModal"),
  closeAdminBtn: document.getElementById("closeAdminBtn"),
  lockAdminBtn: document.getElementById("lockAdminBtn"),
  tabOrders: document.getElementById("tabOrders"),
  tabProducts: document.getElementById("tabProducts"),
  tabStats: document.getElementById("tabStats"),
  adminOrdersView: document.getElementById("adminOrdersView"),
  adminProductsView: document.getElementById("adminProductsView"),
  adminStatsView: document.getElementById("adminStatsView"),
  addProductForm: document.getElementById("addProductForm"),
  prodName: document.getElementById("prodName"),
  prodPrice: document.getElementById("prodPrice"),
  prodMrp: document.getElementById("prodMrp"),
  prodUnit: document.getElementById("prodUnit"),
  prodCategory: document.getElementById("prodCategory"),
  prodImage: document.getElementById("prodImage"),
  prodBadge: document.getElementById("prodBadge"),
  prodEmoji: document.getElementById("prodEmoji"),
  adminProductList: document.getElementById("adminProductList")
};

function showToast(msg) {
  if (!els.toast) return;
  els.toast.textContent = msg;
  els.toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => els.toast.classList.remove("show"), 2400);
}

function loadUserSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
  } catch {
    return null;
  }
}

function saveUserSession(user) {
  currentUser = user;
  try {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage quota issues
  }
}

function loadLocalOrders() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveLocalOrders(list) {
  localOrders = list;
  try {
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota issues
  }
}

function getMergedOrders() {
  const map = new Map();
  [...remoteOrders, ...localOrders].forEach((ord) => {
    if (ord && ord.id && !map.has(ord.id)) {
      map.set(ord.id, ord);
    }
  });
  return Array.from(map.values());
}

function normalizeTenDigitIndianPhone(raw) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits.length === 10 ? digits : "";
}

function syncScreenVisibility() {
  if (currentUser && currentUser.phone) {
    els.loginScreen?.classList.add("hidden");
    els.appShell?.classList.remove("hidden");
    if (els.userPhoneLabel) els.userPhoneLabel.textContent = `+91 ${currentUser.phone}`;
    if (els.accountNameText) els.accountNameText.textContent = currentUser.name || "Quick On Door Customer";
    if (els.accountPhoneText) els.accountPhoneText.textContent = `+91 ${currentUser.phone}`;
    if (els.addressInput && currentUser.address && !els.addressInput.value) {
      els.addressInput.value = currentUser.address;
    }
  } else {
    els.appShell?.classList.add("hidden");
    els.loginScreen?.classList.remove("hidden");
  }
}

function getCatalogProducts() {
  return firestoreProducts.length > 0 ? firestoreProducts : DEFAULT_PRODUCTS;
}

function resolvePhoto(item) {
  return item?.imageUrl && String(item.imageUrl).trim() ? String(item.imageUrl).trim() : FALLBACK_PHOTO;
}

function renderCategories() {
  if (!els.categoryBar) return;
  els.categoryBar.innerHTML = "";
  CATEGORIES.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cat-pill ${selectedCategory === cat ? "active" : ""}`;
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      selectedCategory = cat;
      renderCategories();
      renderProducts();
    });
    els.categoryBar.appendChild(btn);
  });
}

function renderProducts() {
  if (!els.productGrid) return;
  const list = getCatalogProducts();
  const q = searchQuery.trim().toLowerCase();

  const filtered = list.filter((item) => {
    const matchesCat = selectedCategory === "All" || item.category === selectedCategory;
    const matchesQuery =
      !q ||
      (item.name || "").toLowerCase().includes(q) ||
      (item.category || "").toLowerCase().includes(q) ||
      (item.unit || "").toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  if (els.catalogHeading) {
    els.catalogHeading.textContent = q
      ? `Results for "${searchQuery.trim()}"`
      : selectedCategory === "All"
        ? "All Products"
        : selectedCategory;
  }
  if (els.productCount) {
    els.productCount.textContent = `${filtered.length} item${filtered.length === 1 ? "" : "s"}`;
  }

  if (filtered.length === 0) {
    els.productGrid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">No matching items found. Try another search or category.</div>`;
    return;
  }

  els.productGrid.innerHTML = "";
  filtered.forEach((item) => {
    const inCart = cart[item.id];
    const qty = inCart ? inCart.qty : 0;
    const photoSrc = resolvePhoto(item);

    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div>
        <div class="prod-img-wrap">
          <img class="prod-photo" src="${escapeHtml(photoSrc)}" alt="${escapeHtml(item.name)}" loading="lazy" />
          <span class="prod-badge">${escapeHtml(item.badge || "FAST")}</span>
        </div>
        <h3 class="prod-title">${escapeHtml(item.name)}</h3>
        <div class="prod-unit">${escapeHtml(item.unit || "1 pack")}</div>
      </div>
      <div class="prod-bottom">
        <div>
          <span class="prod-price">₹${Number(item.price || 0)}</span>
          ${item.mrp && Number(item.mrp) > Number(item.price) ? `<span class="prod-mrp">₹${Number(item.mrp)}</span>` : ""}
        </div>
        <div class="action-slot"></div>
      </div>
    `;

    const imgEl = card.querySelector(".prod-photo");
    imgEl?.addEventListener("error", () => {
      if (imgEl.src !== FALLBACK_PHOTO) {
        imgEl.src = FALLBACK_PHOTO;
      }
    });

    const slot = card.querySelector(".action-slot");
    if (slot) {
      if (qty === 0) {
        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "add-btn";
        addBtn.textContent = "ADD";
        addBtn.addEventListener("click", () => updateQty(item, 1));
        slot.appendChild(addBtn);
      } else {
        const stepper = document.createElement("div");
        stepper.className = "stepper";
        stepper.innerHTML = `
          <button type="button" aria-label="Decrease quantity">−</button>
          <span>${qty}</span>
          <button type="button" aria-label="Increase quantity">+</button>
        `;
        const [minusBtn, , plusBtn] = stepper.children;
        minusBtn?.addEventListener("click", () => updateQty(item, qty - 1));
        plusBtn?.addEventListener("click", () => updateQty(item, qty + 1));
        slot.appendChild(stepper);
      }
    }

    els.productGrid.appendChild(card);
  });
}

function updateQty(product, nextQty) {
  if (nextQty <= 0) {
    delete cart[product.id];
  } else {
    cart[product.id] = { product, qty: nextQty };
  }
  renderProducts();
  renderCartBar();
  if (els.cartModal && !els.cartModal.classList.contains("hidden")) {
    renderCartModal();
  }
}

function getCartSummary() {
  const entries = Object.values(cart);
  const totalQty = entries.reduce((sum, e) => sum + e.qty, 0);
  const itemsTotal = entries.reduce((sum, e) => sum + Number(e.product.price || 0) * e.qty, 0);
  return { entries, totalQty, itemsTotal };
}

function renderCartBar() {
  if (!els.floatingCartBar) return;
  const { totalQty, itemsTotal } = getCartSummary();
  if (totalQty === 0) {
    els.floatingCartBar.classList.add("hidden");
    return;
  }
  els.floatingCartBar.classList.remove("hidden");
  if (els.cartTotalQty) els.cartTotalQty.textContent = String(totalQty);
  if (els.cartItemSummary) els.cartItemSummary.textContent = `${totalQty} item${totalQty === 1 ? "" : "s"}`;
  if (els.cartSubtotal) els.cartSubtotal.textContent = `₹${itemsTotal}`;
}

function openModal(modalEl) {
  modalEl?.classList.remove("hidden");
}

function closeModal(modalEl) {
  modalEl?.classList.add("hidden");
}

function renderCartModal() {
  if (!els.cartItemsList || !els.checkoutSection) return;
  const { entries, itemsTotal } = getCartSummary();
  if (entries.length === 0) {
    els.cartItemsList.innerHTML = `<div class="empty-state">Your cart is empty. Add items from the store!</div>`;
    els.checkoutSection.classList.add("hidden");
    return;
  }

  els.checkoutSection.classList.remove("hidden");
  els.cartItemsList.innerHTML = entries
    .map(
      ({ product, qty }) => `
      <div class="cart-row">
        <div class="cart-item-info">
          <img class="cart-thumb" src="${escapeHtml(resolvePhoto(product))}" alt="${escapeHtml(product.name)}" />
          <div>
            <div style="font-weight:700;font-size:14px;">${escapeHtml(product.name)}</div>
            <div style="font-size:12px;color:var(--muted);">₹${Number(product.price)} × ${qty} = <strong>₹${Number(product.price) * qty}</strong></div>
          </div>
        </div>
        <div class="stepper">
          <button type="button" data-cart-minus="${escapeHtml(product.id)}">−</button>
          <span>${qty}</span>
          <button type="button" data-cart-plus="${escapeHtml(product.id)}">+</button>
        </div>
      </div>
    `
    )
    .join("");

  els.cartItemsList.querySelectorAll("[data-cart-minus]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-cart-minus");
      if (cart[id]) updateQty(cart[id].product, cart[id].qty - 1);
    });
  });

  els.cartItemsList.querySelectorAll("[data-cart-plus]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-cart-plus");
      if (cart[id]) updateQty(cart[id].product, cart[id].qty + 1);
    });
  });

  const grandTotal = itemsTotal + DELIVERY_FEE;
  if (els.billItemsTotal) els.billItemsTotal.textContent = `₹${itemsTotal}`;
  if (els.billDeliveryFee) els.billDeliveryFee.textContent = `₹${DELIVERY_FEE}`;
  if (els.billGrandTotal) els.billGrandTotal.textContent = `₹${grandTotal}`;
}

async function handlePlaceOrder() {
  if (!currentUser || !currentUser.phone) {
    showToast("Please sign in with +91 mobile first");
    return;
  }
  const { entries, itemsTotal } = getCartSummary();
  if (entries.length === 0) {
    showToast("Cart is empty");
    return;
  }
  const address = els.addressInput?.value.trim() || "";
  if (!address) {
    showToast("Please enter delivery address");
    els.addressInput?.focus();
    return;
  }

  if (els.placeOrderBtn) {
    els.placeOrderBtn.disabled = true;
    els.placeOrderBtn.textContent = "Placing Order...";
  }

  const itemsPayload = entries.map(({ product, qty }) => ({
    id: product.id,
    name: product.name,
    price: Number(product.price || 0),
    unit: product.unit || "1 pack",
    qty
  }));

  const localId = `loc-${Date.now()}`;
  const orderRecord = {
    id: localId,
    phone: currentUser.phone,
    customerName: currentUser.name || "Customer",
    address,
    items: itemsPayload,
    itemsTotal,
    deliveryFee: DELIVERY_FEE,
    total: itemsTotal + DELIVERY_FEE,
    status: ORDER_STAGES[0],
    createdIso: new Date().toISOString()
  };

  try {
    if (db) {
      await addDoc(collection(db, "orders"), {
        ...orderRecord,
        createdAt: serverTimestamp()
      });
    } else {
      saveLocalOrders([orderRecord, ...localOrders]);
    }

    saveUserSession({ ...currentUser, address });
    cart = {};
    renderProducts();
    renderCartBar();
    closeModal(els.
