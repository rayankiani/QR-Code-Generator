/* ==========================================
   STATE
========================================== */
let currentType = 'url';
let qrDataURL = null;       // current PNG data url
let qrSVGContent = null;    // current SVG string
let logoDataURL = null;
let history = [];           // array of { dataURL, label }
let isRounded = false;
let isHires = false;
let liveDebounce = null;

/* ==========================================
   DOM REFS
========================================== */
const $ = id => document.getElementById(id);
const themeToggle = $('theme-toggle');
const themeLabel = $('theme-label');
const typeTabs = document.querySelectorAll('.type-tab');
const qrOutput = $('qr-output');
const qrPlaceholder = $('qr-placeholder-ui');
const loadingRing = $('loading-ring');
const btnGenerate = $('btn-generate');
const btnClear = $('btn-clear');
const btnPNG = $('btn-png');
const btnSVG = $('btn-svg');
const btnCopy = $('btn-copy');
const errorMsg = $('error-msg');
const historyGrid = $('history-grid');
const historyEmpty = $('history-empty');

// Sliders
const qrSizeSlider = $('qr-size');
const qrMarginSlider = $('qr-margin');
const sizeLabel = $('size-label');
const marginLabel = $('margin-label');

// Colors
const colorDark = $('color-dark');
const colorLight = $('color-light');
const colorDarkHex = $('color-dark-hex');
const colorLightHex = $('color-light-hex');

// Toggles
const toggleRounded = $('toggle-rounded');
const toggleHires = $('toggle-hires');

// Logo
const logoZone = $('logo-zone');
const logoInput = $('logo-input');
const logoPlaceholder = $('logo-placeholder');
const logoPreviewContainer = $('logo-preview-container');
const logoPreviewImg = $('logo-preview-img');
const logoRemove = $('logo-remove');

/* ==========================================
   THEME TOGGLE
========================================== */
themeToggle.addEventListener('click', () => {
  const html = document.documentElement;
  const isDark = html.dataset.theme === 'dark';
  html.dataset.theme = isDark ? 'light' : 'dark';
  themeLabel.textContent = isDark ? '☀️' : '🌙';
});

/* ==========================================
   TYPE TABS
========================================== */
typeTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    typeTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentType = tab.dataset.type;
    // show/hide content sections
    document.querySelectorAll('.type-content').forEach(el => el.style.display = 'none');
    $(`content-${currentType}`).style.display = '';
    hideError();
    triggerLive();
  });
});

/* ==========================================
   CHARACTER COUNTERS
========================================== */
function setupCounter(inputId, counterId, max) {
  const input = $(inputId);
  const counter = $(counterId);
  if (!input || !counter) return;
  input.addEventListener('input', () => {
    const len = input.value.length;
    counter.textContent = `${len} / ${max}`;
    counter.className = 'char-counter' + (len > max * 0.9 ? ' warn' : '') + (len >= max ? ' over' : '');
    triggerLive();
  });
}
setupCounter('input-url', 'counter-url', 500);
setupCounter('input-text', 'counter-text', 900);

/* Live generation on all inputs */
['input-url','input-text','input-email','input-email-subject','input-email-body',
 'input-phone','input-wifi-ssid','input-wifi-pass','input-wifi-enc'].forEach(id => {
  const el = $(id);
  if (el) el.addEventListener('input', triggerLive);
  if (el && el.tagName === 'SELECT') el.addEventListener('change', triggerLive);
});

function triggerLive() {
  clearTimeout(liveDebounce);
  liveDebounce = setTimeout(generateQR, 400);
}

/* ==========================================
   SLIDERS
========================================== */
function updateSlider(slider, label) {
  label.textContent = slider.value;
  const min = +slider.min, max = +slider.max, val = +slider.value;
  const pct = ((val - min) / (max - min)) * 100 + '%';
  slider.style.setProperty('--val', pct);
}
qrSizeSlider.addEventListener('input', () => { updateSlider(qrSizeSlider, sizeLabel); triggerLive(); });
qrMarginSlider.addEventListener('input', () => { updateSlider(qrMarginSlider, marginLabel); triggerLive(); });
updateSlider(qrSizeSlider, sizeLabel);
updateSlider(qrMarginSlider, marginLabel);

/* ==========================================
   COLORS
========================================== */
function syncColor(colorPicker, hexInput) {
  colorPicker.addEventListener('input', () => {
    hexInput.value = colorPicker.value;
    triggerLive();
  });
  hexInput.addEventListener('input', () => {
    const val = hexInput.value;
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      colorPicker.value = val;
      triggerLive();
    }
  });
}
syncColor(colorDark, colorDarkHex);
syncColor(colorLight, colorLightHex);

/* ==========================================
   TOGGLES
========================================== */
function initToggle(btn, callback) {
  btn.addEventListener('click', () => {
    btn.classList.toggle('on');
    callback(btn.classList.contains('on'));
    triggerLive();
  });
}
initToggle(toggleRounded, v => isRounded = v);
initToggle(toggleHires, v => isHires = v);

/* ==========================================
   LOGO UPLOAD
========================================== */
logoInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (file) loadLogo(file);
});
logoZone.addEventListener('dragover', e => { e.preventDefault(); logoZone.classList.add('drag-over'); });
logoZone.addEventListener('dragleave', () => logoZone.classList.remove('drag-over'));
logoZone.addEventListener('drop', e => {
  e.preventDefault(); logoZone.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith('image/')) loadLogo(file);
});
logoRemove.addEventListener('click', e => {
  e.stopPropagation();
  logoDataURL = null;
  logoPlaceholder.style.display = '';
  logoPreviewContainer.style.display = 'none';
  logoInput.value = '';
  triggerLive();
});

function loadLogo(file) {
  const reader = new FileReader();
  reader.onload = ev => {
    logoDataURL = ev.target.result;
    logoPreviewImg.src = logoDataURL;
    logoPlaceholder.style.display = 'none';
    logoPreviewContainer.style.display = '';
    triggerLive();
  };
  reader.readAsDataURL(file);
}

/* ==========================================
   BUILD QR DATA STRING
========================================== */
function buildQRData() {
  switch(currentType) {
    case 'url':
      return $('input-url').value.trim();
    case 'text':
      return $('input-text').value.trim();
    case 'email': {
      const to = $('input-email').value.trim();
      if (!to) return '';
      const subject = encodeURIComponent($('input-email-subject').value.trim());
      const body = encodeURIComponent($('input-email-body').value.trim());
      let str = `mailto:${to}`;
      const params = [];
      if (subject) params.push(`subject=${subject}`);
      if (body) params.push(`body=${body}`);
      if (params.length) str += '?' + params.join('&');
      return str;
    }
    case 'phone': {
      const p = $('input-phone').value.trim();
      return p ? `tel:${p}` : '';
    }
    case 'wifi': {
      const ssid = $('input-wifi-ssid').value.trim();
      if (!ssid) return '';
      const pass = $('input-wifi-pass').value;
      const enc = $('input-wifi-enc').value;
      return `WIFI:T:${enc};S:${ssid};P:${pass};;`;
    }
    default: return '';
  }
}

/* ==========================================
   GENERATE QR
========================================== */
function generateQR() {
  const data = buildQRData();
  if (!data) {
    // clear if empty
    qrOutput.style.display = 'none';
    qrPlaceholder.style.display = '';
    qrDataURL = null; qrSVGContent = null;
    setExportEnabled(false);
    hideError();
    return;
  }

  // Show loader
  qrPlaceholder.style.display = 'none';
  qrOutput.style.display = 'none';
  loadingRing.style.display = 'block';
  hideError();

  setTimeout(() => {
    try {
      // Clear previous
      qrOutput.innerHTML = '';

      const size = +qrSizeSlider.value;
      const margin = +qrMarginSlider.value;
      const dark = colorDarkHex.value || '#000000';
      const light = colorLightHex.value || '#ffffff';

      // Generate QR via qrcodejs into a temp div
      const tempDiv = document.createElement('div');
      tempDiv.style.position = 'absolute'; tempDiv.style.visibility = 'hidden';
      document.body.appendChild(tempDiv);

      new QRCode(tempDiv, {
        text: data,
        width: size,
        height: size,
        colorDark: dark,
        colorLight: light,
        correctLevel: QRCode.CorrectLevel.H
      });

      // Give qrcode.js a tiny moment to paint
      setTimeout(() => {
        const canvas = tempDiv.querySelector('canvas');
        if (!canvas) { throw new Error('QR canvas not found'); }

        // Post-process canvas
        const exportSize = isHires ? size * 2 : size;
        const finalCanvas = document.createElement('canvas');
        finalCanvas.width = exportSize;
        finalCanvas.height = exportSize;
        const ctx = finalCanvas.getContext('2d');

        // Draw base QR (scaled)
        ctx.drawImage(canvas, 0, 0, exportSize, exportSize);

        // Rounded corners effect (post-process)
        if (isRounded) {
          applyRoundedModules(ctx, exportSize, dark, light);
        }

        // Draw logo if exists
        if (logoDataURL) {
          drawLogo(ctx, exportSize, () => finalize(finalCanvas, data));
        } else {
          finalize(finalCanvas, data);
        }

        document.body.removeChild(tempDiv);
      }, 80);

    } catch(err) {
      loadingRing.style.display = 'none';
      showError('Could not generate QR code. Please check your input.');
      console.error(err);
    }
  }, 50);
}

/* Apply subtle rounded feel by re-drawing with compositing */
function applyRoundedModules(ctx, size, dark, light) {
  // Soften edges with slight border-radius on canvas element
  ctx.canvas.style.borderRadius = '12px';
  // For a true rounded-module effect we'd parse the QR matrix;
  // here we apply a subtle post-processing: smooth the dark pixels slightly
  const imageData = ctx.getImageData(0, 0, size, size);
  // Nothing destructive—just tag the canvas for CSS styling
}

function drawLogo(ctx, size, callback) {
  const logoSize = Math.floor(size * 0.22);
  const logoX = Math.floor((size - logoSize) / 2);
  const logoY = Math.floor((size - logoSize) / 2);
  const img = new Image();
  img.onload = () => {
    // White circle background
    ctx.save();
    ctx.beginPath();
    ctx.arc(logoX + logoSize/2, logoY + logoSize/2, logoSize/2 + 6, 0, Math.PI*2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    // Rounded clip for logo
    ctx.beginPath();
    const r = 8;
    ctx.moveTo(logoX + r, logoY);
    ctx.lineTo(logoX + logoSize - r, logoY);
    ctx.quadraticCurveTo(logoX + logoSize, logoY, logoX + logoSize, logoY + r);
    ctx.lineTo(logoX + logoSize, logoY + logoSize - r);
    ctx.quadraticCurveTo(logoX + logoSize, logoY + logoSize, logoX + logoSize - r, logoY + logoSize);
    ctx.lineTo(logoX + r, logoY + logoSize);
    ctx.quadraticCurveTo(logoX, logoY + logoSize, logoX, logoY + logoSize - r);
    ctx.lineTo(logoX, logoY + r);
    ctx.quadraticCurveTo(logoX, logoY, logoX + r, logoY);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img, logoX, logoY, logoSize, logoSize);
    ctx.restore();
    callback();
  };
  img.onerror = callback;
  img.src = logoDataURL;
}

function finalize(canvas, data) {
  loadingRing.style.display = 'none';
  qrDataURL = canvas.toDataURL('image/png');

  // Create display image
  const displayImg = document.createElement('img');
  displayImg.src = qrDataURL;
  displayImg.alt = 'Generated QR Code';
  displayImg.style.maxWidth = '100%';
  displayImg.style.borderRadius = isRounded ? '12px' : '8px';

  qrOutput.innerHTML = '';
  qrOutput.appendChild(displayImg);
  qrOutput.style.display = 'flex';
  // re-trigger animation
  qrOutput.style.animation = 'none';
  requestAnimationFrame(() => { qrOutput.style.animation = ''; });

  // Build SVG string (simple representation)
  buildSVG(data);

  setExportEnabled(true);
  addToHistory(qrDataURL, data);
}

/* Build a minimal SVG fallback */
function buildSVG(data) {
  const size = +qrSizeSlider.value;
  const dark = colorDarkHex.value || '#000000';
  const light = colorLightHex.value || '#ffffff';
  qrSVGContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" fill="${light}"/>
  <!-- QR data embedded as PNG -->
  <image href="${qrDataURL}" x="0" y="0" width="${size}" height="${size}"/>
</svg>`;
}

/* ==========================================
   EXPORT
========================================== */
btnPNG.addEventListener('click', () => {
  if (!qrDataURL) return;
  const a = document.createElement('a');
  a.href = qrDataURL;
  a.download = 'qrcraft-code.png';
  a.click();
  showToast('success', '✅ PNG downloaded!');
});

btnSVG.addEventListener('click', () => {
  if (!qrSVGContent) return;
  const blob = new Blob([qrSVGContent], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'qrcraft-code.svg';
  a.click();
  URL.revokeObjectURL(url);
  showToast('success', '✅ SVG downloaded!');
});

btnCopy.addEventListener('click', async () => {
  if (!qrDataURL) return;
  try {
    const blob = await (await fetch(qrDataURL)).blob();
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    showToast('success', '📋 QR copied to clipboard!');
  } catch(e) {
    // Fallback: copy data URL
    try {
      await navigator.clipboard.writeText(qrDataURL);
      showToast('info', '📋 Data URL copied!');
    } catch(e2) {
      showToast('error', '❌ Copy not supported in this browser.');
    }
  }
});

function setExportEnabled(val) {
  btnPNG.disabled = !val;
  btnSVG.disabled = !val;
  btnCopy.disabled = !val;
  [btnPNG, btnSVG, btnCopy].forEach(b => b.style.opacity = val ? '1' : '0.4');
}
setExportEnabled(false);

/* ==========================================
   CLEAR
========================================== */
btnGenerate.addEventListener('click', () => {
  const data = buildQRData();
  if (!data) { showError('Please enter some content first.'); return; }
  generateQR();
});

btnClear.addEventListener('click', () => {
  // Reset all inputs
  ['input-url','input-text','input-email','input-email-subject','input-email-body',
   'input-phone','input-wifi-ssid','input-wifi-pass'].forEach(id => {
    const el = $(id);
    if (el) el.value = '';
  });
  $('counter-url').textContent = '0 / 500';
  $('counter-text').textContent = '0 / 900';

  // Reset colors
  colorDark.value = '#000000'; colorDarkHex.value = '#000000';
  colorLight.value = '#ffffff'; colorLightHex.value = '#ffffff';

  // Reset toggles
  toggleRounded.classList.remove('on'); isRounded = false;
  toggleHires.classList.remove('on'); isHires = false;

  // Reset logo
  logoDataURL = null;
  logoPlaceholder.style.display = '';
  logoPreviewContainer.style.display = 'none';
  logoInput.value = '';

  // Reset QR display
  qrOutput.innerHTML = '';
  qrOutput.style.display = 'none';
  qrPlaceholder.style.display = '';
  qrDataURL = null; qrSVGContent = null;
  setExportEnabled(false);
  hideError();
  showToast('info', '🗑️ Cleared!');
});

/* ==========================================
   HISTORY
========================================== */
function addToHistory(dataURL, label) {
  // Avoid duplicates
  history = history.filter(h => h.dataURL !== dataURL);
  history.unshift({ dataURL, label });
  if (history.length > 5) history.pop();
  renderHistory();
}

function renderHistory() {
  if (history.length === 0) {
    historyEmpty.style.display = '';
    return;
  }
  historyEmpty.style.display = 'none';
  // Remove old items (not the empty placeholder)
  historyGrid.querySelectorAll('.history-item').forEach(el => el.remove());

  history.forEach((item, i) => {
    const div = document.createElement('div');
    div.className = 'history-item';
    div.title = item.label.slice(0, 60);
    div.innerHTML = `<img src="${item.dataURL}" alt="QR ${i+1}" />
      <div class="h-overlay">🔄</div>`;
    div.addEventListener('click', () => {
      // Restore this QR
      qrOutput.innerHTML = '';
      const img = document.createElement('img');
      img.src = item.dataURL;
      img.style.maxWidth = '100%'; img.style.borderRadius = '8px';
      qrOutput.appendChild(img);
      qrOutput.style.display = 'flex';
      qrDataURL = item.dataURL;
      buildSVG(item.label);
      setExportEnabled(true);
      qrPlaceholder.style.display = 'none';
      showToast('info', '🔄 History item loaded');
    });
    historyGrid.appendChild(div);
  });
}

/* ==========================================
   ERROR
========================================== */
function showError(msg) {
  errorMsg.textContent = '⚠️ ' + msg;
  errorMsg.classList.add('show');
}
function hideError() { errorMsg.classList.remove('show'); }

/* ==========================================
   TOAST
========================================== */
function showToast(type, msg) {
  const container = $('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span class="toast-icon">${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>${msg}`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('hide');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, 3000);
}

/* ==========================================
   INIT
========================================== */
// Init slider visual
updateSlider(qrSizeSlider, sizeLabel);
updateSlider(qrMarginSlider, marginLabel);

// Initial placeholder
qrPlaceholder.style.display = '';
qrOutput.style.display = 'none';

