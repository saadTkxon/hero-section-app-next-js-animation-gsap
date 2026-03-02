# 🚀 Next.js Animated Hero

A high-performance [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app) — featuring a **cinematic GSAP-powered hero section** with custom cursor, animated orbs, scroll-triggered effects, and a bold editorial design system.

---

## ✨ AnimatedHero Component

A fully animated, production-grade hero section built with **GSAP 3.12** and **ScrollTrigger**. Designed for creative agencies and modern web products.

### 🎬 Animations & Effects

| Feature | Details |
|---|---|
| **Title Reveal** | Lines crash in from below using `expo.out` easing |
| **Counter Stats** | Animated number count-up on page load |
| **Scroll Parallax** | Title + orbs drift on scroll via `scrub` |
| **Scroll-Triggered Cards** | Feature cards stagger in as you scroll |
| **Floating Orbs** | 3 radial gradient orbs with CSS drift animations |
| **Scanning Line** | Horizontal red scanline sweeping the hero |
| **Custom Cursor** | Dot + lagging ring with `mix-blend-mode: exclusion` |
| **Marquee Ticker** | Infinite scrolling skill/tag strip (×2 directions) |
| **Marquee Strip** | Giant outlined text marquee at section bottom |

### 🎨 Design System

- **Fonts:** `Unbounded` (display, 900wt) + `DM Sans` (body, 300wt) via Google Fonts
- **Colors:**

  ```css
  --bg:      #03030a    /* Deep near-black */
  --accent:  #FF3E5E    /* Electric red */
  --gold:    #F0C040    /* Warm gold accent */
  --white:   #eeeae2    /* Warm off-white */
  --dim:     rgba(238,234,226,0.38)
  ```

- **Layout:** 12-column masonry feature grid, asymmetric hero with diagonal lines
- **Buttons:** Polygon clip-path angled corners with fill-sweep hover effect
- **Noise overlay:** SVG fractal noise texture for premium depth
- **Responsive:** Fully mobile-optimized with breakpoint at `900px`

### 📁 File Location

```
app/
└── components/
    └── AnimatedHero.tsx   ← Drop this file here
```

### 🔧 Usage

```tsx
// app/page.tsx
import AnimatedHero from "@/components/AnimatedHero";

export default function Home() {
  return <AnimatedHero />;
}
```

### 📦 Dependencies

No extra npm packages needed — GSAP loads dynamically from CDN at runtime:

```
https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js
https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js
```

Google Fonts also inject automatically via `useEffect`.

### ⚙️ Customization

| Variable | Location | Purpose |
|---|---|---|
| `TICKER_ITEMS` | top of file | Scrolling ticker text |
| `FEATURES_DATA` | top of file | Feature cards content |
| `STATS_DATA` | top of file | Counter stats (end value + suffix) |
| `--accent` | CSS vars | Primary brand color |
| `--bg` | CSS vars | Background color |

---

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

---

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) — learn about Next.js features and API
- [Learn Next.js](https://nextjs.org/learn) — an interactive Next.js tutorial
- [GSAP Docs](https://gsap.com/docs/v3/) — animation library used in this project
- [ScrollTrigger Docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) — scroll animation plugin

You can check out the [Next.js GitHub repository](https://github.com/vercel/next.js) — your feedback and contributions are welcome!

---

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.