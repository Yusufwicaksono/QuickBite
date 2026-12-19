"use strict";
const adminWhatsApp = "6281226470386";
const ORDER_URL = `https://wa.me/${adminWhatsApp}?text=`;
const menuItems = [
  { name: "Classic Beef Burger", price: 20000, category: "Burger", image: "photo-1568901346375-23c9450c58cd", description: "Beef patty juicy, sayuran segar, dan saus khas QuickBite dalam roti lembut bertabur wijen.", tag: "Best seller" },
  { name: "Crispy Fried Chicken", price: 18000, category: "Chicken", image: "photo-1626082927389-6cd097cdc6ec", description: "Ayam pilihan berbalut tepung berbumbu yang renyah di luar dan tetap juicy di dalam.", tag: "Crispy!" },
  { name: "French Fries", price: 10000, category: "Snacks", image: "photo-1573080496219-bb080dd4f877", description: "Kentang goreng keemasan dengan bagian luar renyah, taburan bumbu gurih, dan saus cocolan.", tag: "Fan favorite" },
  { name: "Chicken Nuggets", price: 15000, category: "Snacks", image: "photo-1562967914-608f82629710", description: "Potongan ayam lembut dengan lapisan crispy, pas untuk camilan kapan saja.", tag: "Snack time" },
  { name: "Cheese Burger", price: 23000, category: "Burger", image: "photo-1550547660-d9450f859349", description: "Burger daging sapi juicy dengan keju leleh, sayuran renyah, dan saus istimewa.", tag: "Cheesy" },
  { name: "Chicken Burger", price: 17000, category: "Burger", image: "photo-1606755962773-d324e0a13086", description: "Ayam crispy, selada segar, dan saus creamy di dalam roti burger yang lembut.", tag: "Quick pick" },
  { name: "Spicy Chicken", price: 20000, category: "Chicken", image: "photo-1562967916-eb82221dfb92", description: "Ayam crispy dengan bumbu pedas gurih yang bikin nagih dari gigitan pertama.", tag: "A little spicy" },
  { name: "Chicken Rice Box", price: 22000, category: "Chicken", image: "photo-1512058564366-18510be2db19", description: "Nasi hangat, ayam berbumbu, dan pelengkap lezat dalam satu kotak praktis.", tag: "Full meal" },
  { name: "QuickBite Special Combo", price: 35000, category: "Snacks", image: "photo-1550547660-d9450f859349", description: "Paket lengkap favorit: burger, ayam crispy, kentang, dan minuman. Makin happy, tetap hemat!", tag: "Great deal" },
  { name: "Fresh Orange Juice", price: 12000, category: "Drinks", image: "photo-1600271886742-f049cd451bba", description: "Minuman jeruk segar dengan rasa citrus yang ringan, cocok menemani menu favoritmu.", tag: "Fresh" }
];

const formatPrice = (price) => `Rp${price.toLocaleString("id-ID")}`;
const menuGrid = document.getElementById("menu-grid");
const searchInput = document.getElementById("menu-search");
const noResults = document.getElementById("no-results");
const dialog = document.getElementById("detail-dialog");
const dialogContent = document.getElementById("dialog-content");
let activeCategory = "All";
const quantities = new Map(menuItems.map((_, index) => [index, 1]));
let cartLoadError = "";
let checkoutOrder = null;

function loadCart() {
  const savedCart = window.localStorage.getItem("quickbite-cart");
  if (!savedCart) return new Map();

  let entries;
  try {
    entries = JSON.parse(savedCart);
  } catch {
    cartLoadError = "Data keranjang sebelumnya tidak dapat dibaca. Silakan tambahkan kembali menu yang diinginkan.";
    return new Map();
  }

  const seen = new Set();
  const isValid = Array.isArray(entries) && entries.every((entry) => {
    if (!Array.isArray(entry) || entry.length !== 2) return false;
    const [index, quantity] = entry;
    if (!Number.isInteger(index) || index < 0 || index >= menuItems.length) return false;
    if (!Number.isSafeInteger(quantity) || quantity < 1 || seen.has(index)) return false;
    seen.add(index);
    return true;
  });

  if (!isValid) {
    cartLoadError = "Data keranjang sebelumnya tidak valid. Silakan tambahkan kembali menu yang diinginkan.";
    return new Map();
  }
  return new Map(entries);
}

const cart = loadCart();

function orderUrl(item, quantity) {
  const message = `Halo QuickBite, saya mau pesan ${item.name} sebanyak ${quantity} (${formatPrice(item.price * quantity)}).`;
  return `${ORDER_URL}${encodeURIComponent(message)}`;
}

function quantityControl(index, item, isDialog = false) {
  const quantity = quantities.get(index) || 1;
  return `
    <div class="quantity-control${isDialog ? " quantity-control-large" : ""}" role="group" aria-label="Jumlah ${item.name}">
      <button type="button" data-quantity-action="-1" data-quantity-index="${index}" aria-label="Kurangi jumlah ${item.name}"${quantity <= 1 ? " disabled" : ""}>−</button>
      <output data-quantity-value="${index}" aria-live="polite">${quantity}</output>
      <button type="button" data-quantity-action="1" data-quantity-index="${index}" aria-label="Tambah jumlah ${item.name}">+</button>
    </div>`;
}

function updateCartCount() {
  const count = [...cart.values()].reduce((total, quantity) => total + quantity, 0);
  const badge = document.getElementById("cart-count");
  badge.textContent = String(count);
  document.getElementById("open-cart").setAttribute("aria-label", `Keranjang, ${count} item`);
  window.localStorage.setItem("quickbite-cart", JSON.stringify([...cart.entries()]));
  window.localStorage.setItem("quickbite-cart-count", String(count));
}

function addToCart(index, button) {
  const item = menuItems[index];
  if (!item) return;
  const quantity = quantities.get(index) || 1;
  cart.set(index, (cart.get(index) || 0) + quantity);
  quantities.set(index, 1);
  document.querySelectorAll(`[data-quantity-value="${index}"]`).forEach((output) => {
    output.textContent = "1";
  });
  document.querySelectorAll(`[data-quantity-index="${index}"][data-quantity-action="-1"]`).forEach((minus) => {
    minus.disabled = true;
  });
  const total = document.querySelector(`[data-dialog-total="${index}"]`);
  if (total) total.textContent = formatPrice(item.price);
  const orderButton = document.querySelector(`[data-order-product="${index}"]`);
  if (orderButton) orderButton.href = orderUrl(item, 1);
  updateCartCount();

  const originalLabel = button.textContent;
  button.textContent = "Ditambahkan ✓";
  button.classList.add("is-added");
  window.setTimeout(() => {
    button.textContent = originalLabel;
    button.classList.remove("is-added");
  }, 1400);
}

function renderMenu() {
  const query = searchInput.value.trim().toLocaleLowerCase("id");
  const menuPool = activeCategory === "All" ? menuItems.slice(0, 4) : menuItems;
  const filtered = menuPool.filter((item) => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    const matchesQuery = `${item.name} ${item.category} ${item.description}`.toLocaleLowerCase("id").includes(query);
    return matchesCategory && matchesQuery;
  });

  menuGrid.innerHTML = filtered.map((item) => {
    const itemIndex = menuItems.indexOf(item);
    return `
      <article class="menu-card">
        <button class="menu-card-image" type="button" data-product="${itemIndex}" aria-label="Lihat detail ${item.name}">
          <img src="${imageUrl(item.image)}" alt="${item.name}" loading="lazy">
          <span class="menu-tag">${item.tag}</span>
        </button>
        <div class="menu-card-body">
          <h3 class="menu-card-title">${item.name}</h3>
          <span class="menu-card-price">${formatPrice(item.price)}</span>
          <p class="menu-card-description">${item.description}</p>
          <div class="menu-card-actions">
            <button class="details-link" type="button" data-product="${itemIndex}">View Details <span>→</span></button>
            ${quantityControl(itemIndex, item)}
            <button class="add-cart-button" type="button" data-add-to-cart="${itemIndex}" aria-label="Tambah ${item.name} ke keranjang">Tambah ke keranjang</button>
          </div>
        </div>
      </article>`;
  }).join("");
  noResults.hidden = filtered.length !== 0;
  const allCount = document.querySelector('.filter-button[data-category="All"] span');
  allCount.textContent = "4";
}

function showProduct(index) {
  const item = menuItems[index];
  if (!item) return;
  openDialog(`
    <img class="dialog-image" src="${imageUrl(item.image, 1100)}" alt="${item.name}">
    <div class="dialog-body">
      <span class="dialog-category">${item.category} · ${item.tag}</span>
      <h2 id="detail-title">${item.name}</h2>
      <div class="dialog-price">${formatPrice(item.price)}</div>
      <p>${item.description}</p>
      <div class="dialog-order-row">
        ${quantityControl(index, item, true)}
        <span class="dialog-total" data-dialog-total="${index}">${formatPrice(item.price * (quantities.get(index) || 1))}</span>
      </div>
      <button class="button button-cart-add" type="button" data-add-to-cart="${index}">Tambah ke Keranjang</button>
      <a class="button button-primary dialog-order" data-order-product="${index}" href="${orderUrl(item, quantities.get(index) || 1)}" target="_blank" rel="noopener noreferrer">Order Now <span>↗</span></a>
    </div>`);
}

function renderCartContents() {
  const entries = [...cart.entries()];
  const total = entries.reduce((sum, [index, quantity]) => sum + menuItems[index].price * quantity, 0);
  const cartWarning = cartLoadError ? `<p class="cart-warning" role="alert">${cartLoadError}</p>` : "";
  if (entries.length === 0) {
    dialogContent.innerHTML = `
      <div class="cart-content">
        <span class="dialog-category">YOUR QUICKBITE ORDER</span>
        <h2 id="detail-title">Keranjang</h2>
        ${cartWarning}
        <p class="cart-empty">Keranjang masih kosong. Yuk pilih menu favoritmu!</p>
        <a class="button button-primary cart-continue" href="menu.html">Lihat Menu <span>→</span></a>
      </div>`;
    return;
  }

  const rows = entries.map(([index, quantity]) => {
    const item = menuItems[index];
    return `
      <article class="cart-item">
        <img src="${imageUrl(item.image, 180)}" alt="">
        <div class="cart-item-info">
          <h3>${item.name}</h3>
          <span>${formatPrice(item.price)} / item</span>
          <strong>${formatPrice(item.price * quantity)}</strong>
        </div>
        <div class="cart-item-controls">
          <div class="quantity-control" role="group" aria-label="Jumlah ${item.name}">
            <button type="button" data-cart-action="-1" data-cart-index="${index}" aria-label="Kurangi jumlah ${item.name}"${quantity <= 1 ? " disabled" : ""}>−</button>
            <output data-cart-quantity="${index}" aria-live="polite">${quantity}</output>
            <button type="button" data-cart-action="1" data-cart-index="${index}" aria-label="Tambah jumlah ${item.name}">+</button>
          </div>
          <button class="cart-remove" type="button" data-cart-remove="${index}" aria-label="Hapus ${item.name} dari keranjang">Hapus</button>
        </div>
      </article>`;
  }).join("");
  const orderLines = entries.map(([index, quantity]) => {
    const item = menuItems[index];
    return `• ${item.name} x${quantity} — ${formatPrice(item.price * quantity)}`;
  });
  const message = [
    "Halo QuickBite! Saya ingin memesan:",
    ...orderLines,
    `Total: ${formatPrice(total)}`
  ].join("\n");
  dialogContent.innerHTML = `
    <div class="cart-content">
      <span class="dialog-category">YOUR QUICKBITE ORDER</span>
      ${cartWarning}
      <h2 id="detail-title">Keranjang <span class="cart-title-count">(${entries.length} menu)</span></h2>
      <div class="cart-items">${rows}</div>
      <div class="cart-subtotal"><span>Total pesanan</span><strong>${formatPrice(total)}</strong></div>
      <button class="button button-primary cart-checkout-start" type="button" data-open-checkout>Lanjut ke Checkout <span aria-hidden="true">→</span></button>
      <a class="button button-primary cart-checkout" href="${ORDER_URL}${encodeURIComponent(message)}" target="_blank" rel="noopener noreferrer">Pesan Semua via WhatsApp <span>↗</span></a>
    </div>`;
}

function createOrderId() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `QB-${timestamp}-${suffix}`;
}

function renderCheckout() {
  const entries = checkoutOrder.items.map(([index, quantity]) => {
    const item = menuItems[index];
    return `<li><span>${item.name} × ${quantity}</span><strong>${formatPrice(item.price * quantity)}</strong></li>`;
  }).join("");
  const orderLines = checkoutOrder.items.map(([index, quantity]) => {
    const item = menuItems[index];
    return `${item.name} × ${quantity} - ${formatPrice(item.price * quantity)}`;
  });
  const whatsappMessage = [
    "Halo QuickBite! Saya ingin memesan:",
    "",
    ...orderLines,
    "",
    `Order ID: ${checkoutOrder.id}`,
    `Total: ${formatPrice(checkoutOrder.total)}`
  ].join("\n");
  const whatsappUrl = `${ORDER_URL}${encodeURIComponent(whatsappMessage)}`;

  dialogContent.innerHTML = `
    <div class="payment-content">
      <button class="payment-back" type="button" data-back-to-cart>← Kembali ke keranjang</button>
      <div class="payment-brand"><span class="brand-mark" aria-hidden="true">🍔</span><span class="brand-name">Quick<span>Bite</span></span></div>
      <span class="dialog-category">YOUR QUICKBITE ORDER</span>
      <h2 id="detail-title">Checkout</h2>
      <p class="payment-intro">Periksa pesanan sebelum mengirim ke admin.</p>
      <div class="payment-order-meta"><span>Order ID</span><strong>${checkoutOrder.id}</strong></div>
      <ul class="payment-order-items">${entries}</ul>
      <div class="payment-total"><span>Total pembayaran</span><strong>${formatPrice(checkoutOrder.total)}</strong></div>
      <a class="button button-primary cart-checkout-start" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer">Pesan via WhatsApp <span aria-hidden="true">↗</span></a>
    </div>`;
}

function showCart() {
  renderCartContents();
  dialog.classList.remove("article-dialog");
  dialog.classList.add("cart-dialog");
  dialog.showModal();
  document.body.classList.add("dialog-open");
}

function changeQuantity(index, change) {
  const item = menuItems[index];
  if (!item) return;
  const quantity = Math.max(1, (quantities.get(index) || 1) + change);
  quantities.set(index, quantity);
  document.querySelectorAll(`[data-quantity-value="${index}"]`).forEach((output) => {
    output.textContent = String(quantity);
  });
  document.querySelectorAll(`[data-quantity-index="${index}"][data-quantity-action="-1"]`).forEach((button) => {
    button.disabled = quantity <= 1;
  });
  const total = document.querySelector(`[data-dialog-total="${index}"]`);
  if (total) total.textContent = formatPrice(item.price * quantity);
  const orderButton = document.querySelector(`[data-order-product="${index}"]`);
  if (orderButton) orderButton.href = orderUrl(item, quantity);
}

document.querySelector(".filter-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter-button").forEach((filter) => {
    const isActive = filter === button;
    filter.classList.toggle("is-active", isActive);
    filter.setAttribute("aria-pressed", String(isActive));
  });
  renderMenu();
});
searchInput.addEventListener("input", renderMenu);
menuGrid.addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity-action]");
  if (quantityButton) {
    changeQuantity(Number(quantityButton.dataset.quantityIndex), Number(quantityButton.dataset.quantityAction));
    return;
  }
  const trigger = event.target.closest("[data-product]");
  if (trigger) showProduct(Number(trigger.dataset.product));
});
dialogContent.addEventListener("click", (event) => {
  if (event.target.closest("[data-open-checkout]")) {
    const items = [...cart.entries()];
    const total = items.reduce((sum, [index, quantity]) => sum + menuItems[index].price * quantity, 0);
    if (items.length === 0 || total <= 0) return;
    checkoutOrder = {
      id: createOrderId(),
      items,
      total
    };
    renderCheckout();
    return;
  }
  if (event.target.closest("[data-back-to-cart]")) {
    renderCartContents();
    return;
  }
  const quantityButton = event.target.closest("[data-quantity-action]");
  if (quantityButton) {
    changeQuantity(Number(quantityButton.dataset.quantityIndex), Number(quantityButton.dataset.quantityAction));
  }
});
menuGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add-to-cart]");
  if (addButton) addToCart(Number(addButton.dataset.addToCart), addButton);
});
dialogContent.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add-to-cart]");
  if (addButton) {
    addToCart(Number(addButton.dataset.addToCart), addButton);
    return;
  }
  const cartAction = event.target.closest("[data-cart-action]");
  if (cartAction) {
    const index = Number(cartAction.dataset.cartIndex);
    const quantity = (cart.get(index) || 0) + Number(cartAction.dataset.cartAction);
    if (quantity > 0) cart.set(index, quantity);
    updateCartCount();
    renderCartContents();
    return;
  }
  const removeButton = event.target.closest("[data-cart-remove]");
  if (removeButton) {
    cart.delete(Number(removeButton.dataset.cartRemove));
    updateCartCount();
    renderCartContents();
  }
});
document.getElementById("open-cart").addEventListener("click", showCart);
document.getElementById("open-cart").addEventListener("click", () => {
  navLinks.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
});
renderMenu();
observeReveals("#menu");
updateCartCount();
if (new URLSearchParams(window.location.search).get("cart") === "1") showCart();