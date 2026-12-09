# Chrono91 — Casio F-91W Digital Wristwatch Storefront

A minimalist dark-mode e-commerce storefront dedicated to the iconic **Casio F-91W** digital wristwatch (Module 593, introduced in 1989). Built with React 19, TypeScript, Vite, WebGL2, GSAP ScrollTrigger, and Lenis smooth scrolling.

---

## Visual Identity & Design System

| Token | Value | Purpose |
| :--- | :--- | :--- |
| Deep Matte Black | `#080909` | Primary viewport backdrop |
| Elevated Charcoal | `#111313` / `#131516` | Bento cards, product cards, spec containers |
| Electric Blue | `#0077C8` | Primary CTAs, dial accent, active indicators |
| Warm Gold | `#D4AF37` | Secondary trim, prices, verified ratings |
| Retro LCD Green | `#8F9E8B` | Micro-LED glow, stopwatch readout, spec accents |
| Typography | `DM Sans` + `DM Mono` | Display/UI prose paired with `tabular-nums` data |

---

## Application Architecture

```text
+-----------------------------------------------------------------------+
|                       Chrono91 SPA (src/App.tsx)                      |
+-----------------------------------------------------------------------+
|  Top Bar (64px Fixed)  -> Brand (09:1 Octagon) | Nav | Order + Bag    |
|  Authenticity Strip    -> Genuine Casio Module 593 Dispatch Notice    |
+-----------------------------------------------------------------------+
|  1. 3-Column Hero      -> Copy + CTA | Cutout Watch | Leader Callouts |
|     |-- WebGL2 Layer   -> src/webgl/heroCanvas.ts (Ambient Spotlight) |
|     |-- Cutout Engine  -> src/utils/watchCutout.ts (Alpha Flood-Fill) |
|  2. Press Bar          -> Horology & Tech Publication Wordmarks       |
|  3. Shop by Edition    -> 6-Tile Interactive Category Strip           |
|  4. Curated Editions   -> 4-Column Product Grid + Wishlist + Add Bag  |
|  5. Bento Features     -> 6 Cards (Live 1/100s Stopwatch + Micro-LED) |
|  6. Tech Specs         -> 2-Column Spec Table + 3D Blueprint Canvas   |
|     |-- Blueprint 2D   -> src/webgl/specsCanvas.ts (Module 593 Mesh)  |
|  7. Why Chrono91       -> Quote Banner + Engineer Reviews             |
|  8. Order Configurator -> Edition & Strap Selector + BDT Pricing      |
|  9. FAQ Accordion      -> Module 593 Authenticity, WR & Battery Q&A   |
| 10. Slide-Over Bag     -> Quantity Steppers, COD Notice & Confirm     |
+-----------------------------------------------------------------------+
```

### Core Modules

- **Transparent Watch Cutout Pipeline (`src/utils/watchCutout.ts`)**: Runs a fast client-side edge flood-fill on `hero-f91w.jpg` into an offscreen HTML5 Canvas, converting contiguous studio backdrop pixels to `alpha = 0` with anti-aliased edge feathering so every watch edition (`Classic`, `Metallic Silver`, `Champagne Gold`, `Retro Olive`, `Deep Cobalt`) floats cleanly with zero box borders.
- **WebGL2 Hero Shader (`src/webgl/heroCanvas.ts`)**: Renders a hardware-accelerated `#080909` ambient spotlight that tracks pointer movement smoothly without visual clutter.
- **3D Module 593 Blueprint (`src/webgl/specsCanvas.ts`)**: Projects an interactive rotating 3D octagonal F-91W chassis, inner bezel, LCD frame, and 3 side pusher nodes onto a high-DPI Canvas2D viewport (speeds up subtly on hover).

---

## Animation & Motion System

| Component | Technology | Behavior |
| :--- | :--- | :--- |
| Global Scroll | `Lenis` + `GSAP` | Smooth inertia wheel scrolling synced with `ScrollTrigger.update` |
| Hero Watch Stage | Pointer Physics (`gsap.ticker`) | Spring-damped 3D `rotateX` / `rotateY` tilt and opposing floor shadow drift |
| Explore Specs Stamp | CSS Keyframe (`slowSpin`) | Continuous 18s linear rotation around the circular directional badge |
| Bento Grid Reveals | `GSAP ScrollTrigger` | One-shot staggered entrance (`y: 22 -> 0`, `opacity: 0 -> 1`) at 84% viewport |
| Live Chronograph | React Interval (`30ms`) | Functional 1/100-second stopwatch (`Start` / `Stop` / `Reset`) inside Bento Card 04 |
| Micro-LED Toggle | CSS Filter + Glow | Illuminates the macro dial photo and LCD screen in `#8F9E8B` phosphor green |
| Order Bag Drawer | CSS `@starting-style` | Smooth slide-over drawer (`cubic-bezier(0.32, 0.72, 0, 1)`) with `Escape` key dismiss |
| Accessibility | `prefers-reduced-motion` | Disables Lenis, ScrollTrigger animations, 3D tilt, and continuous canvas loops |

---

## Project Folder Structure

```text
chrono91/
├── index.html
├── index.css
├── metadata.json
├── package.json
├── tsconfig.json
├── vite.config.ts
├── README.md
├── public/
│   ├── favicon.svg
│   └── assets/
│       ├── fonts/
│       │   ├── DMMono-Regular.ttf
│       │   ├── DMSans-Bold.ttf
│       │   ├── DMSans-Medium.ttf
│       │   └── DMSans-Regular.ttf
│       └── watches/
│           ├── f91w-dual-pair.png
│           └── f91w-heritage-steel.png
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── vite-env.d.ts
    ├── assets/
    │   └── watches/
    │       ├── desk-setup.jpg
    │       ├── hero-f91w.jpg
    │       ├── macro-dial-led.jpg
    │       └── slim-profile.jpg
    ├── styles/
    │   └── main.css
    ├── utils/
    │   └── watchCutout.ts
    └── webgl/
        ├── heroCanvas.ts
        └── specsCanvas.ts
```

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server on port 3000
npm run dev

# Run TypeScript type check
npm run lint

# Build production bundle
npm run build
```
