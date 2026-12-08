"use strict";

const reelDuration = 15000;
const reelWidth = 1280;
const reelHeight = 720;
const reelScenes = [
  { title: "Lapar? QuickBite!", subtitle: "Rasa lezat, cepat sampai.", background: "#fff8eb", foreground: "#171615", accent: "#c9141e", food: "burger" },
  { title: "Burger juicy", subtitle: "Satu gigitan, langsung happy.", background: "#c9141e", foreground: "#ffffff", accent: "#ffc629", food: "burger" },
  { title: "Ayam crispy", subtitle: "Renyah di luar, juicy di dalam.", background: "#ffc629", foreground: "#171615", accent: "#c9141e", food: "chicken" },
  { title: "Combo hemat", subtitle: "Burger + ayam + kentang  |  Rp35.000", background: "#fff8eb", foreground: "#171615", accent: "#c9141e", food: "burger" },
  { title: "Pesan sekarang!", subtitle: "QuickBite — Fast Service. Great Taste.", background: "#171615", foreground: "#ffffff", accent: "#ffc629", food: "burger" }
];

const createReelButton = document.getElementById("create-menu-reel");
const reelCanvas = document.getElementById("menu-reel-canvas");
const reelVideo = document.getElementById("menu-reel-player");
const reelStatus = document.getElementById("menu-reel-status");
const downloadReel = document.getElementById("download-menu-reel");
const reelContext = reelCanvas.getContext("2d");
let reelUrl;

function roundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function drawBurger(context, x, y, scale, time, accent) {
  context.save();
  context.translate(x, y + Math.sin(time * 2.2) * 11);
  context.scale(scale, scale);
  context.rotate(Math.sin(time * 1.4) * .035);
  context.shadowColor = "#00000038";
  context.shadowBlur = 28;
  context.shadowOffsetY = 16;

  context.fillStyle = "#e8a84a";
  context.beginPath();
  context.ellipse(0, -72, 220, 92, 0, Math.PI, 0);
  context.lineTo(220, -60);
  context.ellipse(0, -60, 220, 45, 0, 0, Math.PI);
  context.closePath();
  context.fill();

  context.shadowColor = "transparent";
  context.fillStyle = "#f7d27b";
  for (let i = 0; i < 13; i++) {
    const seed = i * 2.4;
    const sx = Math.cos(seed) * (75 + (i % 3) * 35);
    const sy = -104 + Math.sin(seed) * 32;
    context.beginPath();
    context.ellipse(sx, sy, 5, 11, seed, 0, Math.PI * 2);
    context.fill();
  }

  context.fillStyle = "#71a83f";
  context.beginPath();
  context.moveTo(-225, -28);
  for (let i = 0; i <= 12; i++) {
    context.lineTo(-225 + i * 37.5, -28 + (i % 2 ? 12 : -7));
  }
  context.lineTo(225, 0);
  context.lineTo(-225, 0);
  context.closePath();
  context.fill();

  context.fillStyle = "#5b3020";
  roundedRect(context, -215, 0, 430, 60, 20);
  context.fill();

  context.fillStyle = accent;
  context.beginPath();
  context.moveTo(-210, 54);
  context.lineTo(215, 54);
  context.lineTo(177, 105);
  context.lineTo(-165, 105);
  context.closePath();
  context.fill();

  context.fillStyle = "#e97836";
  roundedRect(context, -220, 100, 440, 42, 18);
  context.fill();

  context.fillStyle = "#e8a84a";
  context.beginPath();
  context.ellipse(0, 132, 220, 50, 0, 0, Math.PI);
  context.lineTo(220, 132);
  context.closePath();
  context.fill();
  context.restore();
}

function drawChicken(context, x, y, scale, time, accent) {
  context.save();
  context.translate(x, y + Math.sin(time * 2.2) * 11);
  context.scale(scale, scale);
  context.rotate(-.16 + Math.sin(time * 1.4) * .035);
  context.shadowColor = "#00000038";
  context.shadowBlur = 28;
  context.shadowOffsetY = 16;
  context.fillStyle = "#e97836";
  context.beginPath();
  context.ellipse(0, 0, 160, 205, -.2, 0, Math.PI * 2);
  context.fill();
  context.shadowColor = "transparent";
  context.fillStyle = "#ffc978";
  for (let i = 0; i < 11; i++) {
    const angle = i * 2.4;
    context.beginPath();
    context.arc(Math.cos(angle) * 105, Math.sin(angle) * 140, 13, 0, Math.PI * 2);
    context.fill();
  }
  context.strokeStyle = "#fff8eb";
  context.lineWidth = 34;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(20, 155);
  context.lineTo(95, 235);
  context.stroke();
  context.fillStyle = "#fff8eb";
  context.beginPath();
  context.arc(78, 223, 25, 0, Math.PI * 2);
  context.arc(112, 249, 25, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = accent;
  context.restore();
}

function drawReelFrame(time) {
  if (!Number.isFinite(time)) {
    throw new Error("Timestamp animasi video tidak valid.");
  }
  const frameTime = Math.max(0, Math.min(time, reelScenes.length * 3 - .001));
  const sceneIndex = Math.floor(frameTime / 3);
  const scene = reelScenes[sceneIndex];
  if (!scene) {
    throw new Error(`Adegan video tidak ditemukan (waktu ${frameTime}s, indeks ${sceneIndex}).`);
  }
  const localTime = frameTime - sceneIndex * 3;
  const fade = Math.min(1, localTime / .35, (3 - localTime) / .35);
  const context = reelContext;

  context.globalAlpha = 1;
  context.fillStyle = scene.background;
  context.fillRect(0, 0, reelWidth, reelHeight);
  context.fillStyle = `${scene.accent}18`;
  context.beginPath();
  context.arc(1070, 135, 250 + Math.sin(frameTime) * 14, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.arc(110, 640, 190, 0, Math.PI * 2);
  context.fill();

  context.globalAlpha = Math.max(.25, fade);
  context.textAlign = "left";
  context.fillStyle = scene.accent;
  context.font = "800 27px Arial, sans-serif";
  context.fillText("QUICKBITE", 92, 100);
  context.fillStyle = scene.foreground;
  context.font = "800 68px Arial, sans-serif";
  context.fillText(scene.title, 92, 280);
  context.font = "500 31px Arial, sans-serif";
  context.fillText(scene.subtitle, 96, 342);

  if (scene.food === "chicken") {
    drawChicken(context, 900, 365, 1, frameTime, scene.accent);
  } else {
    drawBurger(context, 900, 375, 1, frameTime, scene.accent);
  }

  context.globalAlpha = 1;
  context.fillStyle = `${scene.foreground}33`;
  roundedRect(context, 92, 638, 1096, 8, 4);
  context.fill();
  context.fillStyle = scene.accent;
  roundedRect(context, 92, 638, 1096 * Math.min(1, frameTime / (reelDuration / 1000)), 8, 4);
  context.fill();
  context.fillStyle = scene.foreground;
  context.font = "600 17px Arial, sans-serif";
  context.textAlign = "right";
  context.fillText(`${String(sceneIndex + 1).padStart(2, "0")} / 05`, 1188, 680);
}

function playJingle(audioContext, destination) {
  const master = audioContext.createGain();
  master.gain.value = .12;
  master.connect(destination);
  master.connect(audioContext.destination);

  const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 659.25, 783.99, 1046.5];
  for (let index = 0; index < 48; index++) {
    const start = audioContext.currentTime + .08 + index * .29;
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = melody[index % melody.length];
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(.42, start + .025);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + .24);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(start);
    oscillator.stop(start + .25);
  }
}

async function createMenuReel() {
  createReelButton.disabled = true;
  downloadReel.hidden = true;
  reelVideo.hidden = true;
  reelCanvas.hidden = false;
  reelStatus.textContent = "Sedang membuat video dan jingle 15 detik...";

  let audioContext;
  let canvasStream;
  let recorder;
  try {
    if (!reelCanvas.captureStream || !window.MediaRecorder) {
      throw new Error("Browser ini belum mendukung pembuatan video.");
    }

    const videoElement = document.createElement("video");
    const mimeType = ["video/webm;codecs=vp8,opus", "video/webm;codecs=vp9,opus", "video/webm"]
      .find((type) => MediaRecorder.isTypeSupported(type) && videoElement.canPlayType(type));
    if (!mimeType) {
      throw new Error("Browser ini belum mendukung perekaman dan pemutaran video WebM.");
    }

    audioContext = new AudioContext();
    await audioContext.resume();
    const audioDestination = audioContext.createMediaStreamDestination();
    canvasStream = reelCanvas.captureStream(30);
    const stream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...audioDestination.stream.getAudioTracks()
    ]);
    recorder = new MediaRecorder(stream, { mimeType });
    const chunks = [];
    const recording = new Promise((resolve, reject) => {
      recorder.addEventListener("dataavailable", (event) => {
        if (event.data.size) chunks.push(event.data);
      });
      recorder.addEventListener("error", (event) => reject(event.error || new Error("Perekaman video gagal.")), { once: true });
      recorder.addEventListener("stop", () => resolve(new Blob(chunks, { type: mimeType })), { once: true });
    });

    playJingle(audioContext, audioDestination);
    recorder.start(250);
    const startedAt = performance.now();
    let frameError;
    function animate() {
      try {
        const elapsed = performance.now() - startedAt;
        drawReelFrame(Math.min(reelDuration - 1, elapsed) / 1000);
        if (elapsed >= reelDuration) {
          recorder.stop();
          return;
        }
        requestAnimationFrame(animate);
      } catch (error) {
        frameError = error;
        if (recorder.state !== "inactive") recorder.stop();
      }
    }
    requestAnimationFrame(animate);

    const videoBlob = await recording;
    if (frameError) throw frameError;
    if (!videoBlob.size) {
      throw new Error("Video kosong dan tidak dapat diputar.");
    }
    if (reelUrl) URL.revokeObjectURL(reelUrl);
    reelUrl = URL.createObjectURL(videoBlob);
    reelVideo.addEventListener("error", () => {
      reelStatus.textContent = "Video berhasil dibuat, tetapi browser ini tidak dapat memutarnya. Unduh file untuk mencoba pemutar yang mendukung WebM.";
    }, { once: true });
    reelVideo.src = reelUrl;
    reelVideo.hidden = false;
    reelCanvas.hidden = true;
    downloadReel.href = reelUrl;
    downloadReel.hidden = false;
    reelStatus.textContent = "Video 15 detik siap diputar, lengkap dengan jingle QuickBite.";
    createReelButton.textContent = "Buat ulang video";
  } catch (error) {
    console.error("QuickBite video gagal dibuat:", error);
    reelStatus.textContent = error.message;
    reelCanvas.hidden = true;
    reelVideo.hidden = false;
  } finally {
    if (recorder && recorder.state !== "inactive") recorder.stop();
    if (canvasStream) canvasStream.getTracks().forEach((track) => track.stop());
    if (audioContext && audioContext.state !== "closed") await audioContext.close();
    createReelButton.disabled = false;
  }
}

createReelButton.addEventListener("click", createMenuReel);
