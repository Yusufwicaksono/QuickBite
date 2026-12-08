"use strict";
observeReveals("#contact");

document.getElementById("contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = new FormData(form);
  const subject = encodeURIComponent(values.get("subject"));
  const body = encodeURIComponent(
    `Nama: ${values.get("name")}\nEmail: ${values.get("email")}\n\n${values.get("message")}`
  );
  document.getElementById("form-status").textContent =
    "Aplikasi email terbuka untuk mengirim pesan. Silakan kirim email dari aplikasi tersebut.";
  window.location.href = `mailto:hello@quickbite.id?subject=${subject}&body=${body}`;
});