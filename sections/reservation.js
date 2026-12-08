"use strict";

observeReveals(".reservation-section");

const reservationForm = document.getElementById("reservation-form");
const reservationDate = document.getElementById("reservation-date");
const reservationStatus = document.getElementById("reservation-status");
const reservationWhatsapp = document.getElementById("reservation-whatsapp");

const localToday = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);
reservationDate.min = localToday;

reservationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!reservationForm.reportValidity()) return;

  const formData = new FormData(reservationForm);
  const notes = formData.get("notes");
  const message = [
    "Halo QuickBite, saya ingin mengajukan reservasi:",
    `Nama: ${formData.get("name")}`,
    `Nomor telepon: ${formData.get("phone")}`,
    `Tanggal: ${formData.get("date")}`,
    `Waktu: ${formData.get("time")}`,
    `Jumlah tamu: ${formData.get("guests")}`,
    ...(notes ? [`Permintaan khusus: ${notes}`] : [])
  ].join("\n");

  reservationWhatsapp.href = `https://wa.me/6281226470386?text=${encodeURIComponent(message)}`;
  reservationWhatsapp.hidden = false;
  reservationStatus.textContent =
    "Rincian siap dikirim. Buka WhatsApp untuk mengirim permintaan dan menunggu konfirmasi tim kami.";
  reservationWhatsapp.focus();
});
