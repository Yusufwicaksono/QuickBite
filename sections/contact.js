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
    { name: "Cashier & Staff", details: ["Cashier service", "Staff attitude", "Staff friendliness", "Slow service"] },
    { name: "Food & Beverages", details: ["Food quality", "Food taste", "Undercooked food", "Cold food", "Ingredient freshness", "Drink did not match my order"] },
    { name: "Orders & Queues", details: ["Incorrect order", "Missing items", "Late order", "Long queue"] },
    { name: "Cleanliness & Payment", details: ["Table cleanliness", "Restaurant cleanliness", "Dining equipment cleanliness", "Payment issue", "Billing error"] }
  ],
  "Ask About Menu": [
    { name: "Ingredients & Allergens", details: ["Ingredient information", "Allergen information", "Dietary requirements"] },
    { name: "Menu Availability", details: ["Item availability", "Seasonal menu", "Restaurant availability"] },
    { name: "Menu Prices", details: ["Price information", "Combo or meal information"] },
    { name: "Other Menu Question", details: ["Other menu inquiry"] }
  ],
  "Service Suggestions": [
    { name: "Food & Beverages", details: ["New menu suggestion", "Food quality suggestion", "Beverage suggestion"] },
    { name: "Customer Service", details: ["Staff service suggestion", "Queue or ordering suggestion"] },
    { name: "Restaurant Experience", details: ["Cleanliness suggestion", "Restaurant facilities suggestion"] },
    { name: "Other Suggestion", details: ["Other service suggestion"] }
  ],
  "Order & Delivery": [
    { name: "Order Accuracy", details: ["Incorrect order", "Missing items", "Special request not followed"] },
    { name: "Delivery Timing", details: ["Delayed delivery", "Delivery status question"] },
    { name: "Delivery Experience", details: ["Delivery handoff", "Packaging issue"] },
    { name: "Payment & Billing", details: ["Payment issue", "Billing error", "Refund question"] }
  ]
};
const topicDescriptions = {
  "Restaurant Complaint": "Tell us what happened at the restaurant or with your meal.",
  "Ask About Menu": "Ask our team about menu items, ingredients, availability, or other menu questions.",
  "Service Suggestions": "Share an idea that could make the QuickBite experience better.",
  "Order & Delivery": "Tell us about an order or delivery issue so we can review the details."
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
      <input type="checkbox" value="${index}" aria-label="Select ${item.name}"${isSelected ? " checked" : ""}>
    </label>`;
  }).join("");
}

function updateProductSelection() {
  const names = [...selectedProducts].map((index) => menuItems[index].name);
  selectionCount.textContent = `${names.length} product${names.length === 1 ? "" : "s"} selected`;
  selectedProductNames.textContent = names.length ? names.join(", ") : "No products selected yet.";
  renderProducts();
}

function renderComplaintCategories() {
  const topic = contactForm.elements.topic.value;
  categoryGrid.setAttribute("aria-label", topic === "Restaurant Complaint" ? "Complaint categories" : "Support categories");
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
  subcategorySelect.innerHTML = `<option value="">Select a detail</option>${category.details.map((detail) => `<option value="${detail}">${detail}</option>`).join("")}`;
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
    formStatus.textContent = "Please select a complaint category.";
    categoryGrid.querySelector("button").focus();
    return false;
  }
  if (!subcategorySelect.value) {
    formStatus.textContent = "Please select a complaint detail.";
    subcategorySelect.focus();
    return false;
  }
  const topic = contactForm.elements.topic.value;
  const productRelatedComplaint = selectedCategory === "Food & Beverages" ||
    (selectedCategory === "Orders & Queues" && ["Incorrect order", "Missing items"].includes(subcategorySelect.value));
  if (topic === "Restaurant Complaint" && productRelatedComplaint && selectedProducts.size === 0) {
    formStatus.textContent = "Please select at least one product for this food or order complaint.";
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
  const productText = selectedNames.length ? selectedNames.join(", ") : "Not applicable";
  return `NEW CUSTOMER COMPLAINT - QUICKBITE

CUSTOMER INFORMATION:
Name: ${contactForm.elements.name.value.trim()}
Email: ${contactForm.elements.email.value.trim()}
Phone Number: ${contactForm.elements.phone.value.trim()}

COMPLAINT INFORMATION:
Topic: ${contactForm.elements.topic.value}
Selected Products: ${productText}
Complaint Category: ${selectedCategory}
Subcategory: ${subcategorySelect.value}
Order ID: ${contactForm.elements.orderId.value.trim() || "Not provided"}
Incident Date: ${contactForm.elements.incidentDate.value}
Complaint Ticket: ${ticketNumber}

COMPLAINT DETAILS:
${contactForm.elements.message.value.trim()}

PREFERRED RESOLUTION:
${contactForm.elements.resolution.value || "Not specified"}

Please review this complaint and assist the customer.

QUICKBITE CUSTOMER SERVICE.`;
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
    document.getElementById("category-heading").textContent = topic === "Restaurant Complaint" ? "Select Complaint Category" : "Choose a Support Category";
    document.querySelector("#category-heading + p").textContent = topic === "Restaurant Complaint"
      ? "Choose a category, then select the most relevant detail."
      : "Choose the area that best matches your question or suggestion.";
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
    formStatus.textContent = "You can upload a maximum of 3 photos.";
    return;
  }
  if (files.some((file) => !file.type.startsWith("image/"))) {
    photoInput.value = "";
    formStatus.textContent = "Please choose image files only.";
    return;
  }
  files.forEach((file) => {
    const url = URL.createObjectURL(file);
    previewUrls.push(url);
    const preview = document.createElement("div");
    preview.className = "photo-preview";
    const image = document.createElement("img");
    image.src = url;
    image.alt = `Preview: ${file.name}`;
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
