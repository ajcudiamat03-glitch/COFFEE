// Cafe no Basko — Core Frontend Application Logic & Local Database
// Persists session, users, cart, orders, appeals, and notifications in localStorage / sessionStorage.

// --- Auto-inject SweetAlert2 if not already loaded ---
(function () {
  if (typeof Swal === 'undefined' && !document.querySelector('script[src*="sweetalert2"]')) {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11';
    s.async = false;
    document.head.appendChild(s);
  }
})();

// --- Menu Database ---
const MENU = [
  {
    id: 1,
    name: "Cappuccino",
    category: "Coffee",
    price: 150.00,
    description: "Espresso topped with a thick layer of silky steamed milk foam.",
    image: "static/images/cappuccino.jpg",
    customizable_sugar: true,
    sizes: { "Small": 0.0, "Medium": 15.0, "Large": 30.0 }
  },
  {
    id: 2,
    name: "Caramel Frappe",
    category: "Coffee",
    price: 150.00,
    description: "Blended iced coffee swirled with caramel and topped with whipped cream.",
    image: "static/images/caramel-frappe.jpg",
    customizable_sugar: true,
    sizes: { "Small": 0.0, "Medium": 20.0, "Large": 40.0 }
  },
  {
    id: 3,
    name: "Caffe Latte",
    category: "Coffee",
    price: 100.00,
    description: "Espresso and steamed milk with a delicate layer of foam on top.",
    image: "static/images/latte.jpg",
    customizable_sugar: true,
    sizes: { "Small": 0.0, "Medium": 15.0, "Large": 30.0 }
  },
  {
    id: 4,
    name: "Americano",
    category: "Coffee",
    price: 80.00,
    description: "Espresso lengthened with hot water for a clean, bold cup.",
    image: "static/images/americano.jpg",
    customizable_sugar: true,
    sizes: { "Small": 0.0, "Medium": 15.0, "Large": 25.0 }
  },
  {
    id: 5,
    name: "Chocolate Cake",
    category: "Pastry",
    price: 75.00,
    description: "Rich, fudgy chocolate cake with a glossy ganache top.",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&q=80",
    customizable_sugar: false,
    sizes: null
  },
  {
    id: 6,
    name: "Veg Sandwich",
    category: "Food",
    price: 165.00,
    description: "Grilled multigrain bread layered with fresh garden vegetables.",
    image: "https://images.unsplash.com/photo-1539252554453-80ab65ce3586?w=600&q=80",
    customizable_sugar: false,
    sizes: null
  },
  {
    id: 7,
    name: "Blueberry Muffin",
    category: "Pastry",
    price: 60.00,
    description: "Soft, buttery muffin packed with juicy blueberries.",
    image: "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=600&q=80",
    customizable_sugar: false,
    sizes: null
  },
  {
    id: 8,
    name: "Iced Mocha",
    category: "Coffee",
    price: 150.00,
    description: "Espresso, chocolate, and cold milk over ice, finished with cream.",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80",
    customizable_sugar: true,
    sizes: { "Small": 0.0, "Medium": 15.0, "Large": 30.0 }
  },
  // Seasonal Items
  {
    id: 9,
    name: "Hojicha Caramel Latte",
    category: "Seasonal",
    price: 160.00,
    description: "Roasted green tea latte swirled with rich caramel and velvet foam.",
    image: "static/images/hojicha-latte.jpg",
    customizable_sugar: true,
    sizes: { "Small": 0.0, "Medium": 15.0, "Large": 30.0 },
    is_seasonal: true
  },
  {
    id: 10,
    name: "Sakura Blossom Latte",
    category: "Seasonal",
    price: 170.00,
    description: "Creamy white chocolate latte with cherry blossom notes and pink petals.",
    image: "static/images/sakura-latte.jpg",
    customizable_sugar: true,
    sizes: { "Small": 0.0, "Medium": 15.0, "Large": 30.0 },
    is_seasonal: true
  },
  {
    id: 11,
    name: "Chestnut Spiced Macchiato",
    category: "Seasonal",
    price: 180.00,
    description: "Layers of hot milk, espresso, warm spices, and roasted chestnut drizzle.",
    image: "static/images/chestnut-macchiato.jpg",
    customizable_sugar: true,
    sizes: { "Small": 0.0, "Medium": 20.0, "Large": 40.0 },
    is_seasonal: true
  }
];

const SUGAR_LEVELS = ["No sugar", "Less sugar", "Normal", "Extra sweet"];
// Delivery order status steps
const DELIVERY_STATUS_STEPS = ["Received", "Preparing", "Delivering", "Delivered"];
// Pickup order status steps
const STATUS_STEPS = ["Received", "Preparing", "Ready for Pickup", "Completed"];

const COUPONS = {
  "BASKOLOVE": { type: "percentage", value: 15 },
  "FIRSTBREW": { type: "percentage", value: 10 },
  "COFFEEWEEK": { type: "flat", value: 50 }
};

// --- Database Simulators ---
function getStorage(key, defaultVal) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultVal;
}

function setStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Users
function getUsers() {
  const users = getStorage("cafe_users", null);
  const defaultUsers = {
    "admin@cafe.com": {
      name: "Admin User",
      email: "admin@cafe.com",
      password: "adminpassword",
      role: "admin",
      phone: "09123456789",
      street: "123 Espresso St.",
      barangay: "San Jose",
      city: "Dasmariñas",
      postal_code: "4114"
    },
    "cashier@cafe.com": {
      name: "Jane Cashier",
      email: "cashier@cafe.com",
      password: "password123",
      role: "cashier",
      phone: "09234567890",
      street: "456 Robusta Rd.",
      barangay: "San Jose",
      city: "Dasmariñas",
      postal_code: "4114"
    },
    "hr@cafe.com": {
      name: "HR Manager",
      email: "hr@cafe.com",
      password: "hrpassword",
      role: "hr",
      phone: "09170001122",
      street: "Langtaan L",
      barangay: "San Jose",
      city: "Dasmariñas",
      postal_code: "4114"
    },
    "inventory@cafe.com": {
      name: "Inventory Manager",
      email: "inventory@cafe.com",
      password: "invpassword",
      role: "inventory",
      phone: "09179998877",
      street: "Ivatan Stone Rd.",
      barangay: "San Jose",
      city: "Dasmariñas",
      postal_code: "4114"
    },
    "test@example.com": {
      name: "Test Customer",
      email: "test@example.com",
      password: "password",
      role: "customer",
      phone: "09345678901",
      street: "789 Arabica Ln.",
      barangay: "San Jose",
      city: "Dasmariñas",
      postal_code: "4114"
    }
  };

  if (!users || Object.keys(users).length === 0) {
    saveUsers(defaultUsers);
    return defaultUsers;
  }

  // Ensure default system accounts always exist
  let updated = false;
  for (const [email, uData] of Object.entries(defaultUsers)) {
    if (!users[email]) {
      users[email] = uData;
      updated = true;
    }
  }
  if (updated) saveUsers(users);
  return users;
}

function saveUsers(users) {
  setStorage("cafe_users", users);
}

function registerUser(name, email, password, phone = "") {
  const users = getUsers();
  const lowerEmail = email.trim().toLowerCase();
  if (users[lowerEmail]) {
    return { success: false, message: "An account with that email already exists." };
  }
  users[lowerEmail] = { 
    name: name.trim(), 
    email: lowerEmail, 
    password: password, 
    phone: phone,
    street: "",
    barangay: "",
    city: "",
    postal_code: ""
  };
  saveUsers(users);
  setCurrentUser(lowerEmail);
  return { success: true };
}

// Login
function loginUser(email, password) {
  const users = getUsers();
  const lowerEmail = email.trim().toLowerCase();
  const user = users[lowerEmail];
  if (!user || user.password !== password) {
    return { success: false, message: "Email or password is incorrect." };
  }
  setCurrentUser(lowerEmail);
  return { success: true };
}

// Update Profile
function updateProfile(name, password, phone, street, barangay, city, postal_code) {
  const email = getCurrentUserEmail();
  if (!email) return false;
  const users = getUsers();
  if (users[email]) {
    if (name) users[email].name = name.trim();
    if (password) users[email].password = password;
    if (phone !== undefined) users[email].phone = phone.trim();
    if (street !== undefined) users[email].street = street.trim();
    if (barangay !== undefined) users[email].barangay = barangay.trim();
    if (city !== undefined) users[email].city = city.trim();
    if (postal_code !== undefined) users[email].postal_code = postal_code.trim();
    saveUsers(users);
    return true;
  }
  return false;
}

// Session Current User
function getCurrentUserEmail() {
  return sessionStorage.getItem("cafe_user_email") || null;
}

function setCurrentUser(email) {
  if (email) {
    sessionStorage.setItem("cafe_user_email", email.trim().toLowerCase());
  } else {
    sessionStorage.removeItem("cafe_user_email");
  }
}

function getCurrentUser() {
  const email = getCurrentUserEmail();
  if (!email) return null;
  const users = getUsers();
  return users[email] || null;
}

// Logout helper with SweetAlert confirmation
function logout() {
  if (typeof Swal !== 'undefined') {
    Swal.fire({
      title: 'Log out?',
      text: 'Are you sure you want to log out of Cafe no Basko?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#c9a96e',
      cancelButtonColor: '#aaa',
      confirmButtonText: 'Yes, log me out',
      cancelButtonText: 'Stay logged in',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        setCurrentUser(null);
        sessionStorage.removeItem("cafe_cart");
        Swal.fire({
          icon: 'success',
          title: 'Logged out ☕',
          text: 'See you next time!',
          showConfirmButton: false,
          timer: 1500,
          timerProgressBar: true
        }).then(() => {
          window.location.href = "login.html";
        });
      }
    });
  } else {
    if (confirm("Are you sure you want to log out?")) {
      setCurrentUser(null);
      sessionStorage.removeItem("cafe_cart");
      window.location.href = "login.html";
    }
  }
}

// Wishlist & Favorites System
function getFavorites(email) {
  if (!email) return [];
  return getStorage(`cafe_favorites_${email.trim().toLowerCase()}`, []);
}

function saveFavorites(email, favorites) {
  if (!email) return;
  setStorage(`cafe_favorites_${email.trim().toLowerCase()}`, favorites);
}

function toggleFavorite(itemId) {
  const email = getCurrentUserEmail();
  if (!email) return false;
  let favorites = getFavorites(email);
  const idx = favorites.indexOf(itemId);
  let isFav = false;
  if (idx > -1) {
    favorites.splice(idx, 1);
  } else {
    favorites.push(itemId);
    isFav = true;
  }
  saveFavorites(email, favorites);
  return isFav;
}

function isFavorite(itemId) {
  const email = getCurrentUserEmail();
  if (!email) return false;
  const favorites = getFavorites(email);
  return favorites.includes(itemId);
}

// Coupon System
function validateCoupon(code, subtotal) {
  const normalizedCode = code.trim().toUpperCase();
  const coupon = COUPONS[normalizedCode];
  if (!coupon) return { success: false, message: "Invalid coupon code." };
  
  let discount = 0;
  if (coupon.type === "percentage") {
    discount = Math.round(subtotal * (coupon.value / 100) * 100) / 100;
  } else if (coupon.type === "flat") {
    discount = Math.min(subtotal, coupon.value);
  }
  return { success: true, discount: discount, code: normalizedCode };
}

// Reviews System
function getReviews(itemId) {
  return getStorage(`cafe_reviews_${itemId}`, [
    { author: "Emi Suzuki", stars: 5, date: "2026-06-25", text: "This reminds me so much of traditional kissaten cafes in Tokyo. Rich and calming flavor!" },
    { author: "Jose Santos", stars: 4, date: "2026-06-28", text: "Extremely smooth texture. Perfect for a slow morning brew." }
  ]);
}

function addReview(itemId, author, stars, text) {
  const reviews = getReviews(itemId);
  reviews.push({
    author: author,
    stars: parseInt(stars) || 5,
    date: new Date().toISOString().split("T")[0],
    text: text
  });
  setStorage(`cafe_reviews_${itemId}`, reviews);
  return true;
}

function getAverageRating(itemId) {
  const reviews = getReviews(itemId);
  if (reviews.length === 0) return 0;
  const sum = reviews.reduce((acc, r) => acc + r.stars, 0);
  return Math.round((sum / reviews.length) * 10) / 10;
}

// Cart Management (Session Storage)
function getCart() {
  const cart = sessionStorage.getItem("cafe_cart");
  return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
  sessionStorage.setItem("cafe_cart", JSON.stringify(cart));
  updateHeaderCartCount();
}

function getCartTotal() {
  const cart = getCart();
  return cart.reduce((total, line) => total + line.line_total, 0);
}

function getCartCount() {
  const cart = getCart();
  return cart.reduce((count, line) => count + line.qty, 0);
}

function addToCart(itemId, qty, size, sugar) {
  const item = MENU.find(m => m.id === itemId);
  if (!item) return false;

  qty = Math.max(1, parseInt(qty) || 1);
  let unitPrice = item.price;
  if (item.sizes && size && item.sizes[size] !== undefined) {
    unitPrice += item.sizes[size];
  }

  const lineTotal = Math.round(unitPrice * qty * 100) / 100;
  const cart = getCart();
  
  const lineId = Math.random().toString(36).substring(2, 10).toUpperCase();
  cart.push({
    line_id: lineId,
    item_id: item.id,
    name: item.name,
    image: item.image,
    size: size || null,
    sugar: sugar || null,
    qty: qty,
    unit_price: Math.round(unitPrice * 100) / 100,
    line_total: lineTotal
  });

  saveCart(cart);
  return true;
}

function updateCartQty(lineId, qty) {
  const cart = getCart();
  qty = Math.max(1, parseInt(qty) || 1);
  const line = cart.find(l => l.line_id === lineId);
  if (line) {
    line.qty = qty;
    line.line_total = Math.round(line.unit_price * qty * 100) / 100;
    saveCart(cart);
    return true;
  }
  return false;
}

function removeFromCart(lineId) {
  let cart = getCart();
  cart = cart.filter(l => l.line_id !== lineId);
  saveCart(cart);
}

// Orders (LocalStorage)
function getOrders() {
  return getStorage("cafe_orders", []);
}

function saveOrders(orders) {
  setStorage("cafe_orders", orders);
}

function getOrderById(orderId) {
  const orders = getOrders();
  return orders.find(o => o.order_id === orderId.toUpperCase()) || null;
}

// Place Order — supports both pickup and delivery
function placeOrder(name, email, note, street, barangay, city, couponCode = "", deliveryOption = "delivery", pickupTime = "", postal = "") {
  const cart = getCart();
  if (cart.length === 0) return null;

  const orderId = Math.random().toString(36).substring(2, 10).toUpperCase();
  const orders = getOrders();
  
  const subtotal = getCartTotal();
  
  // Recalculate coupon discount
  let couponDiscount = 0;
  if (couponCode) {
    const couponVal = validateCoupon(couponCode, subtotal);
    if (couponVal.success) {
      couponDiscount = couponVal.discount;
    }
  }

  const deliveryFee = deliveryOption === "delivery" ? 50.00 : 0.00;
  const finalTotal = Math.max(0, subtotal - couponDiscount + deliveryFee);

  // Build full address string for display
  const delivery_address = [street, barangay, city, postal].filter(Boolean).join(", ");
  
  const newOrder = {
    order_id: orderId,
    customer_name: name.trim(),
    customer_email: email.trim().toLowerCase(),
    note: note.trim(),
    line_items: [...cart],
    subtotal: subtotal,
    coupon_code: couponCode || null,
    coupon_discount: couponDiscount,
    delivery_option: deliveryOption,
    street: street,
    barangay: barangay,
    city: city,
    postal_code: postal,
    delivery_address: delivery_address,
    delivery_fee: deliveryFee,
    pickup_time: pickupTime || null,
    total: Math.round(finalTotal * 100) / 100,
    status: "Received",
    placed_at: new Date().toISOString()
  };

  orders.push(newOrder);
  saveOrders(orders);
  
  saveCart([]);
  
  return orderId;
}

// Advancing Order Status triggers Delivered notifications
function advanceOrderStatus(orderId) {
  const orders = getOrders();
  const order = orders.find(o => o.order_id === orderId.toUpperCase());
  if (order) {
    const steps = order.delivery_option === "delivery" ? DELIVERY_STATUS_STEPS : STATUS_STEPS;
    const idx = steps.indexOf(order.status);
    if (idx !== -1 && idx < steps.length - 1) {
      order.status = steps[idx + 1];
      saveOrders(orders);

      // Trigger notification on final status
      if (order.status === "Delivered") {
        createNotification(
          order.customer_email,
          "Order Delivered 🛵",
          `Your order #${order.order_id} has been marked as delivered. Did you receive your order?`,
          order.order_id
        );
      } else if (order.status === "Completed") {
        createNotification(
          order.customer_email,
          "Order Completed ✅",
          `Your order #${order.order_id} is ready and has been picked up. Thank you for visiting Cafe no Basko!`,
          order.order_id
        );
      }
      return order.status;
    }
  }
  return null;
}

// Notification System Simulators
function getNotifications() {
  return getStorage("cafe_notifications", []);
}

function saveNotifications(notifications) {
  setStorage("cafe_notifications", notifications);
}

function createNotification(email, title, message, orderId = null) {
  const notifications = getNotifications();
  notifications.push({
    notification_id: Math.random().toString(36).substring(2, 10).toUpperCase(),
    email: email.trim().toLowerCase(),
    title,
    message,
    order_id: orderId,
    is_read: false,
    created_at: new Date().toISOString()
  });
  saveNotifications(notifications);
}

// Delivery Appeals Simulators
function getAppeals() {
  return getStorage("cafe_appeals", []);
}

function saveAppeals(appeals) {
  setStorage("cafe_appeals", appeals);
}

function submitAppeal(orderId, reason, evidenceImage) {
  const appeals = getAppeals();
  const appeal = {
    appeal_id: Math.random().toString(36).substring(2, 10).toUpperCase(),
    order_id: orderId,
    reason,
    evidence_image: evidenceImage || null,
    status: 'Pending',
    created_at: new Date().toISOString(),
    resolved_at: null
  };
  appeals.push(appeal);
  saveAppeals(appeals);

  // Update order status context or appeal tracking
  return appeal;
}

// Seeding Initial Data
function seedDatabase() {
  const users = getUsers();
  if (Object.keys(users).length === 0) {
    users["test@example.com"] = { 
      name: "Test Customer", 
      email: "test@example.com", 
      password: "password",
      phone: "09123456789",
      street: "123 Espresso Lane",
      barangay: "San Jose",
      city: "Dasmariñas",
      postal_code: "4114"
    };
    saveUsers(users);
  }
  
  const orders = getOrders();
  if (orders.length === 0) {
    const seedOrders = [
      {
        order_id: "ORD-1001",
        customer_name: "Test Customer",
        customer_email: "test@example.com",
        note: "Warm cup please.",
        line_items: [
          { line_id: "L1", item_id: 1, name: "Cappuccino", image: "static/images/cappuccino.jpg", size: "Medium", sugar: "Normal", qty: 2, unit_price: 165.00, line_total: 330.00 }
        ],
        subtotal: 330.00,
        coupon_code: null,
        coupon_discount: 0,
        delivery_option: "delivery",
        street: "123 Espresso Lane",
        barangay: "San Jose",
        city: "Dasmariñas",
        delivery_fee: 50.00,
        total: 380.00,
        status: "Delivered",
        placed_at: new Date(Date.now() - 7200000).toISOString()
      },
      {
        order_id: "ORD-1002",
        customer_name: "Test Customer",
        customer_email: "test@example.com",
        note: "Gate code #1234",
        line_items: [
          { line_id: "L2", item_id: 2, name: "Caramel Frappe", image: "static/images/caramel-frappe.jpg", size: "Large", sugar: "Extra sweet", qty: 1, unit_price: 190.00, line_total: 190.00 }
        ],
        subtotal: 190.00,
        coupon_code: "BASKOLOVE",
        coupon_discount: 28.50,
        delivery_option: "delivery",
        street: "123 Espresso Lane",
        barangay: "San Jose",
        city: "Dasmariñas",
        delivery_fee: 50.00,
        total: 211.50,
        status: "Preparing",
        placed_at: new Date(Date.now() - 1800000).toISOString()
      }
    ];
    saveOrders(seedOrders);

    // Seed automatic receipt notification for Delivered order
    createNotification(
      "test@example.com",
      "Order Delivered",
      "Your order has been marked as delivered. Did you receive your order?",
      "ORD-1001"
    );
  }
}

// Flash Message Simulator
function flashMessage(text, category = "success") {
  if (typeof Swal !== 'undefined') {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: category,
      title: text,
      showConfirmButton: false,
      timer: 3000
    });
  } else {
    sessionStorage.setItem("cafe_flash", JSON.stringify({ text, category }));
  }
}

function renderFlashMessages() {
  const flashData = sessionStorage.getItem("cafe_flash");
  if (flashData) {
    const flash = JSON.parse(flashData);
    sessionStorage.removeItem("cafe_flash");
    flashMessage(flash.text, flash.category);
  }
}

// Auth modal overlay
let pendingRedirectUrl = null;

function openAuthGate(evt, nextUrl) {
  if (evt) evt.preventDefault();
  const overlay = document.getElementById('authGateOverlay');
  const signInLink = document.getElementById('authGateSignIn');
  pendingRedirectUrl = nextUrl;
  if (signInLink && nextUrl) {
    signInLink.href = 'login.html?next=' + encodeURIComponent(nextUrl);
  }
  if (overlay) overlay.classList.add('is-open');
}

function closeAuthGate() {
  const overlay = document.getElementById('authGateOverlay');
  if (overlay) overlay.classList.remove('is-open');
  pendingRedirectUrl = null;
}

function handleTrackOrderClick(evt) {
  evt.preventDefault();
  const user = getCurrentUser();
  if (user) {
    window.location.href = "track.html";
  } else {
    openAuthGate(evt, "track.html");
  }
}

// Header & Footer injection (no guest cart, logo.jpg, no points nav)
function updateHeaderCartCount() {
  const countEls = [document.getElementById("cart-count"), document.getElementById("float-cart-count")];
  const count = getCartCount();
  countEls.forEach(el => {
    if (el) {
      el.textContent = count;
      if (el.classList.contains("floating-cart-badge")) {
        el.style.display = count > 0 ? "flex" : "none";
      }
    }
  });
}

function injectHeaderAndFooter() {
  const headerPlaceholder = document.getElementById("header-placeholder");
  const footerPlaceholder = document.getElementById("footer-placeholder");
  const user = getCurrentUser();
  const currentPath = window.location.pathname.split("/").pop();

  if (headerPlaceholder) {
    const cartCount = getCartCount();
    
    let userSection = `<a class="btn btn-line btn-small" href="login.html">Sign In</a>`;
    if (user) {
      const firstName = user.name.split(' ')[0];
      const isAdmin = (user.role === 'admin' || user.email === 'admin@cafe.com');
      const isHR = (user.role === 'hr' || user.email === 'hr@cafe.com');
      const isInventory = (user.role === 'inventory' || user.email === 'inventory@cafe.com');
      const isCashier = (user.role === 'cashier' || user.email === 'cashier@cafe.com');

      let dashboardLink = '';
      if (isAdmin) {
        dashboardLink = `<a href="admin.html" class="admin-chip-link" style="margin-right:8px; font-weight:600; color:#c9a96e;">Admin Dashboard</a>`;
      } else if (isHR) {
        dashboardLink = `<a href="hr-management.html" class="admin-chip-link" style="margin-right:8px; font-weight:600; color:#c9a96e;">HR Workspace</a>`;
      } else if (isInventory) {
        dashboardLink = `<a href="inventory-management.html" class="admin-chip-link" style="margin-right:8px; font-weight:600; color:#c9a96e;">Inventory System</a>`;
      } else if (isCashier) {
        dashboardLink = `<a href="cashier.html" class="admin-chip-link" style="margin-right:8px; font-weight:600; color:#c9a96e;">Cashier POS</a>`;
      }

      userSection = `
        <div class="user-chip">
          ${dashboardLink}
          <a href="profile.html">${firstName}</a>
          <a href="#" onclick="logout(); return false;" class="logout-link">Log out</a>
        </div>
      `;
    }

    const homeActive = (currentPath === "index.html" || currentPath === "" || currentPath.includes("index")) ? "is-active" : "";
    const menuActive = (currentPath.includes("menu") || currentPath.includes("product")) ? "is-active" : "";
    const trackActive = (currentPath.includes("track")) ? "is-active" : "";
    const careersActive = (currentPath.includes("careers")) ? "is-active" : "";

    // Show cart, favorites, and notification bell for authenticated users
    let cartLinkHtml = "";
    let notifBellHtml = "";
    let favLinkHtml = "";
    if (user) {
      cartLinkHtml = `
        <a class="cart-pill" href="cart.html" aria-label="View cart">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="21" r="1.4"/><circle cx="18" cy="21" r="1.4"/><path d="M2.5 3h2l2.2 11.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 7H6"/></svg>
          <span id="cart-count">${cartCount}</span>
        </a>
      `;
      const allNotifs = (typeof getNotifications === 'function' ? getNotifications() : []).filter(n => n.email === user.email.toLowerCase()).sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
      const unreadCount = allNotifs.filter(n => !n.is_read).length;

      let notifDropdownHtml = `<div class="notif-dropdown-content" style="display:none; position:absolute; top:46px; right:0; width:340px; max-height:400px; overflow-y:auto; background:var(--bg-card); border:1px solid var(--line); border-radius:12px; box-shadow:0 10px 25px rgba(0,0,0,0.1); z-index:999; text-align:left; padding:12px; font-family:var(--font-body);">`;
      if (!allNotifs.length) {
        notifDropdownHtml += `<div style="text-align:center; padding:20px; color:var(--text-muted); font-size:0.85rem;">No notifications yet.</div>`;
      } else {
        notifDropdownHtml += `<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; padding:0 4px;">
          <span style="font-weight:600; font-size:0.9rem; color:var(--text-primary);">Notifications</span>
        </div>`;
        notifDropdownHtml += allNotifs.map(n => {
          const t = new Date(n.created_at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
          const bg = n.is_read ? "transparent" : "var(--khaki-soft)";
          return `<div style="background:${bg}; padding:10px; border-radius:8px; margin-bottom:4px; font-size:0.8rem; line-height:1.4;">
            <div style="display:flex; justify-content:space-between; margin-bottom:2px;">
              <strong style="color:var(--text-primary); font-weight:600;">${n.title}</strong>
              <span style="color:var(--text-muted); font-size:0.7rem;">${t}</span>
            </div>
            <div style="color:var(--text-secondary);">${n.message}</div>
          </div>`;
        }).join("");
      }
      notifDropdownHtml += `</div>`;

      notifBellHtml = `
        <div style="position:relative;" id="header-notif-wrapper">
          <button id="header-notif-bell" aria-label="Notifications" style="position:relative; display:inline-flex; align-items:center; justify-content:center; width:36px; height:36px; border-radius:50%; background:var(--bg-card); border:1px solid var(--line); color:var(--text-primary); cursor:pointer; font-size:1rem; transition:background 0.2s;">
            &#128276;
            ${unreadCount > 0 ? `<span style="position:absolute; top:-4px; right:-4px; background:#e53935; color:#fff; font-size:0.65rem; font-weight:700; min-width:16px; height:16px; border-radius:999px; display:flex; align-items:center; justify-content:center; padding:0 3px; line-height:1;">${unreadCount}</span>` : ''}
          </button>
          ${notifDropdownHtml}
        </div>
      `;
      const favCount = getFavorites(user.email).length;
      favLinkHtml = `
        <a href="profile.html#favorites" aria-label="My Favorites" style="position:relative; display:inline-flex; align-items:center; justify-content:center; width:36px; height:36px; border-radius:50%; background:var(--bg-card); border:1px solid var(--line); color:${favCount > 0 ? '#e53935' : 'var(--text-muted)'}; text-decoration:none; font-size:1rem; transition:background 0.2s;">
          &#9829;
          ${favCount > 0 ? `<span style="position:absolute; top:-4px; right:-4px; background:var(--khaki); color:#fff; font-size:0.65rem; font-weight:700; min-width:16px; height:16px; border-radius:999px; display:flex; align-items:center; justify-content:center; padding:0 3px; line-height:1;">${favCount}</span>` : ''}
        </a>
      `;
    }

    headerPlaceholder.innerHTML = `
      <header class="site-header">
        <div class="wrap header-row">
          <a class="brand" href="index.html">
            <img src="static/images/logo.jpg" alt="Cafe no Basko Logo" style="width:36px; height:36px; border-radius:50%; object-fit:cover;">
            <span class="brand-text">Cafe <em>no</em> Basko</span>
          </a>

          <nav class="main-nav">
            <a href="index.html" class="${homeActive}">Home</a>
            <a href="menu.html" class="${menuActive}">Menu</a>
            <a href="#" onclick="handleTrackOrderClick(event)" class="${trackActive}">Track Order</a>
            <a href="careers.html" class="${careersActive}">Careers</a>
          </nav>

          <div class="header-actions">
            <button class="dark-toggle" id="dark-mode-toggle" aria-label="Toggle dark mode" style="outline:none;">
              <span class="toggle-icon-sun">&#9728;&#65039;</span>
              <span class="toggle-icon-moon">&#127769;</span>
            </button>
            ${favLinkHtml}
            ${notifBellHtml}
            ${cartLinkHtml}
            <div id="user-actions">${userSection}</div>
          </div>
        </div>
      </header>
    `;

    const modeToggle = document.getElementById("dark-mode-toggle");
    if (modeToggle) {
      modeToggle.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
        const active = document.body.classList.contains("dark-mode");
        localStorage.setItem("cafe_dark_mode", active ? "enabled" : "disabled");
      });
    }

    const notifBell = document.getElementById("header-notif-bell");
    const notifWrapper = document.getElementById("header-notif-wrapper");
    const notifDropdown = document.querySelector(".notif-dropdown-content");
    
    if (notifBell && notifDropdown && notifWrapper) {
      notifBell.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        const isCurrentlyOpen = notifDropdown.style.display === "block";
        notifDropdown.style.display = isCurrentlyOpen ? "none" : "block";
        
        if (!isCurrentlyOpen) {
          // Just opened, mark as read
          const notifs = typeof getNotifications === 'function' ? getNotifications() : [];
          let changed = false;
          notifs.forEach(n => {
            if (n.email === user.email.toLowerCase() && !n.is_read) {
              n.is_read = true;
              changed = true;
            }
          });
          if (changed && typeof saveNotifications === 'function') {
            saveNotifications(notifs);
          } else if (changed) {
            localStorage.setItem("cafe_notifications", JSON.stringify(notifs));
          }
          const badge = notifBell.querySelector("span");
          if (badge) badge.style.display = "none";
        }
      });

      document.addEventListener("click", (e) => {
        if (notifDropdown.style.display === "block" && !notifWrapper.contains(e.target)) {
          notifDropdown.style.display = "none";
        }
      });
    }
  }

  if (footerPlaceholder) {
    const year = new Date().getFullYear();
    footerPlaceholder.innerHTML = `
      <footer class="site-footer">
        <div class="wrap footer-row">
          <div class="footer-brand">
            <img src="static/images/logo.jpg" alt="Cafe no Basko Logo" style="width:40px; height:40px; border-radius:50%; object-fit:cover; margin-bottom:8px;">
            <br>
            <span>Cafe <em>no</em> Basko</span>
            <p>Small batch roasted beans, quiet mornings, your counter table is waiting.</p>
          </div>
          <div class="footer-cols">
            <div>
              <h4>Visit</h4>
              <p>Brgy. San Jose, Dasmari&ntilde;as<br>Cavite, Philippines</p>
              <p>7:00 AM &mdash; 9:00 PM daily</p>
            </div>
            <div>
              <h4>Explore</h4>
              <p><a href="menu.html">Full Menu</a></p>
              <p><a href="index.html">About the Cafe</a></p>
              <p><a href="careers.html">Careers &amp; Hiring</a></p>
            </div>
          </div>
        </div>
        <div class="wrap footer-bottom">&copy; ${year} Cafe no Basko. Made with care.</div>
      </footer>
    `;
  }

  // Floating Cart ONLY for logged in users
  if (user && currentPath !== "cart.html" && currentPath !== "checkout.html" && currentPath !== "admin.html" && currentPath !== "cashier.html") {
    let floatCart = document.getElementById("floating-cart-btn");
    const cartCount = getCartCount();
    if (!floatCart) {
      floatCart = document.createElement("a");
      floatCart.id = "floating-cart-btn";
      floatCart.className = "floating-cart";
      floatCart.href = "cart.html";
      floatCart.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="9" cy="21" r="1"/>
          <circle cx="18" cy="21" r="1"/>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
        </svg>
        <span class="floating-cart-badge" id="float-cart-count" style="display: ${cartCount > 0 ? 'flex' : 'none'};">${cartCount}</span>
      `;
      document.body.appendChild(floatCart);
    } else {
      const badge = document.getElementById("float-cart-count");
      if (badge) {
        badge.textContent = cartCount;
        badge.style.display = cartCount > 0 ? "flex" : "none";
      }
    }
  } else {
    // Remove if guest
    const floatCart = document.getElementById("floating-cart-btn");
    if (floatCart) floatCart.remove();
  }

  // Auth gate modal
  if (!document.getElementById("authGateOverlay")) {
    const modalDiv = document.createElement("div");
    modalDiv.innerHTML = `
      <div class="modal-overlay" id="authGateOverlay">
        <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="authGateTitle">
          <div class="modal-actions">
            <a id="authGateSignIn" class="btn btn-dark btn-block" href="login.html">Sign In / Register</a>
            <button type="button" class="btn btn-line btn-block" onclick="closeAuthGate()">I'm just browsing</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modalDiv.firstElementChild);
    
    document.addEventListener('click', function (e) {
      const overlay = document.getElementById('authGateOverlay');
      if (e.target === overlay) closeAuthGate();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAuthGate();
    });
  }
}

// Dark Mode check on startup
if (localStorage.getItem("cafe_dark_mode") === "enabled") {
  document.body.classList.add("dark-mode");
}

// Global exports
window.registerUser = registerUser;
window.loginUser = loginUser;
window.updateProfile = updateProfile;
window.getCurrentUserEmail = getCurrentUserEmail;
window.setCurrentUser = setCurrentUser;
window.getCurrentUser = getCurrentUser;
window.logout = logout;
window.getCart = getCart;
window.saveCart = saveCart;
window.getCartTotal = getCartTotal;
window.getCartCount = getCartCount;
window.addToCart = addToCart;
window.updateCartQty = updateCartQty;
window.removeFromCart = removeFromCart;
window.getOrders = getOrders;
window.saveOrders = saveOrders;
window.getOrderById = getOrderById;
window.placeOrder = placeOrder;
window.advanceOrderStatus = advanceOrderStatus;
window.flashMessage = flashMessage;
window.openAuthGate = openAuthGate;
window.closeAuthGate = closeAuthGate;
window.handleTrackOrderClick = handleTrackOrderClick;

window.getFavorites = getFavorites;
window.toggleFavorite = toggleFavorite;
window.isFavorite = isFavorite;
window.validateCoupon = validateCoupon;
window.getReviews = getReviews;
window.addReview = addReview;
window.getAverageRating = getAverageRating;

// Appeals and Notifications exports
window.getNotifications = getNotifications;
window.saveNotifications = saveNotifications;
window.createNotification = createNotification;
window.getAppeals = getAppeals;
window.saveAppeals = saveAppeals;
window.submitAppeal = submitAppeal;

window.MENU = MENU;
window.SUGAR_LEVELS = SUGAR_LEVELS;
window.STATUS_STEPS = STATUS_STEPS;
window.DELIVERY_STATUS_STEPS = DELIVERY_STATUS_STEPS;

// Global wishlist favorite button handler
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".wishlist-btn, .detail-wishlist-btn");
  if (btn) {
    e.preventDefault();
    e.stopPropagation();
    const user = window.getCurrentUser();
    if (!user) {
      const currentPath = window.location.pathname.split("/").pop();
      const currentQuery = window.location.search;
      window.openAuthGate(e, currentPath + currentQuery);
      return;
    }
    const id = parseInt(btn.getAttribute("data-id"));
    const isFavNow = window.toggleFavorite(id);
    btn.classList.toggle("is-active", isFavNow);
    window.flashMessage(isFavNow ? "Added to favorites." : "Removed from favorites.", "success");
    renderFlashMessages();
    window.dispatchEvent(new Event('favorites-updated'));
  }
});

// Initialization
document.addEventListener("DOMContentLoaded", () => {
  seedDatabase();
  injectHeaderAndFooter();
  renderFlashMessages();
});
