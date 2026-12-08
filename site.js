"use strict";

function observeReveals(sectionSelector) {
  const section = document.querySelector(sectionSelector);
  if (!section) return;
  const elements = [
    ...(section.matches(".reveal:not(.is-visible)") ? [section] : []),
    ...section.querySelectorAll(".reveal:not(.is-visible)")
  ];
  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }
  if (!window.quickBiteRevealObserver) {
    window.quickBiteRevealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
  }
  elements.forEach((element) => window.quickBiteRevealObserver.observe(element));
}

function imageUrl(id, width = 620) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;
}

function openDialog(content, extraClass = "") {
  const dialog = document.getElementById("detail-dialog");
  document.getElementById("dialog-content").innerHTML = content;
  dialog.classList.toggle("article-dialog", extraClass === "article");
  dialog.classList.toggle("cart-dialog", extraClass === "cart");
  dialog.showModal();
  document.body.classList.add("dialog-open");
}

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

const detailDialog = document.getElementById("detail-dialog");
detailDialog.querySelector(".dialog-close").addEventListener("click", () => detailDialog.close());
detailDialog.addEventListener("click", (event) => {
  if (event.target === detailDialog) detailDialog.close();
});
detailDialog.addEventListener("close", () => {
  document.body.classList.remove("dialog-open");
  detailDialog.classList.remove("article-dialog", "cart-dialog");
});

const cartCount = window.localStorage.getItem("quickbite-cart-count") || "0";
const cartBadge = document.getElementById("cart-count");
if (cartBadge) {
  cartBadge.textContent = cartCount;
  document.querySelector(".cart-button").setAttribute("aria-label", `Keranjang, ${cartCount} item`);
}

observeReveals("body");
