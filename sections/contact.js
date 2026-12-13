"use strict";
observeReveals("#contact");

const adminWhatsApp = "628XXXXXXXXXX";
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

["name", "email", "message"].forEach((fieldName) => {
  contactForm.elements[fieldName].addEventListener("input", (event) => {
    event.currentTarget.setCustomValidity("");
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = contactForm.elements.name;
  const email = contactForm.elements.email;
  const subject = contactForm.elements.subject;
  const message = contactForm.elements.message;

  name.setCustomValidity(name.value.trim() ? "" : "Masukkan nama lengkap.");
  email.setCustomValidity(email.value.trim() ? "" : "Masukkan alamat email.");
  message.setCustomValidity(message.value.trim() ? "" : "Masukkan pesan Anda.");

  if (!contactForm.checkValidity()) {
    contactForm.reportValidity();
    return;
  }

  const whatsappMessage = `NEW CUSTOMER COMPLAINT - QUICKBITE

Hello QuickBite Admin!

You have received a new message from a customer.

CUSTOMER INFORMATION:
Full Name: ${name.value.trim()}
Email Address: ${email.value.trim()}

COMPLAINT DETAILS:
Subject: ${subject.value}

Customer Message:
${message.value.trim()}

Please review and respond to this customer as soon as possible.

Thank you.
QUICKBITE CUSTOMER SERVICE`;
  const whatsappUrl = `https://wa.me/${adminWhatsApp}?text=${encodeURIComponent(whatsappMessage)}`;
  const whatsappWindow = window.open(whatsappUrl, "_blank");

  if (whatsappWindow) {
    whatsappWindow.opener = null;
    formStatus.textContent =
      "WhatsApp terbuka dengan pesan siap ditinjau. Tekan Send di WhatsApp untuk mengirim.";
  } else {
    window.location.assign(whatsappUrl);
  }
});