# QRcraft - Smart QR Code Generator

Modern, responsive, and fully client-side QR code generator built with **HTML, CSS, and JavaScript**.

Generate QR codes for URLs, text, email, phone numbers, and Wi-Fi credentials with live preview, customization options, logo upload, export tools, and recent history.

## Features

- Multiple content types:
  - URL
  - Plain text
  - Email (`mailto:` with optional subject/body)
  - Phone (`tel:`)
  - Wi-Fi (`WIFI:T:...;S:...;P:...;;`)
- Live QR generation with input debounce
- Customization controls:
  - QR size (128 to 512)
  - Quiet zone (margin)
  - Foreground/background color pickers with hex input
  - Rounded visual style toggle
  - High-resolution export toggle (2x canvas render)
- Optional center logo upload:
  - Click-to-upload or drag-and-drop
  - Logo preview and remove action
- Export options:
  - Download as PNG
  - Download as SVG
  - Copy QR image to clipboard
- Recent history panel (last 5 generated items in current session)
- Dark/light theme toggle
- Toast notifications and validation feedback
- Mobile-friendly responsive layout

## Tech Stack

- **HTML5**
- **CSS3** (custom properties, glassmorphism UI, animations, responsive breakpoints)
- **Vanilla JavaScript (ES6)**
- **[qrcodejs](https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js)** for QR generation
- **Google Fonts**: Syne + DM Sans

## Project Structure

```text
QR-Code-Generator/
|-- index.html    # App layout and UI structure
|-- style.css     # Theme, layout, effects, responsive styling
|-- script.js     # App logic: generation, customization, export, history
|-- README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>
```

### 2. Run locally

Because this is a static frontend project, you can run it by opening `index.html` directly in your browser.

For best development experience, use a local server (for example VS Code Live Server):

```bash
# Example using Python
python -m http.server 5500
```

Then open:

`http://localhost:5500`

## How to Use

1. Select a content type (URL, Text, Email, Phone, Wi-Fi).
2. Enter your content in the input field(s).
3. Adjust customization options:
   - size
   - quiet zone
   - colors
   - rounded style
   - high-resolution mode
4. Optionally upload a center logo.
5. Click **Generate QR** (live updates also run automatically while typing).
6. Export using **PNG**, **SVG**, or **Copy**.
7. Reuse previous outputs from **Recent History**.

## Export Notes

- **PNG**: direct canvas export (`toDataURL`).
- **SVG**: exported as an SVG wrapper containing the generated QR image.
- **Copy**: attempts clipboard image write first; falls back to copying the data URL when needed.

## Browser Compatibility

Works in modern Chromium, Firefox, and Safari-based browsers.

Clipboard image copy support can vary by browser permissions and API availability.

## Current Limitations

- History is in-memory only (not persisted after page refresh).
- Rounded mode is a visual post-processing effect, not full per-module matrix rounding.
- SVG export embeds the rendered image, so it is not a fully vectorized QR module map.
- Theme choice is not currently stored in local storage.

## Future Improvements

- Persist history and theme settings with `localStorage`
- True vector SVG generation from QR matrix data
- Full rounded-module renderer
- Additional QR presets (vCard, WhatsApp, SMS, location)
- PWA/offline support

## Author

Built by **Rayan Ali Kayani**.

## Contributing

Contributions, suggestions, and issue reports are welcome.

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Open a pull request

## License

No license file is currently included in this repository.

If you plan to make this open source for reuse, add a license (for example, MIT) in a `LICENSE` file.
