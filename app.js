const fileInput = document.querySelector("#fileInput");
const chooseButton = document.querySelector("#chooseButton");
const replaceButton = document.querySelector("#replaceButton");
const dropzone = document.querySelector("#dropzone");
const dropzoneCopy = document.querySelector("#dropzoneCopy");
const canvasWrap = document.querySelector("#canvasWrap");
const canvas = document.querySelector("#previewCanvas");
const context = canvas.getContext("2d");
const blurRange = document.querySelector("#blurRange");
const brushRange = document.querySelector("#brushRange");
const blurValue = document.querySelector("#blurValue");
const brushValue = document.querySelector("#brushValue");
const frameToggle = document.querySelector("#frameToggle");
const downloadButton = document.querySelector("#downloadButton");
const resetButton = document.querySelector("#resetButton");
const statusBar = document.querySelector("#statusBar");
const statusDot = document.querySelector("#statusDot");
const statusText = document.querySelector("#statusText");
const faceCount = document.querySelector("#faceCount");
const themeButton = document.querySelector("#themeButton");

let sourceImage = null;
let strokes = [];
let activeStroke = null;
let isDrawing = false;
let frameImage = null;

const frameSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
  <defs>
    <mask id="photoHole">
      <rect width="1080" height="1080" fill="white"/>
      <ellipse cx="540" cy="520" rx="286" ry="355" fill="black"/>
    </mask>
  </defs>
  <g mask="url(#photoHole)">
    <rect width="1080" height="1080" fill="#087fd1"/>
    <path d="M0 0h1080v170L0 430Z" fill="#0757a6"/>
    <path d="M0 0h1080L1080 130 0 390Z" fill="#168de0" opacity=".9"/>
    <path d="M720 0h360v1080L720 1080Z" fill="#b9d8ef" opacity=".5"/>
    <path d="M1080 0L1080 1080 790 1080 1080 0Z" fill="#f4d34f"/>
    <path d="M1080 0L1080 1080 760 1080 1080 0Z" fill="#48a8e9"/>
  </g>
  <ellipse cx="540" cy="520" rx="286" ry="355" fill="none" stroke="#2450e8" stroke-width="28"/>
  <ellipse cx="540" cy="520" rx="305" ry="374" fill="none" stroke="#42a5ec" stroke-width="18"/>
  <ellipse cx="540" cy="520" rx="324" ry="393" fill="none" stroke="#0f50aa" stroke-width="10"/>

  <circle cx="105" cy="108" r="75" fill="#0a56a3" stroke="#f4f7fb" stroke-width="12"/>
  <circle cx="105" cy="108" r="44" fill="#087fd1"/>
  <text x="105" y="120" text-anchor="middle" fill="white" font-family="Arial,sans-serif" font-weight="900" font-size="38">119</text>
  <text x="205" y="92" fill="white" font-family="Arial,sans-serif" font-weight="900" font-size="36">SIAGABRO PSC 119</text>
  <text x="205" y="125" fill="#dfefff" font-family="Arial,sans-serif" font-weight="700" font-size="18">DINAS KESEHATAN BOJONEGORO</text>
  <circle cx="930" cy="50" r="22" fill="#0757a6"/>
  <circle cx="982" cy="50" r="22" fill="#0757a6"/>
  <circle cx="1034" cy="50" r="22" fill="#0757a6"/>

  <text x="1000" y="145" text-anchor="middle" fill="#073b82" stroke="#fff" stroke-width="5" paint-order="stroke" font-family="Arial,sans-serif" font-weight="900" font-size="66">5th</text>
  <text x="1000" y="190" text-anchor="middle" fill="#073b82" stroke="#fff" stroke-width="5" paint-order="stroke" font-family="Arial,sans-serif" font-weight="900" font-size="34">anniversary</text>

  <path d="M0 830C120 880 180 1030 180 1080H0Z" fill="#dff1ff" opacity=".9"/>
  <rect x="0" y="930" width="1080" height="150" fill="#0873b9" opacity=".42"/>
  <g transform="translate(20 875)">
    <rect x="65" y="65" width="220" height="90" rx="18" fill="#e9f2f5"/>
    <path d="M65 65L105 18h125l55 47Z" fill="#e9f2f5"/>
    <rect x="205" y="25" width="66" height="46" rx="5" fill="#82ccef"/>
    <rect x="83" y="105" width="55" height="18" rx="5" fill="#0a57a3"/>
    <circle cx="105" cy="155" r="28" fill="#263238"/>
    <circle cx="105" cy="155" r="11" fill="#bfc8cc"/>
    <circle cx="245" cy="155" r="28" fill="#263238"/>
    <circle cx="245" cy="155" r="11" fill="#bfc8cc"/>
    <rect x="22" y="148" width="290" height="26" rx="12" fill="#f4f7f9"/>
    <text x="168" y="170" text-anchor="middle" fill="#d52121" font-family="Arial,sans-serif" font-weight="900" font-size="24">AMBULANCE</text>
  </g>
  <text x="340" y="968" fill="white" stroke="#0873b9" stroke-width="8" paint-order="stroke" font-family="Arial,sans-serif" font-weight="900" font-size="44">SIAP</text>
  <text x="340" y="1012" fill="white" stroke="#0873b9" stroke-width="8" paint-order="stroke" font-family="Arial,sans-serif" font-weight="900" font-size="44">SIGAP</text>
  <text x="340" y="1056" fill="white" stroke="#0873b9" stroke-width="8" paint-order="stroke" font-family="Arial,sans-serif" font-weight="900" font-size="44">SELAMAT</text>
  <rect x="520" y="930" width="535" height="105" rx="16" fill="#1d4e7a" opacity=".95"/>
  <text x="550" y="973" fill="white" font-family="Arial,sans-serif" font-weight="900" font-size="34">LAYANAN</text>
  <text x="550" y="1014" fill="white" font-family="Arial,sans-serif" font-weight="900" font-size="34">KEGAWATDARURATAN MEDIS</text>
  <rect x="520" y="1034" width="535" height="46" fill="#d93025"/>
  <text x="788" y="1068" text-anchor="middle" fill="white" font-family="Arial,sans-serif" font-weight="900" font-size="38">24 JAM GRATIS</text>
</svg>`;

function loadFrame() {
  frameImage = new Image();
  frameImage.onload = render;
  frameImage.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(frameSvg)}`;
}

function setStatus(type, message) {
  statusBar.hidden = false;
  statusDot.className = `status-dot ${type}`;
  statusText.textContent = message;
}

function updateRange(input) {
  const min = Number(input.min);
  const max = Number(input.max);
  const value = Number(input.value);
  const percent = ((value - min) / (max - min)) * 100;
  input.style.background = `linear-gradient(to right, var(--accent) 0 ${percent}%, #e6eaf0 ${percent}% 100%)`;
  if (document.body.classList.contains("dark")) {
    input.style.background = `linear-gradient(to right, var(--accent) 0 ${percent}%, #374255 ${percent}% 100%)`;
  }
}

function openFilePicker() {
  fileInput.click();
}

chooseButton.addEventListener("click", (event) => {
  event.stopPropagation();
  openFilePicker();
});

replaceButton.addEventListener("click", (event) => {
  event.stopPropagation();
  openFilePicker();
});

dropzone.addEventListener("click", () => {
  if (!sourceImage) openFilePicker();
});

dropzone.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && !sourceImage) {
    event.preventDefault();
    openFilePicker();
  }
});

["dragenter", "dragover"].forEach((name) => {
  dropzone.addEventListener(name, (event) => {
    event.preventDefault();
    dropzone.classList.add("dragging");
  });
});

["dragleave", "drop"].forEach((name) => {
  dropzone.addEventListener(name, (event) => {
    event.preventDefault();
    dropzone.classList.remove("dragging");
  });
});

dropzone.addEventListener("drop", (event) => {
  const file = event.dataTransfer.files[0];
  if (file) loadFile(file);
});

fileInput.addEventListener("change", () => {
  if (fileInput.files[0]) loadFile(fileInput.files[0]);
});

async function loadFile(file) {
  if (!file.type.startsWith("image/")) {
    setStatus("error", "Pilih file gambar yang valid");
    return;
  }

  const url = URL.createObjectURL(file);
  const image = new Image();
  image.onload = async () => {
    sourceImage = image;
    canvas.width = 1080;
    canvas.height = 1080;
    dropzoneCopy.hidden = true;
    canvasWrap.hidden = false;
    blurRange.disabled = false;
    brushRange.disabled = false;
    frameToggle.disabled = false;
    resetButton.disabled = false;
    strokes = [];
    setStatus("success", "Seret kuas pada area yang ingin diburamkan");
    faceCount.textContent = "";
    render();
    downloadButton.disabled = false;
  };
  image.onerror = () => setStatus("error", "Foto tidak dapat dibaca");
  image.src = url;
}

function render() {
  if (!sourceImage) return;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.filter = "none";

  const framed = frameToggle.checked;
  if (framed) {
    context.save();
    context.beginPath();
    context.ellipse(540, 520, 286, 355, 0, 0, Math.PI * 2);
    context.clip();
    drawCoverImage(sourceImage, 254, 165, 572, 710);
    context.restore();
  } else {
    context.drawImage(sourceImage, 0, 0, canvas.width, canvas.height);
  }

  const blurRadius = Number(blurRange.value);
  strokes.forEach((stroke) => {
    stroke.points.forEach((point) => {
      context.save();
      context.beginPath();
      context.arc(point.x, point.y, stroke.radius, 0, Math.PI * 2);
      if (framed) {
        context.clip();
        context.beginPath();
        context.ellipse(540, 520, 286, 355, 0, 0, Math.PI * 2);
      }
      context.clip();
      context.filter = `blur(${blurRadius}px)`;
      if (framed) {
        drawCoverImage(sourceImage, 254, 165, 572, 710);
      } else {
        context.drawImage(sourceImage, 0, 0, canvas.width, canvas.height);
      }
      context.restore();
    });
  });

  if (framed && frameImage && frameImage.complete) {
    context.drawImage(frameImage, 0, 0, canvas.width, canvas.height);
  }
}

function drawCoverImage(image, x, y, width, height) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  context.drawImage(
    image,
    x + (width - drawWidth) / 2,
    y + (height - drawHeight) / 2,
    drawWidth,
    drawHeight
  );
}

function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener("pointerdown", (event) => {
  if (!sourceImage) return;
  event.preventDefault();
  canvas.setPointerCapture(event.pointerId);
  isDrawing = true;
  const rect = canvas.getBoundingClientRect();
  activeStroke = {
    radius: Number(brushRange.value) * (canvas.width / rect.width),
    points: [getCanvasPoint(event)],
  };
  strokes.push(activeStroke);
  render();
});

canvas.addEventListener("pointermove", (event) => {
  if (!isDrawing || !activeStroke) return;
  activeStroke.points.push(getCanvasPoint(event));
  render();
});

function finishStroke(event) {
  if (!isDrawing) return;
  if (event && canvas.hasPointerCapture(event.pointerId)) {
    canvas.releasePointerCapture(event.pointerId);
  }
  isDrawing = false;
  activeStroke = null;
  faceCount.textContent = `${strokes.length} area diburamkan`;
  setStatus("success", "Blur manual diterapkan");
}

canvas.addEventListener("pointerup", finishStroke);
canvas.addEventListener("pointercancel", finishStroke);

blurRange.addEventListener("input", () => {
  blurValue.textContent = `${blurRange.value} px`;
  updateRange(blurRange);
  render();
});

brushRange.addEventListener("input", () => {
  brushValue.textContent = `${brushRange.value} px`;
  updateRange(brushRange);
  render();
});

downloadButton.addEventListener("click", () => {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = "foto-blur.png";
    link.click();
    URL.revokeObjectURL(url);
  }, "image/png");
});

resetButton.addEventListener("click", () => {
  blurRange.value = 28;
  brushRange.value = 80;
  frameToggle.checked = true;
  blurValue.textContent = "28 px";
  brushValue.textContent = "80 px";
  updateRange(blurRange);
  updateRange(brushRange);
  strokes = [];
  faceCount.textContent = "";
  setStatus("success", "Semua area blur telah dihapus");
  render();
});

themeButton.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  updateRange(blurRange);
  updateRange(brushRange);
});

frameToggle.addEventListener("change", render);

loadFrame();

updateRange(blurRange);
updateRange(brushRange);
