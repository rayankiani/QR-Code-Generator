# QRcraft

<p align="center">
  <strong>Modern, responsive, fully client-side QR Code Generator</strong><br />
  Create beautiful QR codes for URL, Text, Email, Phone, and Wi-Fi in seconds.
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#usage">Usage</a> •
  <a href="#project-structure">Structure</a> •
  <a href="#roadmap">Roadmap</a>
</p>

---

## Preview

> Add your screenshots here for an even better GitHub presentation.

```text
assets/
  preview-desktop.png
  preview-mobile.png
```

Then embed like this:

```md
![QRcraft Desktop](assets/preview-desktop.png)
![QRcraft Mobile](assets/preview-mobile.png)
```

---

## Features

### Smart input modes
- URL
- Plain Text
- Email (`mailto:` with subject/body support)
- Phone (`tel:`)
- Wi-Fi (`WIFI:T:...;S:...;P:...;;`)

### Customization
- QR size control (`128` to `512`)
- Quiet zone/margin control
- Foreground and background color pickers with HEX input
- Rounded visual style toggle
- High-resolution render mode (2x output)
- Optional center logo upload (click or drag/drop)

### Export & productivity
- Download as PNG
- Download as SVG
- Copy QR image to clipboard (with fallback)
- Recent history panel (last 5 generated codes)
- Toast notifications and validation feedback
- Dark/Light theme support
- Fully responsive layout for desktop and mobile

### Current default style
- QR modules color: `#ffffff` (white)
- Background color: `#000000` (black)

---

## Tech Stack

- HTML5
- CSS3 (custom properties, animations, responsive breakpoints)
- Vanilla JavaScript (ES6)
- [qrcodejs](https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js)
- Google Fonts: Syne + DM Sans

---

## Quick Start

### 1. Clone repository

```bash
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>
```

### 2. Run project

This is a static frontend project, so you can open `index.html` directly in browser.

Recommended: run with a local server.

```bash
# Example
python -m http.server 5500
```

Open:

`http://localhost:5500`

---

## Usage

1. Select QR type (URL/Text/Email/Phone/Wi-Fi).
2. Enter required data.
3. Customize size, margin, colors, rounded style, and quality.
4. Optionally upload a center logo.
5. Generate QR (live updates also work while typing).
6. Export via PNG, SVG, or Copy.
7. Reuse from Recent History if needed.

---

## Project Structure

```text
QR-Code-Generator/
|-- index.html    # UI structure
|-- style.css     # Visual styling and responsiveness
|-- script.js     # Generation logic, customization, export, history
|-- README.md
```

---

## Browser Support

- Chrome / Edge (Chromium): Full support
- Firefox: Supported
- Safari: Supported

Note: Clipboard image writing depends on browser permission and API support.

---

## Limitations

- History is session-only (not persisted after refresh)
- Rounded mode is visual post-processing, not matrix-level rounded modules
- SVG export wraps rendered image (not pure vector module map)
- Theme preference is not yet stored in `localStorage`

---

## Roadmap

- Persist theme and history in `localStorage`
- True vector SVG generation from matrix data
- Advanced QR presets (vCard, WhatsApp, SMS, Geo location)
- PWA + offline support
- Batch QR generation

---

## Contributing

Contributions are welcome.

1. Fork repository
2. Create feature branch
3. Commit changes
4. Open Pull Request

---

## Author

Built by **Rayan Ali Kayani**

---

## License

No license file is included yet.

Recommended: add an MIT license in `LICENSE` for open-source reuse.
