"use strict";
const adminWhatsApp = "6281226470386";
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const productGrid = document.getElementById("product-grid");
const selectionCount = document.getElementById("selection-count");
const selectedProductNames = document.getElementById("selected-product-names");
const productsSection = document.getElementById("products-section");
const categoryGrid = document.getElementById("complaint-category-grid");
const subcategoryWrap = document.getElementById("subcategory-wrap");
const subcategorySelect = document.getElementById("subcategory");
const photoInput = document.getElementById("evidence-photos");
const photoPreviews = document.getElementById("photo-previews");
const ticketPanel = document.getElementById("ticket-panel");
const attachmentReminder = document.getElementById("attachment-reminder");
const categoryOptionsByTopic = {
  "Restaurant Complaint": [
    { name: "Kasir & Staf", details: ["Pelayanan kasir", "Sikap staf", "Keramahan staf", "Pelayanan lambat"] },
    { name: "Makanan & Minuman", details: ["Kualitas makanan", "Rasa makanan", "Makanan kurang matang", "Makanan dingin", "Kesegaran bahan", "Minuman tidak sesuai pesanan"] },
    { name: "Pesanan & Antrean", details: ["Pesanan salah", "Item kurang", "Pesanan terlambat", "Antrean panjang"] },
    { name: "Kebersihan & Pembayaran", details: ["Kebersihan meja", "Kebersihan restoran", "Kebersihan peralatan makan", "Masalah pembayaran", "Kesalahan tagihan"] }
  ],
  "Ask About Menu": [
    { name: "Bahan & Alergen", details: ["Informasi bahan", "Informasi alergen", "Kebutuhan pola makan"] },
    { name: "Ketersediaan Menu", details: ["Ketersediaan produk", "Menu musiman", "Ketersediaan di restoran"] },
    { name: "Harga Menu", details: ["Informasi harga", "Informasi paket atau hidangan"] },
    { name: "Pertanyaan Menu Lainnya", details: ["Pertanyaan menu lainnya"] }
  ],
  "Service Suggestions": [
    { name: "Makanan & Minuman", details: ["Saran menu baru", "Saran kualitas makanan", "Saran minuman"] },
    { name: "Layanan Pelanggan", details: ["Saran pelayanan staf", "Saran antrean atau pemesanan"] },
    { name: "Pengalaman di Restoran", details: ["Saran kebersihan", "Saran fasilitas restoran"] },
    { name: "Saran Lainnya", details: ["Saran layanan lainnya"] }
  ],
  "Order & Delivery": [
    { name: "Ketepatan Pesanan", details: ["Pesanan salah", "Item kurang", "Permintaan khusus tidak dipenuhi"] },
    { name: "Waktu Pengiriman", details: ["Pengiriman terlambat", "Pertanyaan status pengiriman"] },
    { name: "Pengalaman Pengiriman", details: ["Serah terima pesanan", "Masalah kemasan"] },
    { name: "Pembayaran & Tagihan", details: ["Masalah pembayaran", "Kesalahan tagihan", "Pertanyaan pengembalian dana"] }
  ]
};
const topicDescriptions = {
  "Restaurant Complaint": "Ceritakan kejadian yang Anda alami di restoran atau terkait pesanan makanan.",
  "Ask About Menu": "Tanyakan kepada tim kami tentang menu, bahan, ketersediaan, atau informasi lainnya.",
  "Service Suggestions": "Bagikan ide yang dapat meningkatkan pengalaman bersama QuickBite.",
  "Order & Delivery": "Ceritakan masalah pesanan atau pengiriman agar kami dapat menindaklanjutinya."
};
const topicLabels = {
  "Restaurant Complaint": "Keluhan Restoran",
  "Ask About Menu": "Tanya Menu",
  "Service Suggestions": "Saran Layanan",
  "Order & Delivery": "Pesanan & Pengiriman"
};
const selectedProducts = new Set();
const menuItems = window.quickBiteMenuItems;
let activeFilter = "All";
let selectedCategory = "";
let previewUrls = [];

function formatPrice(price) {
  return `Rp${price.toLocaleString("id-ID")}`;
}

function productFilterCategory(item) {
  if (item.name === "QuickBite Special Combo") return "Combo Meals";
  if (item.category === "Burger") return "Burgers";
  if (item.category === "Chicken") return "Fried Chicken";
  if (item.category === "Drinks") return "Beverages";
  return "Snacks";
}

function renderProducts() {
  const visibleItems = menuItems.filter((item) => activeFilter === "All" || productFilterCategory(item) === activeFilter);
  productGrid.innerHTML = visibleItems.map((item) => {
    const index = menuItems.indexOf(item);
    const isSelected = selectedProducts.has(index);
    return `<label class="product-card${isSelected ? " is-selected" : ""}">
      <img src="${imageUrl(item.image, 180)}" alt="${item.name}" loading="lazy">
      <span class="product-info"><strong>${item.name}</strong><span>${formatPrice(item.price)}</span></span>
      <input type="checkbox" value="${index}" aria-label="Pilih ${item.name}"${isSelected ? " checked" : ""}>
    </label>`;
  }).join("");
}

function updateProductSelection() {
  const names = [...selectedProducts].map((index) => menuItems[index].name);
  selectionCount.textContent = `${names.length} produk dipilih`;
  selectedProductNames.textContent = names.length ? names.join(", ") : "Belum ada produk yang dipilih.";
  renderProducts();
}

function renderComplaintCategories() {
  const topic = contactForm.elements.topic.value;
  categoryGrid.setAttribute("aria-label", topic === "Restaurant Complaint" ? "Kategori keluhan" : "Kategori bantuan");
  categoryGrid.innerHTML = categoryOptionsByTopic[topic].map((option) => `
    <button type="button" class="complaint-category${selectedCategory === option.name ? " is-active" : ""}" data-complaint-category="${option.name}" aria-pressed="${selectedCategory === option.name}">
      <strong>${option.name}</strong>
    </button>`).join("");
}

function chooseCategory(categoryName) {
  const category = categoryOptionsByTopic[contactForm.elements.topic.value].find((option) => option.name === categoryName);
  if (!category) return;
  selectedCategory = categoryName;
  invalidatePreparedTicket();
  subcategorySelect.innerHTML = `<option value="">Pilih detail</option>${category.details.map((detail) => `<option value="${detail}">${detail}</option>`).join("")}`;
  subcategoryWrap.hidden = false;
  renderComplaintCategories();
  formStatus.textContent = "";
}

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

function invalidatePreparedTicket() {
  ticketPanel.hidden = true;
  document.getElementById("whatsapp-continue").href = "#";
}

function createTicketNumber() {
  const issuedTickets = createTicketNumber.issuedTickets || new Set();
  createTicketNumber.issuedTickets = issuedTickets;
  let suffix;
  do {
    const randomBytes = new Uint16Array(1);
    window.crypto.getRandomValues(randomBytes);
    suffix = String(randomBytes[0] % 10000).padStart(4, "0");
  } while (issuedTickets.has(suffix));
  issuedTickets.add(suffix);
  return `QB-CMP-${formatLocalDate(new Date())}-${suffix}`;
}

function validateForm() {
  if (!selectedCategory) {
    formStatus.textContent = "Silakan pilih kategori keluhan atau bantuan.";
    categoryGrid.querySelector("button").focus();
    return false;
  }
  if (!subcategorySelect.value) {
    formStatus.textContent = "Silakan pilih detail keluhan atau pertanyaan.";
    subcategorySelect.focus();
    return false;
  }
  const topic = contactForm.elements.topic.value;
  const productRelatedComplaint = selectedCategory === "Makanan & Minuman" ||
    (selectedCategory === "Pesanan & Antrean" && ["Pesanan salah", "Item kurang"].includes(subcategorySelect.value));
  if (topic === "Restaurant Complaint" && productRelatedComplaint && selectedProducts.size === 0) {
    formStatus.textContent = "Silakan pilih minimal satu produk untuk keluhan makanan atau pesanan ini.";
    productsSection.scrollIntoView({ behavior: "smooth", block: "center" });
    productGrid.querySelector("input")?.focus();
    return false;
  }
  const requiredFields = ["name", "email", "phone", "incidentDate", "message"];
  let firstInvalidField;
  requiredFields.forEach((fieldName) => {
    const field = contactForm.elements[fieldName];
    if (!field.value.trim() && !firstInvalidField) firstInvalidField = field;
  });
  if (firstInvalidField) {
    firstInvalidField.focus();
    firstInvalidField.reportValidity();
    return false;
  }
  const emailField = contactForm.elements.email;
  if (!emailField.validity.valid) {
    emailField.focus();
    emailField.reportValidity();
    return false;
  }
  return true;
}

function buildWhatsAppMessage(ticketNumber) {
  const selectedNames = [...selectedProducts].map((index) => menuItems[index].name);
  const productText = selectedNames.length ? selectedNames.join(", ") : "Tidak berlaku";
  return `KELUHAN PELANGGAN BARU - QUICKBITE

INFORMASI PELANGGAN:
Nama: ${contactForm.elements.name.value.trim()}
Email: ${contactForm.elements.email.value.trim()}
Nomor telepon: ${contactForm.elements.phone.value.trim()}

INFORMASI LAPORAN:
Topik: ${topicLabels[contactForm.elements.topic.value]}
Produk yang dipilih: ${productText}
Kategori: ${selectedCategory}
Detail: ${subcategorySelect.value}
Nomor pesanan: ${contactForm.elements.orderId.value.trim() || "Tidak dicantumkan"}
Tanggal kejadian: ${contactForm.elements.incidentDate.value}
Nomor referensi: ${ticketNumber}

RINCIAN LAPORAN:
${contactForm.elements.message.value.trim()}

SOLUSI YANG DIHARAPKAN:
${contactForm.elements.resolution.value || "Belum ditentukan"}

Mohon tinjau laporan ini dan bantu pelanggan.

LAYANAN PELANGGAN QUICKBITE.`;
}

document.querySelectorAll(".topic-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".topic-tab").forEach((button) => {
      const active = button === tab;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
    });
    const topic = tab.dataset.topic;
    contactForm.elements.topic.value = topic;
    document.getElementById("topic-description").textContent = topicDescriptions[topic];
    document.getElementById("category-heading").textContent = topic === "Restaurant Complaint" ? "Pilih kategori keluhan" : "Pilih kategori bantuan";
    document.querySelector("#category-heading + p").textContent = topic === "Restaurant Complaint"
      ? "Pilih kategori, lalu tentukan detail yang paling sesuai."
      : "Pilih bidang yang paling sesuai dengan pertanyaan atau saran Anda.";
    productsSection.hidden = topic !== "Restaurant Complaint";
    invalidatePreparedTicket();
    selectedCategory = "";
    subcategorySelect.value = "";
    subcategoryWrap.hidden = true;
    renderComplaintCategories();
    if (topic !== "Restaurant Complaint") {
      selectedProducts.clear();
      updateProductSelection();
    }
    ticketPanel.hidden = true;
    formStatus.textContent = "";
  });
});

document.querySelector(".product-filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  document.querySelectorAll(".product-filter").forEach((filter) => {
    const active = filter === button;
    filter.classList.toggle("is-active", active);
    filter.setAttribute("aria-pressed", String(active));
  });
  renderProducts();
});

productGrid.addEventListener("change", (event) => {
  const checkbox = event.target.closest('input[type="checkbox"]');
  if (!checkbox) return;
  const index = Number(checkbox.value);
  if (checkbox.checked) selectedProducts.add(index);
  else selectedProducts.delete(index);
  updateProductSelection();
});

document.getElementById("clear-selection").addEventListener("click", () => {
  selectedProducts.clear();
  invalidatePreparedTicket();
  updateProductSelection();
});

categoryGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-complaint-category]");
  if (button) chooseCategory(button.dataset.complaintCategory);
});

document.querySelectorAll(".resolution-option").forEach((button) => {
  button.addEventListener("click", () => {
    const active = button.getAttribute("aria-pressed") !== "true";
    document.querySelectorAll(".resolution-option").forEach((option) => option.setAttribute("aria-pressed", "false"));
    button.setAttribute("aria-pressed", String(active));
    contactForm.elements.resolution.value = active ? button.dataset.resolution : "";
    invalidatePreparedTicket();
  });
});

function clearPreviews() {
  previewUrls.forEach((url) => URL.revokeObjectURL(url));
  previewUrls = [];
  photoPreviews.replaceChildren();
}

photoInput.addEventListener("change", () => {
  clearPreviews();
  formStatus.textContent = "";
  const files = [...photoInput.files];
  if (files.length > 3) {
    photoInput.value = "";
    formStatus.textContent = "Anda dapat mengunggah maksimal 3 foto.";
    return;
  }
  if (files.some((file) => !file.type.startsWith("image/"))) {
    photoInput.value = "";
    formStatus.textContent = "Silakan pilih file gambar saja.";
    return;
  }
  files.forEach((file) => {
    const url = URL.createObjectURL(file);
    previewUrls.push(url);
    const preview = document.createElement("div");
    preview.className = "photo-preview";
    const image = document.createElement("img");
    image.src = url;
    image.alt = `Pratinjau: ${file.name}`;
    preview.append(image);
    photoPreviews.append(preview);
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.textContent = "";
  ticketPanel.hidden = true;
  if (!validateForm()) return;

  const ticketNumber = createTicketNumber();
  const message = buildWhatsAppMessage(ticketNumber);
  const whatsappUrl = `https://wa.me/${adminWhatsApp}?text=${encodeURIComponent(message)}`;
  document.getElementById("ticket-number").textContent = ticketNumber;
  document.getElementById("whatsapp-continue").href = whatsappUrl;
  attachmentReminder.hidden = photoInput.files.length === 0;
  ticketPanel.hidden = false;
  ticketPanel.scrollIntoView({ behavior: "smooth", block: "center" });
});

contactForm.addEventListener("input", invalidatePreparedTicket);
contactForm.addEventListener("change", invalidatePreparedTicket);
renderProducts();
renderComplaintCategories();
