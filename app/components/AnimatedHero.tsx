'use client';

import { useState, useEffect, useRef } from "react";

const loadGSAP = (): Promise<void> =>
  new Promise((resolve) => {
    if ((window as any).gsap) return resolve();
    const s1 = document.createElement("script");
    s1.src = "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js";
    s1.onload = () => {
      const s2 = document.createElement("script");
      s2.src = "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js";
      s2.onload = () => {
        (window as any).gsap.registerPlugin((window as any).ScrollTrigger);
        resolve();
      };
      document.head.appendChild(s2);
    };
    document.head.appendChild(s1);
  });

const injectFonts = () => {
  if (document.getElementById("ah2-fonts")) return;
  const link = document.createElement("link");
  link.id = "ah2-fonts";
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Unbounded:wght@700;900&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap";
  document.head.appendChild(link);
};

const injectStyles = () => {
  if (document.getElementById("ah2-styles")) return;
  const style = document.createElement("style");
  style.id = "ah2-styles";
  style.textContent = `
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --bg: #03030a;
      --bg2: #07070f;
      --white: #eeeae2;
      --dim: rgba(238,234,226,0.38);
      --accent: #FF3E5E;
      --accent2: #ff6b83;
      --gold: #F0C040;
      --border: rgba(255,255,255,0.07);
      --card-bg: rgba(255,255,255,0.03);
    }

    html { scroll-behavior: smooth; }

    .ah-root {
      font-family: 'DM Sans', sans-serif;
      background: var(--bg);
      color: var(--white);
      min-height: 100vh;
      overflow-x: hidden;
      cursor: none;
    }

    /* ── CUSTOM CURSOR ── */
    .ah-cursor {
      position: fixed; top: 0; left: 0;
      width: 10px; height: 10px;
      background: var(--accent);
      border-radius: 50%;
      pointer-events: none;
      z-index: 9999;
      transform: translate(-50%, -50%);
      transition: width 0.25s, height 0.25s, background 0.25s;
      mix-blend-mode: exclusion;
    }
    .ah-cursor-ring {
      position: fixed; top: 0; left: 0;
      width: 36px; height: 36px;
      border: 1px solid rgba(255,62,94,0.5);
      border-radius: 50%;
      pointer-events: none;
      z-index: 9998;
      transform: translate(-50%, -50%);
      transition: width 0.4s ease, height 0.4s ease, border-color 0.4s;
    }
    .ah-root:has(*:hover) .ah-cursor { width: 14px; height: 14px; }

    /* ── NOISE OVERLAY ── */
    .ah-noise {
      position: fixed; inset: 0; pointer-events: none; z-index: 1000;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
      background-repeat: repeat;
      background-size: 180px;
      opacity: 0.45;
    }

    /* ── NAV ── */
    .ah-nav {
      position: fixed; top: 0; left: 0; right: 0; z-index: 200;
      display: flex; justify-content: space-between; align-items: center;
      padding: 28px 64px;
      background: linear-gradient(to bottom, rgba(3,3,10,0.92) 0%, transparent 100%);
    }
    .ah-logo {
      font-family: 'Unbounded', sans-serif;
      font-size: 1.05rem; font-weight: 900;
      letter-spacing: 0.06em;
      display: flex; align-items: center; gap: 10px;
      opacity: 0; transform: translateX(-24px);
    }
    .ah-logo-dot { width: 8px; height: 8px; background: var(--accent); border-radius: 50%; display: inline-block; }
    .ah-nav-center { display: flex; gap: 40px; list-style: none; opacity: 0; }
    .ah-nav-center a {
      font-size: 0.73rem; letter-spacing: 0.16em; text-transform: uppercase;
      color: var(--dim); text-decoration: none;
      transition: color 0.3s; position: relative; padding-bottom: 3px;
    }
    .ah-nav-center a::after {
      content: ''; position: absolute; left: 0; bottom: 0;
      width: 0; height: 1px; background: var(--accent);
      transition: width 0.35s cubic-bezier(0.4,0,0.2,1);
    }
    .ah-nav-center a:hover { color: var(--white); }
    .ah-nav-center a:hover::after { width: 100%; }
    .ah-nav-right { display: flex; align-items: center; gap: 20px; opacity: 0; }
    .ah-nav-tag {
      font-size: 0.68rem; letter-spacing: 0.2em; text-transform: uppercase;
      color: var(--accent); display: flex; align-items: center; gap: 8px;
    }
    .ah-blink { animation: ah-blink 1.4s step-end infinite; }
    @keyframes ah-blink { 50% { opacity: 0; } }
    .ah-nav-cta {
      font-family: 'DM Sans', sans-serif;
      font-size: 0.7rem; letter-spacing: 0.18em; text-transform: uppercase;
      background: var(--accent); color: var(--bg);
      border: none; padding: 10px 24px; cursor: pointer;
      font-weight: 500; transition: transform 0.2s, background 0.3s;
      clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
    }
    .ah-nav-cta:hover { transform: translateY(-2px); background: var(--accent2); }

    /* ── HERO ── */
    .ah-hero {
      min-height: 100vh;
      padding: 140px 64px 100px;
      display: flex; flex-direction: column; justify-content: center;
      position: relative; overflow: hidden;
    }

    /* Animated gradient orbs */
    .ah-orb {
      position: absolute; border-radius: 50%; pointer-events: none;
      filter: blur(100px); opacity: 0;
    }
    .ah-orb-1 {
      width: 600px; height: 600px;
      background: radial-gradient(circle, rgba(255,62,94,0.18) 0%, transparent 65%);
      top: -100px; right: -50px;
      animation: ah-drift1 12s ease-in-out infinite alternate;
    }
    .ah-orb-2 {
      width: 400px; height: 400px;
      background: radial-gradient(circle, rgba(240,192,64,0.1) 0%, transparent 65%);
      bottom: 100px; left: -80px;
      animation: ah-drift2 15s ease-in-out infinite alternate;
    }
    .ah-orb-3 {
      width: 300px; height: 300px;
      background: radial-gradient(circle, rgba(62,130,255,0.12) 0%, transparent 65%);
      top: 50%; right: 30%;
      animation: ah-drift3 10s ease-in-out infinite alternate;
    }
    @keyframes ah-drift1 { from { transform: translate(0,0) scale(1); } to { transform: translate(40px, 60px) scale(1.1); } }
    @keyframes ah-drift2 { from { transform: translate(0,0) scale(1); } to { transform: translate(-30px, -40px) scale(0.95); } }
    @keyframes ah-drift3 { from { transform: translate(-50%, -50%) scale(1); } to { transform: translate(-50%, -50%) scale(1.2); } }

    /* Horizontal scanning line */
    .ah-scanline {
      position: absolute; left: 0; right: 0; height: 1px;
      background: linear-gradient(to right, transparent 0%, rgba(255,62,94,0.4) 30%, rgba(255,62,94,0.6) 50%, rgba(255,62,94,0.4) 70%, transparent 100%);
      animation: ah-scan 6s linear infinite; opacity: 0.6;
      pointer-events: none;
    }
    @keyframes ah-scan { from { top: 0; } to { top: 100%; } }

    /* Grid */
    .ah-grid {
      position: absolute; inset: 0; pointer-events: none;
      background-image:
        linear-gradient(rgba(255,62,94,0.04) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255,62,94,0.04) 1px, transparent 1px);
      background-size: 72px 72px;
      mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%);
    }

    /* Diagonal accent */
    .ah-diag {
      position: absolute; top: 0; right: 160px;
      width: 1px; height: 100%;
      background: linear-gradient(to bottom, transparent, rgba(255,62,94,0.15) 30%, rgba(255,62,94,0.15) 70%, transparent);
      opacity: 0;
    }
    .ah-diag2 {
      position: absolute; top: 0; right: 240px;
      width: 1px; height: 60%;
      background: linear-gradient(to bottom, transparent, rgba(240,192,64,0.08) 50%, transparent);
      opacity: 0;
    }

    /* eyebrow label */
    .ah-eyebrow {
      display: inline-flex; align-items: center; gap: 14px;
      font-size: 0.68rem; letter-spacing: 0.32em; text-transform: uppercase;
      color: var(--accent); margin-bottom: 40px;
      opacity: 0; transform: translateY(16px);
    }
    .ah-eyebrow-line { width: 40px; height: 1px; background: var(--accent); transform: scaleX(0); transform-origin: left; }
    .ah-eyebrow-badge {
      font-size: 0.6rem; letter-spacing: 0.2em; padding: 3px 10px;
      border: 1px solid rgba(255,62,94,0.4);
      border-radius: 2px; color: var(--accent);
      background: rgba(255,62,94,0.06);
    }

    /* title */
    .ah-title {
      font-family: 'Unbounded', sans-serif;
      font-size: clamp(3.5rem, 8.5vw, 10rem);
      font-weight: 900;
      line-height: 0.88;
      letter-spacing: -0.04em;
      position: relative; z-index: 2;
    }
    .ah-line { overflow: hidden; display: block; padding-bottom: 0.06em; }
    .ah-line-inner { display: block; transform: translateY(110%); will-change: transform; }
    .ah-outline {
      -webkit-text-stroke: 1.5px rgba(255,62,94,0.6);
      color: transparent;
      position: relative;
    }
    .ah-outline::after {
      content: attr(data-text);
      position: absolute; left: 0; top: 0;
      -webkit-text-stroke: 0;
      color: transparent;
      background: linear-gradient(135deg, rgba(255,62,94,0.5), rgba(240,192,64,0.3));
      -webkit-background-clip: text;
      filter: blur(18px);
      z-index: -1;
    }

    /* hero bottom row */
    .ah-hero-foot {
      display: grid; grid-template-columns: 1fr auto 1fr;
      align-items: end; gap: 40px;
      margin-top: 60px; padding-top: 48px;
      border-top: 1px solid var(--border);
      opacity: 0; transform: translateY(24px);
    }
    .ah-desc {
      font-size: 0.9rem; line-height: 1.9; color: var(--dim);
      font-weight: 300; max-width: 320px;
      font-style: italic;
    }
    .ah-cta-group { display: flex; flex-direction: column; align-items: center; gap: 12px; }
    .ah-scroll-indicator {
      display: flex; flex-direction: column; align-items: center; gap: 8px;
      font-size: 0.6rem; letter-spacing: 0.24em; text-transform: uppercase;
      color: var(--dim);
    }
    .ah-scroll-line {
      width: 1px; height: 48px;
      background: linear-gradient(to bottom, var(--accent), transparent);
      animation: ah-pulse-line 2s ease-in-out infinite;
    }
    @keyframes ah-pulse-line { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }

    .ah-btn-primary {
      font-family: 'Unbounded', sans-serif;
      font-size: 0.65rem; letter-spacing: 0.2em; text-transform: uppercase;
      background: transparent; color: var(--white);
      border: 1px solid rgba(255,62,94,0.5);
      padding: 16px 42px; cursor: pointer;
      position: relative; overflow: hidden;
      transition: color 0.4s, border-color 0.4s;
      clip-path: polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%);
    }
    .ah-btn-primary::before {
      content: ''; position: absolute; inset: 0;
      background: var(--accent);
      transform: scaleX(0); transform-origin: left;
      transition: transform 0.4s cubic-bezier(0.4,0,0.2,1);
      z-index: 0;
    }
    .ah-btn-primary:hover { color: var(--bg); border-color: var(--accent); }
    .ah-btn-primary:hover::before { transform: scaleX(1); }
    .ah-btn-primary span { position: relative; z-index: 1; }
    .ah-btn-secondary {
      font-size: 0.72rem; letter-spacing: 0.14em; text-transform: uppercase;
      background: none; border: none; color: var(--dim); cursor: pointer;
      display: flex; align-items: center; gap: 8px;
      transition: color 0.3s, gap 0.3s;
    }
    .ah-btn-secondary:hover { color: var(--white); gap: 14px; }

    .ah-stat-group { display: flex; gap: 32px; justify-content: flex-end; align-items: flex-end; }
    .ah-stat { text-align: right; }
    .ah-stat-num {
      font-family: 'Unbounded', sans-serif;
      font-size: 2rem; font-weight: 900;
      line-height: 1;
      background: linear-gradient(135deg, var(--white) 0%, rgba(238,234,226,0.5) 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .ah-stat-label { font-size: 0.62rem; letter-spacing: 0.22em; text-transform: uppercase; color: var(--dim); margin-top: 5px; }

    /* ── TICKER ── */
    .ah-ticker {
      position: relative; overflow: hidden;
      padding: 14px 0;
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
      background: rgba(255,62,94,0.025);
    }
    .ah-ticker::before, .ah-ticker::after {
      content: ''; position: absolute; top: 0; bottom: 0; width: 80px; z-index: 2;
    }
    .ah-ticker::before { left: 0; background: linear-gradient(to right, var(--bg), transparent); }
    .ah-ticker::after { right: 0; background: linear-gradient(to left, var(--bg), transparent); }
    .ah-ticker-track { display: flex; white-space: nowrap; animation: ah-ticker 22s linear infinite; }
    .ah-ticker-item { font-size: 0.62rem; letter-spacing: 0.3em; text-transform: uppercase; color: var(--dim); padding: 0 44px; flex-shrink: 0; }
    .ah-ticker-item b { color: var(--accent); font-weight: 400; }
    @keyframes ah-ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }

    /* ── FEATURES ── */
    .ah-features { padding: 120px 64px; position: relative; }
    .ah-feat-header { margin-bottom: 80px; opacity: 0; transform: translateY(30px); }
    .ah-feat-kicker {
      display: inline-flex; align-items: center; gap: 12px;
      font-size: 0.65rem; letter-spacing: 0.3em; text-transform: uppercase;
      color: var(--accent); margin-bottom: 24px;
    }
    .ah-feat-kicker-num {
      font-family: 'Unbounded', sans-serif;
      font-size: 0.6rem; color: var(--dim);
      border: 1px solid var(--border); padding: 2px 8px; border-radius: 2px;
    }
    .ah-feat-headline {
      font-family: 'Unbounded', sans-serif;
      font-size: clamp(2rem, 4vw, 3.8rem);
      font-weight: 900; letter-spacing: -0.03em;
      line-height: 1.05;
      display: flex; flex-wrap: wrap; gap: 0 20px;
      align-items: baseline;
    }
    .ah-feat-headline em {
      font-style: normal;
      -webkit-text-stroke: 1px rgba(255,62,94,0.5);
      color: transparent;
    }

    /* Masonry-style grid */
    .ah-feat-grid {
      display: grid;
      grid-template-columns: repeat(12, 1fr);
      grid-template-rows: auto auto;
      gap: 2px;
    }
    .ah-card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      padding: 44px 40px;
      opacity: 0; transform: translateY(40px);
      position: relative; overflow: hidden;
      transition: background 0.4s, border-color 0.4s;
      cursor: default;
    }
    .ah-card::after {
      content: ''; position: absolute; inset: 0;
      background: linear-gradient(135deg, rgba(255,62,94,0.05) 0%, transparent 60%);
      opacity: 0; transition: opacity 0.4s;
    }
    .ah-card:hover { background: rgba(255,62,94,0.04); border-color: rgba(255,62,94,0.2); }
    .ah-card:hover::after { opacity: 1; }
    .ah-card-1 { grid-column: 1 / 8; }
    .ah-card-2 { grid-column: 8 / 13; }
    .ah-card-3 { grid-column: 1 / 5; }
    .ah-card-4 { grid-column: 5 / 9; }
    .ah-card-5 { grid-column: 9 / 13; background: rgba(255,62,94,0.05); border-color: rgba(255,62,94,0.15); }

    .ah-card-num {
      font-family: 'Unbounded', sans-serif;
      font-size: 0.6rem; color: var(--dim); letter-spacing: 0.2em;
      margin-bottom: 20px;
    }
    .ah-card-icon {
      width: 56px; height: 56px;
      border: 1px solid var(--border); border-radius: 4px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.6rem; margin-bottom: 28px;
      background: rgba(255,255,255,0.02);
    }
    .ah-card-title {
      font-family: 'Unbounded', sans-serif;
      font-size: 1.15rem; font-weight: 700;
      letter-spacing: -0.02em; margin-bottom: 16px;
    }
    .ah-card-text { font-size: 0.87rem; line-height: 1.8; color: var(--dim); font-weight: 300; }
    .ah-card-tag {
      display: inline-block; margin-top: 20px;
      font-size: 0.6rem; letter-spacing: 0.2em; text-transform: uppercase;
      color: var(--accent); border: 1px solid rgba(255,62,94,0.2);
      padding: 4px 12px; border-radius: 2px;
    }

    /* ── MARQUEE strip at bottom of features ── */
    .ah-marquee-strip {
      margin-top: 100px; padding: 20px 0;
      border-top: 1px solid var(--border);
      overflow: hidden; display: flex; gap: 0;
    }
    .ah-marquee-text {
      font-family: 'Unbounded', sans-serif;
      font-size: clamp(2.4rem, 5vw, 5rem);
      font-weight: 900; letter-spacing: -0.03em;
      white-space: nowrap;
      animation: ah-marquee 16s linear infinite;
      -webkit-text-stroke: 1px rgba(255,255,255,0.08);
      color: transparent;
      flex-shrink: 0;
    }
    .ah-marquee-text span { color: var(--accent); -webkit-text-stroke: 0; }
    @keyframes ah-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }

    /* ── FOOTER ── */
    .ah-footer {
      padding: 48px 64px;
      border-top: 1px solid var(--border);
      display: flex; justify-content: space-between; align-items: center;
    }
    .ah-footer-copy { font-size: 0.7rem; letter-spacing: 0.12em; color: var(--dim); }
    .ah-footer-links { display: flex; gap: 28px; }
    .ah-footer-links a { font-size: 0.68rem; letter-spacing: 0.18em; text-transform: uppercase; color: var(--dim); text-decoration: none; transition: color 0.3s; }
    .ah-footer-links a:hover { color: var(--accent); }

    /* ── RESPONSIVE ── */
    @media (max-width: 900px) {
      .ah-nav { padding: 20px 28px; }
      .ah-nav-center { display: none; }
      .ah-hero { padding: 110px 28px 80px; }
      .ah-hero-foot { grid-template-columns: 1fr; gap: 36px; }
      .ah-stat-group { justify-content: flex-start; }
      .ah-features { padding: 80px 28px; }
      .ah-feat-grid { grid-template-columns: 1fr; }
      .ah-card-1, .ah-card-2, .ah-card-3, .ah-card-4, .ah-card-5 { grid-column: 1 / -1; }
      .ah-footer { flex-direction: column; gap: 20px; text-align: center; padding: 40px 28px; }
      .ah-diag, .ah-diag2 { display: none; }
    }
  `;
  document.head.appendChild(style);
};

const TICKER_ITEMS = ["Full Stack","UI Design","Motion","Performance","TypeScript","Next.js","React","Animations","Tailwind","Three.js","Node","GraphQL"];
const FEATURES_DATA = [
  { num: "01", icon: "⚡", title: "Lightning Fast Dev", text: "Accelerate your workflow with battle-tested patterns, zero-config setups, and production-grade boilerplates that get you to market 3x faster.", tag: "Performance", large: true },
  { num: "02", icon: "🎨", title: "Design Systems", text: "Cohesive visual languages built from atoms to organisms. Every token, every component — scalable and maintainable.", tag: "Design" },
  { num: "03", icon: "🔒", title: "Type-Safe", text: "End-to-end TypeScript with strict configs and runtime validations.", tag: "Safety" },
  { num: "04", icon: "📐", title: "Responsive First", text: "Mobile-native layouts with fluid typography and adaptive components.", tag: "Layout" },
  { num: "05", icon: "🚀", title: "Deploy Anywhere", text: "One command deploys to edge, serverless, or container environments.", tag: "Infra" },
];
const STATS_DATA = [
  { id: "ah-s1", label: "Projects", end: 50, suffix: "+" },
  { id: "ah-s2", label: "Clients", end: 120, suffix: "+" },
  { id: "ah-s3", label: "Satisfaction", end: 99, suffix: "%" },
];

export default function AnimatedHero() {
  const [gsapReady, setGsapReady] = useState(false);
  const animRan = useRef(false);
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const ringPos = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    injectFonts();
    injectStyles();
    loadGSAP().then(() => setGsapReady(true));

    // Custom cursor
    const onMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      if (cursorRef.current) {
        cursorRef.current.style.left = e.clientX + "px";
        cursorRef.current.style.top = e.clientY + "px";
      }
    };
    const tick = () => {
      ringPos.current.x += (mouseRef.current.x - ringPos.current.x) * 0.12;
      ringPos.current.y += (mouseRef.current.y - ringPos.current.y) * 0.12;
      if (ringRef.current) {
        ringRef.current.style.left = ringPos.current.x + "px";
        ringRef.current.style.top = ringPos.current.y + "px";
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    window.addEventListener("mousemove", onMove);
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!gsapReady || animRan.current) return;
    animRan.current = true;
    const gsap = (window as any).gsap;

    // Orbs fade in
    gsap.to(".ah-orb", { opacity: 1, duration: 2.5, stagger: 0.3, ease: "power2.out" });
    // Diagonals
    gsap.to(".ah-diag, .ah-diag2", { opacity: 1, duration: 2, delay: 0.5 });

    // Eyebrow line
    gsap.to(".ah-eyebrow-line", { scaleX: 1, duration: 0.8, delay: 0.3, ease: "power3.out" });

    // Master intro timeline
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.to(".ah-logo",        { opacity: 1, x: 0, duration: 0.7, delay: 0.2 })
      .to(".ah-nav-center",  { opacity: 1, y: 0, duration: 0.6 }, "-=0.4")
      .to(".ah-nav-right",   { opacity: 1, y: 0, duration: 0.6 }, "-=0.4")
      .to(".ah-eyebrow",     { opacity: 1, y: 0, duration: 0.7 }, "-=0.3")
      .to(".ah-line-inner",  { y: 0, duration: 1.2, stagger: 0.12, ease: "expo.out" }, "-=0.4")
      .to(".ah-hero-foot",   { opacity: 1, y: 0, duration: 0.9 }, "-=0.6");

    // Counter animation
    STATS_DATA.forEach(({ id, end, suffix }) => {
      const node = document.getElementById(id);
      if (!node) return;
      const obj = { v: 0 };
      gsap.to(obj, {
        v: end, duration: 2.2, delay: 1.6, ease: "power2.out",
        onUpdate() { node.textContent = Math.round(obj.v) + suffix; }
      });
      node.textContent = "0" + suffix;
    });

    // Features on scroll
    gsap.to(".ah-feat-header", {
      scrollTrigger: { trigger: ".ah-features", start: "top 82%" },
      opacity: 1, y: 0, duration: 0.9, ease: "power3.out"
    });

    document.querySelectorAll(".ah-card").forEach((card, i) => {
      gsap.to(card, {
        scrollTrigger: { trigger: card, start: "top 88%" },
        opacity: 1, y: 0, duration: 0.9,
        delay: i * 0.08, ease: "expo.out"
      });
    });

    // Parallax on title
    gsap.to(".ah-title", {
      scrollTrigger: { trigger: ".ah-hero", scrub: 2 },
      y: -90, ease: "none"
    });
    gsap.to(".ah-orb-1", {
      scrollTrigger: { trigger: ".ah-hero", scrub: 3 },
      y: 120, ease: "none"
    });

  }, [gsapReady]);

  const tickerDupe = [...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div className="ah-root">
      {/* Cursor */}
      <div className="ah-cursor" ref={cursorRef} />
      <div className="ah-cursor-ring" ref={ringRef} />
      <div className="ah-noise" />

      {/* NAV */}
      <nav className="ah-nav">
        <div className="ah-logo">
          <span className="ah-logo-dot" />
          BRAND<span style={{ color: "var(--accent)" }}>.</span>
        </div>
        <ul className="ah-nav-center">
          {["Work","Studio","Services","Journal"].map(l => (
            <li key={l}><a href="#">{l}</a></li>
          ))}
        </ul>
        <div className="ah-nav-right">
          <span className="ah-nav-tag">
            <span className="ah-blink" style={{ color: "var(--accent)" }}>●</span>
            Available for work
          </span>
          <button className="ah-nav-cta">Hire Us</button>
        </div>
      </nav>

      {/* HERO */}
      <section className="ah-hero">
        <div className="ah-grid" />
        <div className="ah-scanline" />
        <div className="ah-diag" />
        <div className="ah-diag2" />
        <div className="ah-orb ah-orb-1" />
        <div className="ah-orb ah-orb-2" />
        <div className="ah-orb ah-orb-3" />

        <div className="ah-eyebrow">
          <span className="ah-eyebrow-line" />
          Creative Studio — 2024
          <span className="ah-eyebrow-badge">New Projects Open</span>
        </div>

        <h1 className="ah-title">
          <span className="ah-line"><span className="ah-line-inner">We Build</span></span>
          <span className="ah-line">
            <span className="ah-line-inner ah-outline" data-text="Digital">Digital</span>
          </span>
          <span className="ah-line"><span className="ah-line-inner">Experiences.</span></span>
        </h1>

        <div className="ah-hero-foot">
          <p className="ah-desc">
            Crafting high-performance web experiences that merge bold design with surgical engineering — built to convert, built to last.
          </p>

          <div className="ah-cta-group">
            <button className="ah-btn-primary"><span>Start a Project</span></button>
            <button className="ah-btn-secondary">
              View our work
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
            <div className="ah-scroll-indicator">
              <div className="ah-scroll-line" />
              Scroll
            </div>
          </div>

          <div className="ah-stat-group">
            {STATS_DATA.map(({ id, label, suffix }) => (
              <div className="ah-stat" key={id}>
                <div className="ah-stat-num" id={id}>0{suffix}</div>
                <div className="ah-stat-label">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="ah-ticker">
        <div className="ah-ticker-track">
          {tickerDupe.map((t, i) => (
            <span className="ah-ticker-item" key={i}>
              {t} <b>✦</b>
            </span>
          ))}
        </div>
      </div>

      {/* FEATURES */}
      <section className="ah-features">
        <div className="ah-feat-header">
          <div className="ah-feat-kicker">
            <span className="ah-feat-kicker-num">02</span>
            Our Capabilities
          </div>
          <div className="ah-feat-headline">
            What We <em>Do</em> Best
          </div>
        </div>

        <div className="ah-feat-grid">
          {FEATURES_DATA.map((f, i) => (
            <div className={`ah-card ah-card-${i + 1}`} key={i}>
              <div className="ah-card-num">{f.num}</div>
              <div className="ah-card-icon">{f.icon}</div>
              <div className="ah-card-title">{f.title}</div>
              <p className="ah-card-text">{f.text}</p>
              <span className="ah-card-tag">{f.tag}</span>
            </div>
          ))}
        </div>

        {/* Big marquee strip */}
        <div className="ah-marquee-strip">
          {[0,1].map(k => (
            <div className="ah-marquee-text" key={k}>
              {["Design","Develop","Deliver","Launch","Create","Build","Ship"].map((w, j) => (
                <span key={j}>{j % 3 === 1 ? <span> {w} </span> : ` ${w} — `}</span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="ah-footer">
        <span className="ah-footer-copy">© 2024 Brand Studio. All rights reserved.</span>
        <div className="ah-footer-links">
          {["Twitter","LinkedIn","Dribbble","GitHub"].map(l => (
            <a key={l} href="#">{l}</a>
          ))}
        </div>
      </footer>
    </div>
  );
}