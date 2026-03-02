'use client';

import { useState, useEffect, useRef } from "react";

/* ─────────────────────────────────────────
   CDN LOADERS
───────────────────────────────────────── */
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

const loadThree = (): Promise<void> =>
  new Promise((resolve) => {
    if ((window as any).THREE) return resolve();
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    s.onload = () => resolve();
    document.head.appendChild(s);
  });

const injectFonts = () => {
  if (document.getElementById("lx-fonts")) return;
  const l = document.createElement("link");
  l.id = "lx-fonts";
  l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,600;0,700;1,300;1,600&family=Syncopate:wght@400;700&family=Jost:wght@200;300;400&display=swap";
  document.head.appendChild(l);
};

/* ─────────────────────────────────────────
   STYLES
───────────────────────────────────────── */
const injectStyles = () => {
  if (document.getElementById("lx-styles")) return;
  const s = document.createElement("style");
  s.id = "lx-styles";
  s.textContent = `
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --bg:      #050509;
      --bg2:     #080810;
      --surface: rgba(255,255,255,0.032);
      --border:  rgba(255,255,255,0.07);
      --blue:    #2EB5FF;
      --blue2:   #1a8fd1;
      --blue-dim: rgba(46,181,255,0.12);
      --gold:    #C9A84C;
      --white:   #F2EFE8;
      --dim:     rgba(242,239,232,0.38);
      --dim2:    rgba(242,239,232,0.18);
    }

    html { scroll-behavior: smooth; }
    body { overflow-x: hidden; }

    .lx-root {
      font-family: 'Jost', sans-serif;
      background: var(--bg);
      color: var(--white);
      min-height: 100vh;
      overflow-x: hidden;
      cursor: none;
    }

    /* ── PRELOADER ── */
    .lx-preloader {
      position: fixed; inset: 0; z-index: 9000;
      background: var(--bg);
      display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 28px;
    }
    .lx-pre-logo {
      font-family: 'Syncopate', sans-serif;
      font-size: 1.1rem; font-weight: 700;
      letter-spacing: 0.35em; text-transform: uppercase;
      color: var(--white); opacity: 0;
    }
    .lx-pre-bar-wrap {
      width: 220px; height: 1px;
      background: rgba(255,255,255,0.08);
      overflow: hidden;
    }
    .lx-pre-bar {
      height: 100%; width: 0%;
      background: linear-gradient(to right, var(--blue), var(--gold));
      transition: width 0.05s linear;
    }
    .lx-pre-count {
      font-family: 'Syncopate', sans-serif;
      font-size: 0.6rem; letter-spacing: 0.4em;
      color: var(--dim); font-weight: 400;
    }

    /* ── CURSOR ── */
    .lx-cursor {
      position: fixed; z-index: 8000; pointer-events: none;
      top: 0; left: 0;
      transform: translate(-50%,-50%);
    }
    .lx-cursor-dot {
      width: 6px; height: 6px; background: var(--blue);
      border-radius: 50%;
      transition: transform 0.15s, background 0.3s;
    }
    .lx-cursor-ring {
      position: fixed; z-index: 7999; pointer-events: none;
      top: 0; left: 0;
      width: 40px; height: 40px;
      border: 1px solid rgba(46,181,255,0.35);
      border-radius: 50%;
      transform: translate(-50%,-50%);
    }
    .lx-cursor-text {
      position: fixed; z-index: 8001; pointer-events: none;
      top: 0; left: 0;
      font-family: 'Syncopate', sans-serif;
      font-size: 0.45rem; letter-spacing: 0.18em; text-transform: uppercase;
      color: var(--blue); white-space: nowrap;
      transform: translate(-50%, 20px);
      opacity: 0; transition: opacity 0.3s;
    }

    /* ── NOISE ── */
    .lx-noise {
      position: fixed; inset: 0; pointer-events: none; z-index: 7000;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E");
      background-size: 200px; opacity: 0.5;
    }

    /* ── NAV ── */
    .lx-nav {
      position: fixed; top: 0; left: 0; right: 0; z-index: 500;
      display: flex; justify-content: space-between; align-items: center;
      padding: 32px 72px;
      background: linear-gradient(to bottom, rgba(5,5,9,0.88) 0%, transparent 100%);
    }
    .lx-logo {
      font-family: 'Syncopate', sans-serif;
      font-size: 0.95rem; font-weight: 700;
      letter-spacing: 0.28em; text-transform: uppercase;
      display: flex; align-items: center; gap: 12px;
      opacity: 0;
    }
    .lx-logo-gem {
      width: 7px; height: 7px;
      background: var(--blue);
      transform: rotate(45deg);
      box-shadow: 0 0 12px rgba(46,181,255,0.8);
      animation: lx-gem-pulse 3s ease-in-out infinite;
    }
    @keyframes lx-gem-pulse {
      0%,100% { box-shadow: 0 0 12px rgba(46,181,255,0.8); }
      50% { box-shadow: 0 0 28px rgba(46,181,255,1), 0 0 60px rgba(46,181,255,0.3); }
    }
    .lx-nav-links { display: flex; gap: 44px; list-style: none; opacity: 0; }
    .lx-nav-links a {
      font-family: 'Jost', sans-serif;
      font-size: 0.7rem; letter-spacing: 0.22em; text-transform: uppercase;
      color: var(--dim); text-decoration: none;
      transition: color 0.3s; position: relative;
    }
    .lx-nav-links a::after {
      content: ''; position: absolute; left: 0; bottom: -4px;
      width: 0; height: 1px; background: var(--blue);
      transition: width 0.4s cubic-bezier(.4,0,.2,1);
    }
    .lx-nav-links a:hover { color: var(--white); }
    .lx-nav-links a:hover::after { width: 100%; }
    .lx-nav-right { display: flex; align-items: center; gap: 24px; opacity: 0; }
    .lx-nav-status {
      font-size: 0.62rem; letter-spacing: 0.24em; text-transform: uppercase;
      color: var(--blue); display: flex; align-items: center; gap: 8px;
    }
    .lx-status-dot {
      width: 6px; height: 6px; background: var(--blue);
      border-radius: 50%;
      box-shadow: 0 0 8px var(--blue);
      animation: lx-blink 2s ease-in-out infinite;
    }
    @keyframes lx-blink { 0%,100%{opacity:1} 50%{opacity:0.3} }

    /* ── MAGNETIC BUTTON ── */
    .lx-mag-btn {
      position: relative;
      font-family: 'Syncopate', sans-serif;
      font-size: 0.58rem; letter-spacing: 0.28em; text-transform: uppercase;
      color: var(--bg); background: var(--blue);
      border: none; padding: 13px 28px; cursor: none;
      font-weight: 700; overflow: hidden;
      transition: background 0.3s;
      clip-path: polygon(10px 0%,100% 0%,calc(100% - 10px) 100%,0% 100%);
    }
    .lx-mag-btn::before {
      content: ''; position: absolute; inset: 0;
      background: var(--gold);
      transform: scaleX(0); transform-origin: left;
      transition: transform 0.45s cubic-bezier(.4,0,.2,1);
      z-index: 0;
    }
    .lx-mag-btn:hover::before { transform: scaleX(1); }
    .lx-mag-btn span { position: relative; z-index: 1; }

    /* ── WEBGL CANVAS ── */
    #lx-canvas {
      position: absolute; inset: 0;
      width: 100%; height: 100%;
      pointer-events: none; z-index: 0;
      opacity: 0; transition: opacity 1.5s ease;
    }

    /* ── VIDEO BG ── */
    .lx-video-bg {
      position: absolute; inset: 0; overflow: hidden; z-index: 0;
    }
    .lx-video-bg video {
      position: absolute; top: 50%; left: 50%;
      width: 100%; height: 100%;
      object-fit: cover;
      transform: translate(-50%,-50%);
      opacity: 0.06;
      filter: saturate(0) blur(2px);
    }
    .lx-video-overlay {
      position: absolute; inset: 0;
      background: linear-gradient(135deg, rgba(5,5,9,0.92) 0%, rgba(5,5,9,0.7) 50%, rgba(5,5,9,0.95) 100%);
      z-index: 1;
    }

    /* ── HERO ── */
    .lx-hero {
      min-height: 100vh; position: relative;
      padding: 160px 72px 100px;
      display: flex; flex-direction: column; justify-content: center;
      overflow: hidden;
    }
    .lx-hero-content { position: relative; z-index: 2; }

    /* Orbs */
    .lx-orb {
      position: absolute; border-radius: 50%;
      pointer-events: none; filter: blur(110px); opacity: 0;
    }
    .lx-orb-1 {
      width: 700px; height: 700px;
      background: radial-gradient(circle, rgba(46,181,255,0.12) 0%, transparent 65%);
      top: -200px; right: -150px;
      animation: lx-drift1 14s ease-in-out infinite alternate;
    }
    .lx-orb-2 {
      width: 450px; height: 450px;
      background: radial-gradient(circle, rgba(201,168,76,0.07) 0%, transparent 65%);
      bottom: 0; left: -100px;
      animation: lx-drift2 18s ease-in-out infinite alternate;
    }
    @keyframes lx-drift1 { from{transform:translate(0,0) scale(1)} to{transform:translate(50px,70px) scale(1.12)} }
    @keyframes lx-drift2 { from{transform:translate(0,0)} to{transform:translate(-40px,-50px) scale(0.92)} }

    /* Grid */
    .lx-grid {
      position: absolute; inset: 0; pointer-events: none; z-index: 1;
      background-image:
        linear-gradient(rgba(46,181,255,0.025) 1px, transparent 1px),
        linear-gradient(90deg, rgba(46,181,255,0.025) 1px, transparent 1px);
      background-size: 80px 80px;
      mask-image: radial-gradient(ellipse 70% 70% at 50% 50%, black 20%, transparent 100%);
    }

    /* Horizontal rule decorative */
    .lx-hr-deco {
      position: absolute; left: 0; right: 0; height: 1px;
      background: linear-gradient(to right, transparent, rgba(46,181,255,0.15) 30%, rgba(46,181,255,0.15) 70%, transparent);
      z-index: 2;
    }
    .lx-hr-top { top: 130px; }
    .lx-hr-bot { bottom: 80px; }

    /* Vertical lines */
    .lx-vline {
      position: absolute; top: 0; bottom: 0; width: 1px;
      background: linear-gradient(to bottom, transparent, rgba(46,181,255,0.08) 30%, rgba(46,181,255,0.08) 70%, transparent);
      z-index: 2; opacity: 0;
    }
    .lx-vline-1 { right: 200px; }
    .lx-vline-2 { right: 320px; }

    /* Eyebrow */
    .lx-eyebrow {
      display: inline-flex; align-items: center; gap: 16px;
      font-family: 'Syncopate', sans-serif;
      font-size: 0.56rem; letter-spacing: 0.4em; text-transform: uppercase;
      color: var(--blue); margin-bottom: 44px;
      opacity: 0; transform: translateY(14px);
    }
    .lx-eyebrow-bar { width: 48px; height: 1px; background: var(--blue); transform: scaleX(0); transform-origin: left; }
    .lx-eyebrow-year {
      padding: 3px 12px; border: 1px solid rgba(46,181,255,0.25);
      border-radius: 1px; color: var(--dim);
      font-size: 0.52rem;
    }

    /* Title */
    .lx-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: clamp(4rem, 9.5vw, 11.5rem);
      font-weight: 300; line-height: 0.9;
      letter-spacing: -0.01em;
      position: relative; z-index: 2;
    }
    .lx-title-bold { font-weight: 700; }
    .lx-title-italic { font-style: italic; color: transparent; -webkit-text-stroke: 1px rgba(46,181,255,0.55); }
    .lx-title-gold { color: var(--gold); font-weight: 600; }
    .lx-line { overflow: hidden; display: block; padding-bottom: 0.04em; }
    .lx-line-inner { display: block; transform: translateY(108%); will-change: transform; }

    /* Hero foot */
    .lx-hero-foot {
      display: grid; grid-template-columns: 1fr 1fr 1fr;
      align-items: end; gap: 48px;
      margin-top: 72px; padding-top: 44px;
      border-top: 1px solid var(--border);
      position: relative; z-index: 2;
      opacity: 0; transform: translateY(22px);
    }
    .lx-desc {
      font-family: 'Jost', sans-serif;
      font-size: 0.88rem; line-height: 2; color: var(--dim);
      font-weight: 200;
    }
    .lx-cta-col { display: flex; flex-direction: column; align-items: center; gap: 16px; }
    .lx-ghost-btn {
      font-family: 'Syncopate', sans-serif;
      font-size: 0.55rem; letter-spacing: 0.28em; text-transform: uppercase;
      background: none; border: 1px solid rgba(46,181,255,0.2);
      color: var(--dim); padding: 11px 28px; cursor: none;
      transition: color 0.3s, border-color 0.3s;
    }
    .lx-ghost-btn:hover { color: var(--blue); border-color: rgba(46,181,255,0.5); }
    .lx-scroll-hint {
      display: flex; flex-direction: column; align-items: center; gap: 10px;
      font-family: 'Syncopate', sans-serif;
      font-size: 0.45rem; letter-spacing: 0.32em; text-transform: uppercase;
      color: var(--dim2);
    }
    .lx-scroll-pip {
      width: 1px; height: 56px;
      background: linear-gradient(to bottom, var(--blue), transparent);
      animation: lx-scrollpip 2.2s ease-in-out infinite;
    }
    @keyframes lx-scrollpip { 0%{transform:scaleY(0);transform-origin:top} 50%{transform:scaleY(1);transform-origin:top} 50.01%{transform-origin:bottom} 100%{transform:scaleY(0);transform-origin:bottom} }

    .lx-stats-col { display: flex; gap: 28px; justify-content: flex-end; align-items: flex-end; }
    .lx-stat { text-align: right; }
    .lx-stat-num {
      font-family: 'Cormorant Garamond', serif;
      font-size: 2.6rem; font-weight: 700; line-height: 1;
      color: var(--white);
    }
    .lx-stat-label { font-size: 0.58rem; letter-spacing: 0.28em; text-transform: uppercase; color: var(--dim2); margin-top: 6px; font-family: 'Syncopate', sans-serif; }

    /* ── TICKER ── */
    .lx-ticker {
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
      padding: 16px 0; overflow: hidden; position: relative;
      background: rgba(46,181,255,0.015);
    }
    .lx-ticker::before, .lx-ticker::after {
      content: ''; position: absolute; top: 0; bottom: 0; width: 100px; z-index: 2;
    }
    .lx-ticker::before { left: 0; background: linear-gradient(to right, var(--bg), transparent); }
    .lx-ticker::after  { right: 0; background: linear-gradient(to left, var(--bg), transparent); }
    .lx-ticker-track { display: flex; white-space: nowrap; animation: lx-tick 25s linear infinite; }
    .lx-ticker-item { padding: 0 48px; flex-shrink: 0; display: inline-flex; align-items: center; gap: 16px; }
    .lx-ticker-word { font-family: 'Syncopate', sans-serif; font-size: 0.6rem; letter-spacing: 0.32em; text-transform: uppercase; color: var(--dim2); }
    .lx-ticker-gem { width: 4px; height: 4px; background: var(--blue); transform: rotate(45deg); opacity: 0.6; }
    @keyframes lx-tick { from{transform:translateX(0)} to{transform:translateX(-50%)} }

    /* ── WORK/HORIZONTAL SCROLL ── */
    .lx-hscroll-section { position: relative; }
    .lx-hscroll-sticky {
      position: sticky; top: 0;
      height: 100vh; overflow: hidden;
      display: flex; align-items: center;
    }
    .lx-hscroll-track {
      display: flex; gap: 2px;
      will-change: transform;
    }
    .lx-work-intro {
      width: 50vw; min-width: 50vw; height: 100vh;
      display: flex; flex-direction: column; justify-content: center;
      padding: 0 72px; flex-shrink: 0;
    }
    .lx-section-kicker {
      font-family: 'Syncopate', sans-serif;
      font-size: 0.56rem; letter-spacing: 0.4em; text-transform: uppercase;
      color: var(--blue); margin-bottom: 28px;
      display: flex; align-items: center; gap: 14px;
    }
    .lx-kicker-line { width: 32px; height: 1px; background: var(--blue); }
    .lx-section-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: clamp(2.5rem, 4.5vw, 5rem);
      font-weight: 300; letter-spacing: -0.01em; line-height: 1.05;
    }
    .lx-section-title em { font-style: italic; color: var(--blue); }
    .lx-work-card {
      width: 360px; min-width: 360px; height: 520px;
      position: relative; overflow: hidden;
      border: 1px solid var(--border); flex-shrink: 0;
      background: var(--surface);
      transition: border-color 0.4s;
    }
    .lx-work-card:hover { border-color: rgba(46,181,255,0.25); }
    .lx-work-card-bg {
      position: absolute; inset: 0;
      background-size: cover; background-position: center;
      filter: saturate(0.3) brightness(0.35);
      transition: filter 0.6s, transform 0.6s;
    }
    .lx-work-card:hover .lx-work-card-bg {
      filter: saturate(0.5) brightness(0.45);
      transform: scale(1.04);
    }
    .lx-work-card-overlay {
      position: absolute; inset: 0;
      background: linear-gradient(to top, rgba(5,5,9,0.95) 0%, rgba(5,5,9,0.3) 50%, transparent 100%);
    }
    .lx-work-card-content {
      position: absolute; bottom: 0; left: 0; right: 0;
      padding: 36px 32px;
    }
    .lx-work-tag {
      font-family: 'Syncopate', sans-serif;
      font-size: 0.5rem; letter-spacing: 0.3em; text-transform: uppercase;
      color: var(--blue); margin-bottom: 12px;
    }
    .lx-work-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: 1.8rem; font-weight: 600; line-height: 1.1;
    }
    .lx-work-year { font-size: 0.7rem; color: var(--dim2); margin-top: 8px; }
    .lx-work-arrow {
      position: absolute; top: 28px; right: 28px;
      width: 36px; height: 36px;
      border: 1px solid rgba(46,181,255,0.2);
      display: flex; align-items: center; justify-content: center;
      opacity: 0; transform: translateY(8px);
      transition: opacity 0.3s, transform 0.3s, border-color 0.3s;
    }
    .lx-work-card:hover .lx-work-arrow { opacity: 1; transform: translateY(0); border-color: rgba(46,181,255,0.5); }

    /* ── TESTIMONIALS ── */
    .lx-testimonials { padding: 130px 72px; position: relative; }
    .lx-test-grid {
      display: grid; grid-template-columns: 1fr 1fr;
      gap: 2px; margin-top: 72px;
    }
    .lx-test-card {
      padding: 52px 48px;
      border: 1px solid var(--border);
      background: var(--surface);
      opacity: 0; transform: translateY(36px);
      transition: background 0.4s, border-color 0.4s;
      position: relative; overflow: hidden;
    }
    .lx-test-card::before {
      content: '"';
      font-family: 'Cormorant Garamond', serif;
      font-size: 8rem; font-weight: 700;
      color: rgba(46,181,255,0.06);
      position: absolute; top: -10px; left: 24px;
      line-height: 1; pointer-events: none;
    }
    .lx-test-card:hover { background: rgba(46,181,255,0.03); border-color: rgba(46,181,255,0.15); }
    .lx-test-stars { display: flex; gap: 4px; margin-bottom: 24px; }
    .lx-test-star { color: var(--gold); font-size: 0.8rem; }
    .lx-test-quote {
      font-family: 'Cormorant Garamond', serif;
      font-size: 1.25rem; font-weight: 300;
      line-height: 1.7; color: rgba(242,239,232,0.8);
      font-style: italic; margin-bottom: 32px;
    }
    .lx-test-author { display: flex; align-items: center; gap: 16px; }
    .lx-test-avatar {
      width: 42px; height: 42px; border-radius: 50%;
      border: 1px solid rgba(46,181,255,0.2);
      display: flex; align-items: center; justify-content: center;
      font-family: 'Cormorant Garamond', serif;
      font-size: 1rem; font-weight: 600;
      color: var(--blue); background: rgba(46,181,255,0.06);
    }
    .lx-test-name { font-size: 0.82rem; font-weight: 400; }
    .lx-test-role { font-size: 0.68rem; color: var(--dim2); letter-spacing: 0.1em; margin-top: 2px; }

    /* ── FEATURES ── */
    .lx-features { padding: 130px 72px; }
    .lx-feat-grid {
      display: grid; grid-template-columns: repeat(12, 1fr);
      gap: 2px; margin-top: 72px;
    }
    .lx-feat-card {
      padding: 48px 40px;
      border: 1px solid var(--border);
      background: var(--surface);
      opacity: 0; transform: translateY(36px);
      transition: background 0.4s, border-color 0.4s;
      position: relative; overflow: hidden;
    }
    .lx-feat-card::after {
      content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px;
      background: linear-gradient(to right, transparent, var(--blue), transparent);
      transform: scaleX(0); transition: transform 0.5s;
    }
    .lx-feat-card:hover { background: rgba(46,181,255,0.03); border-color: rgba(46,181,255,0.15); }
    .lx-feat-card:hover::after { transform: scaleX(1); }
    .lx-feat-c1 { grid-column: 1/7; }
    .lx-feat-c2 { grid-column: 7/13; }
    .lx-feat-c3 { grid-column: 1/5; }
    .lx-feat-c4 { grid-column: 5/9; }
    .lx-feat-c5 { grid-column: 9/13; }
    .lx-feat-icon {
      width: 52px; height: 52px;
      border: 1px solid rgba(46,181,255,0.15);
      display: flex; align-items: center; justify-content: center;
      font-size: 1.5rem; margin-bottom: 28px;
      background: rgba(46,181,255,0.04);
    }
    .lx-feat-num {
      font-family: 'Syncopate', sans-serif;
      font-size: 0.5rem; letter-spacing: 0.3em;
      color: var(--blue); margin-bottom: 18px;
    }
    .lx-feat-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: 1.5rem; font-weight: 600; letter-spacing: -0.01em; margin-bottom: 14px;
    }
    .lx-feat-text { font-size: 0.85rem; line-height: 1.85; color: var(--dim); font-weight: 200; }
    .lx-feat-tag {
      display: inline-block; margin-top: 20px;
      font-family: 'Syncopate', sans-serif;
      font-size: 0.48rem; letter-spacing: 0.24em; text-transform: uppercase;
      color: var(--blue); border: 1px solid rgba(46,181,255,0.18);
      padding: 4px 12px;
    }

    /* ── PRICING ── */
    .lx-pricing { padding: 130px 72px; }
    .lx-price-grid {
      display: grid; grid-template-columns: repeat(3,1fr);
      gap: 2px; margin-top: 72px;
    }
    .lx-price-card {
      padding: 52px 44px;
      border: 1px solid var(--border);
      background: var(--surface);
      opacity: 0; transform: translateY(36px);
      position: relative; overflow: hidden;
      transition: border-color 0.4s;
    }
    .lx-price-card.featured {
      border-color: rgba(46,181,255,0.3);
      background: rgba(46,181,255,0.04);
    }
    .lx-price-card.featured::before {
      content: 'Most Popular';
      position: absolute; top: 0; right: 0;
      font-family: 'Syncopate', sans-serif;
      font-size: 0.45rem; letter-spacing: 0.28em; text-transform: uppercase;
      background: var(--blue); color: var(--bg);
      padding: 6px 16px;
    }
    .lx-price-tier {
      font-family: 'Syncopate', sans-serif;
      font-size: 0.58rem; letter-spacing: 0.3em; text-transform: uppercase;
      color: var(--dim2); margin-bottom: 24px;
    }
    .lx-price-amount {
      font-family: 'Cormorant Garamond', serif;
      font-size: 4rem; font-weight: 700; line-height: 1;
      color: var(--white); margin-bottom: 8px;
    }
    .lx-price-period { font-size: 0.72rem; color: var(--dim2); letter-spacing: 0.1em; margin-bottom: 36px; }
    .lx-price-divider { height: 1px; background: var(--border); margin-bottom: 32px; }
    .lx-price-feature {
      display: flex; align-items: center; gap: 12px;
      font-size: 0.83rem; color: var(--dim); margin-bottom: 14px;
      font-weight: 200;
    }
    .lx-price-check { color: var(--blue); font-size: 0.7rem; }
    .lx-price-btn {
      width: 100%; margin-top: 36px;
      font-family: 'Syncopate', sans-serif;
      font-size: 0.55rem; letter-spacing: 0.28em; text-transform: uppercase;
      padding: 14px 0; cursor: none;
      border: 1px solid rgba(46,181,255,0.25);
      background: transparent; color: var(--dim);
      transition: color 0.3s, border-color 0.3s, background 0.3s;
    }
    .lx-price-btn:hover, .lx-price-card.featured .lx-price-btn {
      background: var(--blue); color: var(--bg); border-color: var(--blue);
    }

    /* ── MARQUEE ── */
    .lx-marquee {
      padding: 28px 0; overflow: hidden;
      border-top: 1px solid var(--border);
    }
    .lx-marquee-inner { display: flex; animation: lx-marq 20s linear infinite; }
    .lx-marquee-inner.rev { animation-direction: reverse; }
    .lx-marquee-word {
      font-family: 'Cormorant Garamond', serif;
      font-size: clamp(2.5rem, 5vw, 5.5rem);
      font-weight: 300; white-space: nowrap; flex-shrink: 0;
      padding: 0 32px;
      -webkit-text-stroke: 1px rgba(255,255,255,0.07);
      color: transparent;
    }
    .lx-marquee-word.colored { color: var(--blue); -webkit-text-stroke: 0; opacity: 0.55; }
    @keyframes lx-marq { from{transform:translateX(0)} to{transform:translateX(-50%)} }

    /* ── FOOTER ── */
    .lx-footer {
      padding: 64px 72px;
      border-top: 1px solid var(--border);
    }
    .lx-footer-top {
      display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr;
      gap: 48px; padding-bottom: 52px;
      border-bottom: 1px solid var(--border);
    }
    .lx-footer-brand { display: flex; flex-direction: column; gap: 16px; }
    .lx-footer-logo {
      font-family: 'Syncopate', sans-serif;
      font-size: 0.85rem; letter-spacing: 0.28em;
      font-weight: 700; display: flex; align-items: center; gap: 10px;
    }
    .lx-footer-tagline { font-size: 0.8rem; color: var(--dim); font-weight: 200; line-height: 1.7; max-width: 260px; }
    .lx-footer-col-title {
      font-family: 'Syncopate', sans-serif;
      font-size: 0.5rem; letter-spacing: 0.3em; text-transform: uppercase;
      color: var(--blue); margin-bottom: 20px;
    }
    .lx-footer-links { display: flex; flex-direction: column; gap: 12px; list-style: none; }
    .lx-footer-links a { font-size: 0.8rem; color: var(--dim2); text-decoration: none; transition: color 0.3s; font-weight: 200; }
    .lx-footer-links a:hover { color: var(--blue); }
    .lx-footer-bottom {
      display: flex; justify-content: space-between; align-items: center;
      padding-top: 32px;
    }
    .lx-footer-copy { font-size: 0.68rem; color: var(--dim2); letter-spacing: 0.12em; }
    .lx-footer-socials { display: flex; gap: 20px; }
    .lx-social-icon {
      width: 34px; height: 34px;
      border: 1px solid var(--border);
      display: flex; align-items: center; justify-content: center;
      font-size: 0.75rem; color: var(--dim2); text-decoration: none;
      transition: color 0.3s, border-color 0.3s;
    }
    .lx-social-icon:hover { color: var(--blue); border-color: rgba(46,181,255,0.35); }

    /* ── RESPONSIVE ── */
    @media (max-width: 960px) {
      .lx-nav { padding: 22px 28px; }
      .lx-nav-links { display: none; }
      .lx-hero { padding: 130px 28px 80px; }
      .lx-hero-foot { grid-template-columns: 1fr; gap: 32px; }
      .lx-stats-col { justify-content: flex-start; }
      .lx-testimonials, .lx-features, .lx-pricing { padding: 80px 28px; }
      .lx-test-grid { grid-template-columns: 1fr; }
      .lx-feat-grid { grid-template-columns: 1fr; }
      .lx-feat-c1,.lx-feat-c2,.lx-feat-c3,.lx-feat-c4,.lx-feat-c5 { grid-column: 1/-1; }
      .lx-price-grid { grid-template-columns: 1fr; }
      .lx-footer { padding: 48px 28px; }
      .lx-footer-top { grid-template-columns: 1fr 1fr; }
      .lx-work-intro { width: 90vw; min-width: 90vw; padding: 0 28px; }
      .lx-vline-1, .lx-vline-2 { display: none; }
    }
  `;
  document.head.appendChild(s);
};

/* ─────────────────────────────────────────
   DATA
───────────────────────────────────────── */
const TICKER_WORDS = ["Luxury Design","Web Development","Motion","TypeScript","Next.js","React","Strategy","Branding","Three.js","GSAP","Node.js","UX Research"];

const WORK_CARDS = [
  { tag: "Brand Identity", title: "Meridian Finance Group", year: "2024", bg: "linear-gradient(135deg,#0a0a18,#0d1a2e)" },
  { tag: "Web Experience", title: "Soleil Luxury Hotels", year: "2024", bg: "linear-gradient(135deg,#0e0a08,#1a1006)" },
  { tag: "Product Design", title: "Apex Investment Platform", year: "2023", bg: "linear-gradient(135deg,#080812,#100818)" },
  { tag: "E-Commerce", title: "Noir Fashion House", year: "2023", bg: "linear-gradient(135deg,#0a0a0a,#141414)" },
];

const FEATURES_DATA = [
  { num: "01", icon: "⚡", cls: "lx-feat-c1", title: "Precision Engineering", text: "We architect web systems with surgical precision — from atomic components to distributed infrastructure. Every line of code is intentional, every architecture decision deliberate.", tag: "Development" },
  { num: "02", icon: "🎨", cls: "lx-feat-c2", title: "Luxury Design Systems", text: "Cohesive visual languages that breathe exclusivity. Every token, every typeface, every shadow — crafted to communicate refinement at every touchpoint.", tag: "Design" },
  { num: "03", icon: "🔐", cls: "lx-feat-c3", title: "Enterprise Security", text: "End-to-end encryption, OAuth 2.0, RBAC, and SOC 2 compliance baked into every solution.", tag: "Security" },
  { num: "04", icon: "📐", cls: "lx-feat-c4", title: "Responsive Excellence", text: "Fluid, adaptive layouts that maintain luxury integrity across every device and viewport.", tag: "Layout" },
  { num: "05", icon: "🚀", cls: "lx-feat-c5", title: "Global Edge Deploy", text: "Zero-downtime deployments to 300+ edge nodes worldwide with sub-50ms response times.", tag: "Infra" },
];

const TESTIMONIALS = [
  { quote: "Working with this studio transformed our digital presence entirely. The attention to detail and level of craft they bring is unlike anything we've experienced. Our conversion rate increased by 340% within 60 days.", name: "Alexandra Chen", role: "CEO, Meridian Finance Group", initial: "A" },
  { quote: "The motion design and interactive experience they built for our hotel group perfectly captures the essence of luxury. Guests frequently comment on how the website made them feel before they even arrived.", name: "Marcus Fontaine", role: "CMO, Soleil Hotels", initial: "M" },
  { quote: "Exceptional technical execution paired with a genuine understanding of luxury brand positioning. Rare and invaluable in today's market — the project was delivered ahead of schedule.", name: "Isabelle Durant", role: "Founder, Noir Fashion House", initial: "I" },
  { quote: "From the initial brief to final delivery, every interaction reflected their commitment to excellence. Our platform handles 2M+ users daily without a single incident since launch.", name: "James Whitfield", role: "CTO, Apex Investments", initial: "J" },
];

const PRICING_DATA = [
  {
    tier: "Essentials", amount: "$4,800", period: "/ project",
    features: ["5-page luxury website","Custom design system","GSAP animations","Mobile responsive","30-day support"],
    featured: false,
  },
  {
    tier: "Signature", amount: "$12,500", period: "/ project",
    features: ["12-page full experience","WebGL / Three.js effects","Horizontal scroll sections","CMS integration","90-day priority support","Performance guarantee"],
    featured: true,
  },
  {
    tier: "Bespoke", amount: "Custom", period: "/ engagement",
    features: ["Unlimited scope","Dedicated senior team","White-glove service","Brand strategy included","12-month retainer option","SLA guarantee"],
    featured: false,
  },
];

const STATS_DATA = [
  { id: "lx-s1", label: "Projects", end: 50, suffix: "+" },
  { id: "lx-s2", label: "Clients", end: 120, suffix: "+" },
  { id: "lx-s3", label: "Satisfaction", end: 99, suffix: "%" },
];

/* ─────────────────────────────────────────
   COMPONENT
───────────────────────────────────────── */
export default function LuxuryHero() {
  const [loaded, setLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [gsapReady, setGsapReady] = useState(false);
  const animRan = useRef(false);
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cursorTextRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const ring = useRef({ x: 0, y: 0 });
  const raf = useRef(0);
  const hscrollRef = useRef<HTMLDivElement>(null);
  const htrackRef = useRef<HTMLDivElement>(null);

  /* Preloader */
  useEffect(() => {
    injectFonts();
    injectStyles();
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random() * 18;
      if (p >= 100) { p = 100; clearInterval(iv); setTimeout(() => setLoaded(true), 300); }
      setProgress(Math.min(p, 100));
    }, 120);
    Promise.all([loadGSAP(), loadThree()]).then(() => setGsapReady(true));

    /* Cursor RAF */
    const onMove = (e: MouseEvent) => {
      mouse.current = { x: e.clientX, y: e.clientY };
      if (cursorRef.current) {
        cursorRef.current.style.left = e.clientX + "px";
        cursorRef.current.style.top = e.clientY + "px";
      }
    };
    const tick = () => {
      ring.current.x += (mouse.current.x - ring.current.x) * 0.1;
      ring.current.y += (mouse.current.y - ring.current.y) * 0.1;
      if (ringRef.current) {
        ringRef.current.style.left = ring.current.x + "px";
        ringRef.current.style.top = ring.current.y + "px";
      }
      raf.current = requestAnimationFrame(tick);
    };
    window.addEventListener("mousemove", onMove);
    raf.current = requestAnimationFrame(tick);

    /* Magnetic hover on buttons */
    const onMouseEnterBtn = (e: Event) => {
      const el = e.currentTarget as HTMLElement;
      el.addEventListener("mousemove", (ev: MouseEvent) => {
        const r = el.getBoundingClientRect();
        const x = ev.clientX - r.left - r.width / 2;
        const y = ev.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.35}px, ${y * 0.35}px)`;
      });
      if (cursorTextRef.current) cursorTextRef.current.style.opacity = "1";
    };
    const onMouseLeaveBtn = (e: Event) => {
      const el = e.currentTarget as HTMLElement;
      el.style.transform = "";
      if (cursorTextRef.current) cursorTextRef.current.style.opacity = "0";
    };
    const attachMag = () => {
      document.querySelectorAll(".lx-mag-btn, .lx-ghost-btn, .lx-price-btn, .lx-nav-cta-btn").forEach(btn => {
        btn.addEventListener("mouseenter", onMouseEnterBtn);
        btn.addEventListener("mouseleave", onMouseLeaveBtn);
      });
    };
    setTimeout(attachMag, 1000);

    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  /* WebGL Three.js particle field */
  useEffect(() => {
    if (!gsapReady) return;
    const THREE = (window as any).THREE;
    if (!THREE) return;
    const canvas = document.getElementById("lx-canvas") as HTMLCanvasElement;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
    camera.position.z = 3;

    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Particle geometry
    const count = 2200;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0x2eb5ff, size: 0.022, transparent: true, opacity: 0.55 });
    const particles = new THREE.Points(geo, mat);
    scene.add(particles);

    // Subtle connecting lines
    const lineMat = new THREE.LineBasicMaterial({ color: 0x2eb5ff, transparent: true, opacity: 0.04 });
    for (let i = 0; i < 60; i++) {
      const pts = [
        new THREE.Vector3((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 4),
        new THREE.Vector3((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 4),
      ];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      scene.add(new THREE.Line(lineGeo, lineMat));
    }

    canvas.style.opacity = "0.7";
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      particles.rotation.y += 0.0003;
      particles.rotation.x += 0.00015;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(animId);
      renderer.dispose();
    };
  }, [gsapReady]);

  /* GSAP Animations */
  useEffect(() => {
    if (!gsapReady || !loaded || animRan.current) return;
    animRan.current = true;
    const gsap = (window as any).gsap;
    const ST = (window as any).ScrollTrigger;

    /* Orbs */
    gsap.to(".lx-orb", { opacity: 1, duration: 3, stagger: 0.4, ease: "power2.out", delay: 0.3 });
    gsap.to(".lx-vline-1, .lx-vline-2", { opacity: 1, duration: 2, delay: 0.8 });
    gsap.to(".lx-eyebrow-bar", { scaleX: 1, duration: 1, delay: 0.5, ease: "power3.out" });

    /* Preloader logo */
    gsap.to(".lx-pre-logo", { opacity: 1, y: 0, duration: 0.5 });

    /* Intro TL */
    const tl = gsap.timeline({ defaults: { ease: "power4.out" }, delay: 0.2 });
    tl.to(".lx-logo",       { opacity: 1, x: 0, duration: 0.8 })
      .to(".lx-nav-links",  { opacity: 1, y: 0, duration: 0.6 }, "-=0.5")
      .to(".lx-nav-right",  { opacity: 1, y: 0, duration: 0.6 }, "-=0.5")
      .to(".lx-eyebrow",    { opacity: 1, y: 0, duration: 0.7 }, "-=0.4")
      .to(".lx-line-inner", { y: 0, duration: 1.4, stagger: 0.13, ease: "expo.out" }, "-=0.5")
      .to(".lx-hero-foot",  { opacity: 1, y: 0, duration: 1 }, "-=0.7");

    /* Stat counters */
    STATS_DATA.forEach(({ id, end, suffix }) => {
      const node = document.getElementById(id);
      if (!node) return;
      const obj = { v: 0 };
      gsap.to(obj, { v: end, duration: 2.5, delay: 1.8, ease: "power2.out",
        onUpdate() { node.textContent = Math.round(obj.v) + suffix; } });
      node.textContent = "0" + suffix;
    });

    /* Horizontal scroll */
    const htrack = htrackRef.current;
    const hscroll = hscrollRef.current;
    if (htrack && hscroll) {
      const totalWidth = htrack.scrollWidth - window.innerWidth;
      gsap.to(htrack, {
        x: -totalWidth,
        ease: "none",
        scrollTrigger: {
          trigger: hscroll,
          start: "top top",
          end: () => "+=" + (totalWidth + window.innerWidth),
          scrub: 1.2,
          pin: true,
          anticipatePin: 1,
        }
      });
    }

    /* Testimonials */
    document.querySelectorAll(".lx-test-card").forEach((el, i) => {
      gsap.to(el, {
        scrollTrigger: { trigger: el, start: "top 88%" },
        opacity: 1, y: 0, duration: 1, delay: i * 0.1, ease: "expo.out"
      });
    });

    /* Feature cards */
    document.querySelectorAll(".lx-feat-card").forEach((el, i) => {
      gsap.to(el, {
        scrollTrigger: { trigger: el, start: "top 88%" },
        opacity: 1, y: 0, duration: 1, delay: i * 0.08, ease: "expo.out"
      });
    });

    /* Pricing cards */
    document.querySelectorAll(".lx-price-card").forEach((el, i) => {
      gsap.to(el, {
        scrollTrigger: { trigger: el, start: "top 88%" },
        opacity: 1, y: 0, duration: 1, delay: i * 0.12, ease: "expo.out"
      });
    });

    /* Section headers */
    gsap.utils.toArray(".lx-section-title, .lx-feat-header-wrap, .lx-pricing-header-wrap").forEach((el: any) => {
      gsap.from(el, {
        scrollTrigger: { trigger: el, start: "top 85%" },
        opacity: 0, y: 30, duration: 1, ease: "power3.out"
      });
    });

    /* Parallax title */
    gsap.to(".lx-title", {
      scrollTrigger: { trigger: ".lx-hero", scrub: 2 },
      y: -100, ease: "none"
    });
    gsap.to(".lx-orb-1", {
      scrollTrigger: { trigger: ".lx-hero", scrub: 3 },
      y: 140, ease: "none"
    });

  }, [gsapReady, loaded]);

  const tickerDupe = [...TICKER_WORDS, ...TICKER_WORDS, ...TICKER_WORDS];

  return (
    <>
      {/* ── PRELOADER ── */}
      {!loaded && (
        <div className="lx-preloader">
          <div className="lx-pre-logo">Atelier Studio</div>
          <div className="lx-pre-bar-wrap">
            <div className="lx-pre-bar" style={{ width: progress + "%" }} />
          </div>
          <div className="lx-pre-count">{Math.round(progress).toString().padStart(3, "0")}</div>
        </div>
      )}

      <div className="lx-root" style={{ opacity: loaded ? 1 : 0, transition: "opacity 0.8s ease" }}>
        {/* Cursor */}
        <div className="lx-cursor" ref={cursorRef}><div className="lx-cursor-dot" /></div>
        <div className="lx-cursor-ring" ref={ringRef} />
        <div className="lx-cursor-text" ref={cursorTextRef}>Click</div>
        <div className="lx-noise" />

        {/* ── NAV ── */}
        <nav className="lx-nav">
          <div className="lx-logo">
            <span className="lx-logo-gem" />
            Atelier<span style={{ color: "var(--blue)" }}>.</span>
          </div>
          <ul className="lx-nav-links">
            {["Work","Studio","Services","Journal","Contact"].map(l => (
              <li key={l}><a href="#">{l}</a></li>
            ))}
          </ul>
          <div className="lx-nav-right">
            <span className="lx-nav-status">
              <span className="lx-status-dot" />
              Available
            </span>
            <button className="lx-mag-btn lx-nav-cta-btn"><span>Get in Touch</span></button>
          </div>
        </nav>

        {/* ── HERO ── */}
        <section className="lx-hero">
          <canvas id="lx-canvas" />
          <div className="lx-grid" />
          <div className="lx-hr-deco lx-hr-top" />
          <div className="lx-hr-deco lx-hr-bot" />
          <div className="lx-vline lx-vline-1" />
          <div className="lx-vline lx-vline-2" />
          <div className="lx-orb lx-orb-1" />
          <div className="lx-orb lx-orb-2" />

          {/* Simulated video bg */}
          <div className="lx-video-bg">
            <div className="lx-video-overlay" />
          </div>

          <div className="lx-hero-content">
            <div className="lx-eyebrow">
              <span className="lx-eyebrow-bar" />
              Luxury Digital Studio
              <span className="lx-eyebrow-year">Est. 2018</span>
            </div>

            <h1 className="lx-title">
              <span className="lx-line"><span className="lx-line-inner lx-title-bold">We Craft</span></span>
              <span className="lx-line"><span className="lx-line-inner lx-title-italic">Digital</span></span>
              <span className="lx-line"><span className="lx-line-inner">Excellence<span className="lx-title-gold">.</span></span></span>
            </h1>

            <div className="lx-hero-foot">
              <p className="lx-desc">
                A boutique studio specialising in high-end digital experiences for discerning brands. Where precision engineering meets refined aesthetics.
              </p>
              <div className="lx-cta-col">
                <button className="lx-mag-btn"><span>Begin a Project</span></button>
                <button className="lx-ghost-btn">View Our Work</button>
                <div className="lx-scroll-hint">
                  <div className="lx-scroll-pip" />
                  Scroll
                </div>
              </div>
              <div className="lx-stats-col">
                {STATS_DATA.map(({ id, label, suffix }) => (
                  <div className="lx-stat" key={id}>
                    <div className="lx-stat-num" id={id}>0{suffix}</div>
                    <div className="lx-stat-label">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── TICKER ── */}
        <div className="lx-ticker">
          <div className="lx-ticker-track">
            {tickerDupe.map((w, i) => (
              <span className="lx-ticker-item" key={i}>
                <span className="lx-ticker-word">{w}</span>
                <span className="lx-ticker-gem" />
              </span>
            ))}
          </div>
        </div>

        {/* ── HORIZONTAL SCROLL / WORK ── */}
        <div className="lx-hscroll-section" ref={hscrollRef} style={{ height: "300vh" }}>
          <div className="lx-hscroll-sticky">
            <div className="lx-hscroll-track" ref={htrackRef}>
              <div className="lx-work-intro">
                <div className="lx-section-kicker">
                  <span className="lx-kicker-line" />
                  Selected Work
                </div>
                <div className="lx-section-title">
                  Projects That<br /><em>Define</em> Excellence
                </div>
              </div>
              {WORK_CARDS.map((c, i) => (
                <div className="lx-work-card" key={i}>
                  <div className="lx-work-card-bg" style={{ background: c.bg }} />
                  <div className="lx-work-card-overlay" />
                  <div className="lx-work-arrow">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M7 17L17 7M7 7h10v10" />
                    </svg>
                  </div>
                  <div className="lx-work-card-content">
                    <div className="lx-work-tag">{c.tag}</div>
                    <div className="lx-work-title">{c.title}</div>
                    <div className="lx-work-year">{c.year}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── FEATURES ── */}
        <section className="lx-features">
          <div className="lx-feat-header-wrap">
            <div className="lx-section-kicker"><span className="lx-kicker-line" />Our Capabilities</div>
            <div className="lx-section-title">Built for <em>Discerning</em> Brands</div>
          </div>
          <div className="lx-feat-grid">
            {FEATURES_DATA.map((f, i) => (
              <div className={`lx-feat-card ${f.cls}`} key={i}>
                <div className="lx-feat-num">{f.num}</div>
                <div className="lx-feat-icon">{f.icon}</div>
                <div className="lx-feat-title">{f.title}</div>
                <p className="lx-feat-text">{f.text}</p>
                <span className="lx-feat-tag">{f.tag}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── MARQUEE ── */}
        <div className="lx-marquee">
          <div className="lx-marquee-inner">
            {["Craft","Excellence","Precision","Luxury","Digital","Artistry","Craft","Excellence","Precision","Luxury","Digital","Artistry"].map((w, i) => (
              <span className={`lx-marquee-word${i % 5 === 2 ? " colored" : ""}`} key={i}> {w} — </span>
            ))}
          </div>
        </div>

        {/* ── TESTIMONIALS ── */}
        <section className="lx-testimonials">
          <div className="lx-section-kicker"><span className="lx-kicker-line" />Client Voices</div>
          <div className="lx-section-title">What Our <em>Clients</em> Say</div>
          <div className="lx-test-grid">
            {TESTIMONIALS.map((t, i) => (
              <div className="lx-test-card" key={i}>
                <div className="lx-test-stars">{[...Array(5)].map((_, j) => <span className="lx-test-star" key={j}>★</span>)}</div>
                <p className="lx-test-quote">"{t.quote}"</p>
                <div className="lx-test-author">
                  <div className="lx-test-avatar">{t.initial}</div>
                  <div>
                    <div className="lx-test-name">{t.name}</div>
                    <div className="lx-test-role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── MARQUEE 2 ── */}
        <div className="lx-marquee">
          <div className="lx-marquee-inner rev">
            {["Strategy","Execution","Results","Innovation","Trust","Performance","Strategy","Execution","Results","Innovation","Trust","Performance"].map((w, i) => (
              <span className={`lx-marquee-word${i % 4 === 1 ? " colored" : ""}`} key={i}> {w} — </span>
            ))}
          </div>
        </div>

        {/* ── PRICING ── */}
        <section className="lx-pricing">
          <div className="lx-pricing-header-wrap">
            <div className="lx-section-kicker"><span className="lx-kicker-line" />Investment</div>
            <div className="lx-section-title">Transparent <em>Pricing</em></div>
          </div>
          <div className="lx-price-grid">
            {PRICING_DATA.map((p, i) => (
              <div className={`lx-price-card${p.featured ? " featured" : ""}`} key={i}>
                <div className="lx-price-tier">{p.tier}</div>
                <div className="lx-price-amount">{p.amount}</div>
                <div className="lx-price-period">{p.period}</div>
                <div className="lx-price-divider" />
                {p.features.map((f, j) => (
                  <div className="lx-price-feature" key={j}>
                    <span className="lx-price-check">◆</span> {f}
                  </div>
                ))}
                <button className="lx-price-btn">Begin This Journey</button>
              </div>
            ))}
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer className="lx-footer">
          <div className="lx-footer-top">
            <div className="lx-footer-brand">
              <div className="lx-footer-logo">
                <span className="lx-logo-gem" style={{ width: "6px", height: "6px" }} />
                Atelier<span style={{ color: "var(--blue)" }}>.</span>
              </div>
              <p className="lx-footer-tagline">A boutique digital studio crafting luxury experiences for brands that refuse to compromise.</p>
            </div>
            <div>
              <div className="lx-footer-col-title">Services</div>
              <ul className="lx-footer-links">
                {["Web Design","Development","Branding","Motion","Strategy"].map(l => <li key={l}><a href="#">{l}</a></li>)}
              </ul>
            </div>
            <div>
              <div className="lx-footer-col-title">Studio</div>
              <ul className="lx-footer-links">
                {["About","Team","Careers","Journal","Awards"].map(l => <li key={l}><a href="#">{l}</a></li>)}
              </ul>
            </div>
            <div>
              <div className="lx-footer-col-title">Contact</div>
              <ul className="lx-footer-links">
                {["hello@atelier.studio","New York / London","Press Inquiries","Partnership","Privacy Policy"].map(l => <li key={l}><a href="#">{l}</a></li>)}
              </ul>
            </div>
          </div>
          <div className="lx-footer-bottom">
            <span className="lx-footer-copy">© 2024 Atelier Studio. All rights reserved.</span>
            <div className="lx-footer-socials">
              {["𝕏","in","Be","Gh"].map(s => <a key={s} href="#" className="lx-social-icon">{s}</a>)}
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}










