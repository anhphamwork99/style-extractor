# 🎨 Style Extractor

> Inspect website design properties effortlessly — a designer-friendly Chrome Extension.

**Style Extractor** helps designers and developers extract CSS properties, colors, typography, and assets from any website through a simple point-and-click interface. No more digging through Chrome DevTools.

---

## ✨ Features

### 🔍 Element Inspector
- **Hover to highlight** — See element dimensions, tag, and class instantly
- **Click to inspect** — View full CSS properties organized by category
- **Box model visualization** — Padding, margin, and border at a glance
- **Click-to-copy** — Copy any CSS value with one click
- **CSS Variables** — Detect and display custom properties
- **ESC to exit** — Quick escape from inspect mode

### 🎨 Color Palette
- **Page-wide extraction** — Find every color used on any page
- **Semantic grouping** — Colors organized by usage (text, background, border)
- **Frequency sorting** — Most-used colors appear first
- **Multi-format copy** — Copy as HEX, RGB, or HSL

### 🔤 Typography Discovery
- **Font inventory** — Extract all fonts used on the page
- **Smart grouping** — Grouped by font-family, size, and weight
- **Usage count** — See how often each style is used
- **Locate on page** — Click to highlight elements using a specific font

### 🖼️ Asset Extraction
- **Images** — Extract all `<img>` elements
- **SVGs** — Inline SVGs detected and extractable
- **Background images** — CSS background images included
- **Download** — One-click download for any asset

### ⚙️ UI & Settings
- **Side Panel mode** — Pin as a persistent side panel (default)
- **Popup mode** — Also works as a traditional browser popup
- **Dark/Light theme** — Toggle with persistent preference
- **Color format preference** — Choose default format (HEX/RGB/HSL)

---

## 📦 Installation

### From Source (Developer)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/anhphamwork99/style-extractor.git
   cd style-extractor
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Build the extension:**
   ```bash
   npm run build
   ```

4. **Load in Chrome:**
   - Open `chrome://extensions/`
   - Enable **Developer mode** (top-right toggle)
   - Click **Load unpacked**
   - Select the `dist/` folder

### Development Mode

For hot-reload during development:

```bash
npm run dev
```

Then load the `dist/` folder in Chrome as above. Changes will auto-reload.

---

## 🚀 Usage

### Getting Started

1. **Click the Style Extractor icon** in Chrome toolbar — opens as a side panel by default
2. Click **"Start Inspecting"** to activate the inspector
3. **Hover** over any element to see its basic info
4. **Click** an element to view its full CSS properties

### Tabs

| Tab | What It Shows |
|-----|---------------|
| **Properties** | Full CSS properties of the selected element |
| **Colors** | All colors found on the page, grouped by usage |
| **Typography** | All fonts and text styles on the page |
| **Assets** | Images, SVGs, and background images |

### Tips

- **Copy a value**: Click any property value or color swatch to copy
- **Switch theme**: Click the 🌙/☀️ toggle in the header
- **Change color format**: Open Settings (⚙️) to switch between HEX, RGB, and HSL
- **Exit inspect mode**: Press `ESC` or click "Stop Inspecting"
- **Locate a font**: In Typography tab, click "Locate" to highlight elements using that font

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Extension | Chrome Manifest V3 |
| Frontend | React 18 + TypeScript |
| Build | Vite + CRXJS |
| Styling | CSS Custom Properties (dark/light themes) |
| Storage | Chrome Storage API |

---

## 📁 Project Structure

```
src/
├── background/          # Service worker (side panel setup)
├── content/             # Content script (injected into pages)
│   ├── highlighter.ts   # Element hover highlighting
│   ├── color-extractor.ts
│   ├── typography-extractor.ts
│   ├── asset-extractor.ts
│   └── styles/          # Overlay CSS
├── popup/               # React UI
│   ├── components/      # React components
│   │   ├── PropertiesPanel.tsx
│   │   ├── ColorGroupPanel.tsx
│   │   ├── TypographyPanel.tsx
│   │   ├── AssetsPanel.tsx
│   │   ├── SettingsPanel.tsx
│   │   └── ...
│   ├── hooks/           # Custom hooks
│   └── popup.css        # All styles (CSS custom properties)
└── shared/              # Shared types, messaging, storage
    ├── types.ts
    ├── messaging.ts
    └── storage.ts
```

---

## 📄 License

MIT

---

## 🙏 Credits

Inspired by [CSS Peeper](https://csspeeper.com) — the popular CSS inspector extension with 500K+ users. Style Extractor is built from scratch as a learning project and open-source alternative.
