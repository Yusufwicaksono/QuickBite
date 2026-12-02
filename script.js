"use strict";

const ORDER_URL = "https://wa.me/6281226470386?text=";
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

const articles = [
  {
    title: "Rahasia Kentang Goreng Crispy",
    category: "Kitchen secrets",
    image: "photo-1573080496219-bb080dd4f877",
    summary: "Tips sederhana membuat kentang goreng yang renyah di luar dan lembut di dalam.",
    body: [
      "Kentang goreng yang pas punya dua kejutan: bagian luar yang renyah dan bagian dalam yang lembut. Rahasianya dimulai dari memilih kentang yang tepat dan memotongnya dengan ukuran seragam agar matang merata.",
      "Sebelum digoreng, bilas potongan kentang untuk mengurangi pati di permukaannya, lalu keringkan sampai benar-benar tidak basah. Goreng dalam minyak panas dengan porsi kecil supaya suhu minyak tetap stabil.",
      "Terakhir, bumbui selagi masih hangat. Di QuickBite, kami menyajikannya fresh agar setiap gigitan tetap renyah dan penuh rasa."
    ]
  },
  {
    title: "Burger Lezat untuk Semua",
    category: "Food & friends",
    image: "photo-1568901346375-23c9450c58cd",
    summary: "Kenapa burger selalu jadi pilihan seru untuk kumpul dan merayakan momen kecil.",
    body: [
      "Burger punya cara sederhana untuk membuat semua orang tersenyum. Roti lembut, isian gurih, sayuran segar, dan saus favorit bisa dirangkai jadi gigitan yang terasa personal.",
      "Kuncinya adalah keseimbangan: patty yang juicy, topping yang segar, dan roti yang nyaman digenggam. Kamu bisa memilih klasik atau menambahkan keju untuk sentuhan creamy.",
      "Nikmati bersama teman, keluarga, atau sebagai hadiah kecil untuk diri sendiri. Momen biasa pun jadi terasa lebih spesial."
    ]
  },
  {
    title: "Manfaat Ayam untuk Tubuh",
    category: "Good to know",
    image: "photo-1626082927389-6cd097cdc6ec",
    summary: "Yuk kenali kandungan protein ayam sebagai bagian dari menu yang seimbang.",
    body: [
      "Ayam merupakan sumber protein yang banyak disukai dan mudah dipadukan ke dalam beragam hidangan. Protein membantu memenuhi kebutuhan nutrisi harian sebagai bagian dari pola makan yang seimbang.",
      "Cara pengolahan dan ukuran porsi ikut menentukan pilihan menu. Nikmati ayam bersama sayuran atau sumber serat lainnya agar hidangan terasa lebih lengkap.",
      "Yang paling penting, pilih makanan yang kamu sukai dan nikmati dengan mindful. Makan enak memang paling seru saat jadi bagian dari momen bahagia."
    ]
  }
];

const formatPrice = (price) => `Rp${price.toLocaleString("id-ID")}`;
const imageUrl = (id, width = 620) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;
const menuGrid = document.getElementById("menu-grid");
const searchInput = document.getElementById("menu-search");
const noResults = document.getElementById("no-results");
const dialog = document.getElementById("detail-dialog");
const dialogContent = document.getElementById("dialog-content");
let activeCategory = "All";
const quantities = new Map(menuItems.map((_, index) => [index, 1]));
const cart = new Map();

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

function openDialog(content, extraClass = "") {
  dialogContent.innerHTML = content;
  dialog.classList.toggle("article-dialog", extraClass === "article");
  dialog.classList.toggle("cart-dialog", extraClass === "cart");
  dialog.showModal();
  document.body.classList.add("dialog-open");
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
  if (entries.length === 0) {
    dialogContent.innerHTML = `
      <div class="cart-content">
        <span class="dialog-category">YOUR QUICKBITE ORDER</span>
        <h2 id="detail-title">Keranjang</h2>
        <p class="cart-empty">Keranjang masih kosong. Yuk pilih menu favoritmu!</p>
        <a class="button button-primary cart-continue" href="#menu">Lihat Menu <span>→</span></a>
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
      <h2 id="detail-title">Keranjang <span class="cart-title-count">(${entries.length} menu)</span></h2>
      <div class="cart-items">${rows}</div>
      <div class="cart-subtotal"><span>Total pesanan</span><strong>${formatPrice(total)}</strong></div>
      <a class="button button-primary cart-checkout" href="${ORDER_URL}${encodeURIComponent(message)}" target="_blank" rel="noopener noreferrer">Pesan Semua via WhatsApp <span>↗</span></a>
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

function renderArticles() {
  document.getElementById("blog-grid").innerHTML = articles.map((article, index) => `
    <article class="blog-card reveal">
      <a href="#blog" class="blog-image" data-article="${index}" aria-label="Baca artikel ${article.title}">
        <img src="${imageUrl(article.image, 850)}" alt="${article.title}" loading="lazy">
      </a>
      <div class="blog-card-content">
        <span class="blog-meta">${article.category} <span>· 3 min read</span></span>
        <h3>${article.title}</h3>
        <p>${article.summary}</p>
        <button class="read-more" type="button" data-article="${index}">Read More <span>→</span></button>
      </div>
    </article>`).join("");
  observeReveals();
}

function showArticle(index) {
  const article = articles[index];
  if (!article) return;
  openDialog(`
    <img class="dialog-image" src="${imageUrl(article.image, 1100)}" alt="${article.title}">
    <article class="dialog-body article-body">
      <span class="dialog-category">${article.category} · 3 min read</span>
      <h2 id="detail-title">${article.title}</h2>
      ${article.body.map((paragraph) => `<p>${paragraph}</p>`).join("")}
    </article>`, "article");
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
  const quantityButton = event.target.closest("[data-quantity-action]");
  if (quantityButton) {
    changeQuantity(Number(quantityButton.dataset.quantityIndex), Number(quantityButton.dataset.quantityAction));
  }
});
document.getElementById("blog-grid").addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-article]");
  if (!trigger) return;
  event.preventDefault();
  showArticle(Number(trigger.dataset.article));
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
dialogContent.addEventListener("click", (event) => {
  if (event.target.closest(".cart-continue")) {
    event.preventDefault();
    dialog.close();
    document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
  }
});

document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  document.body.classList.remove("dialog-open");
  dialog.classList.remove("article-dialog");
  dialog.classList.remove("cart-dialog");
});

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Buka navigasi" : "Tutup navigasi");
  navLinks.classList.toggle("is-open", !isExpanded);
});
navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navLinks.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Buka navigasi");
  }
});

document.getElementById("contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.getElementById("form-status");
  status.classList.remove("is-error");
  if (!form.reportValidity()) return;

  const formData = new FormData(form);
  const message = [
    "Halo QuickBite! Saya ingin menghubungi tim.",
    `Nama: ${formData.get("name")}`,
    `Email: ${formData.get("email")}`,
    `Subject: ${formData.get("subject")}`,
    `Pesan: ${formData.get("message")}`
  ].join("\n");
  status.textContent = "Pesan siap dikirim. WhatsApp akan terbuka untuk melanjutkan.";
  window.open(`${ORDER_URL}${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
});

let revealObserver;
function observeReveals() {
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
  }
  document.querySelectorAll(".reveal:not(.is-visible)").forEach((element) => revealObserver.observe(element));
}

renderMenu();
renderArticles();
observeReveals();
