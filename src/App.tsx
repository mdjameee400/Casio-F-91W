import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';
import { createTransparentWatchCutout } from './utils/watchCutout';

import heroWatchImg from './assets/watches/hero-f91w.jpg';
import macroDialImg from './assets/watches/macro-dial-led.jpg';
import deskSetupImg from './assets/watches/desk-setup.jpg';
import slimProfileImg from './assets/watches/slim-profile.jpg';

gsap.registerPlugin(ScrollTrigger);

type EditionId = 'classic' | 'silver' | 'gold' | 'green' | 'cobalt';
type StrapOption = 'Matte Black Resin' | 'Ribbed Field Resin';

interface EditionInfo {
  id: EditionId;
  name: string;
  shortName: string;
  modelCode: string;
  price: number;
  dot: string;
  accentLabel: string;
  img: string;
}

interface BagItem {
  edition: EditionId;
  strap: StrapOption;
  price: number;
  qty: number;
}

const EDITIONS: EditionInfo[] = [
  {
    id: 'classic',
    name: 'Classic Black',
    shortName: 'F-91W-1DG',
    modelCode: 'F-91W-1DG',
    price: 1850,
    dot: '#0077C8',
    accentLabel: 'Electric Blue Border',
    img: heroWatchImg,
  },
  {
    id: 'silver',
    name: 'Metallic Silver',
    shortName: 'F-91WM-7A',
    modelCode: 'F-91WM-7A',
    price: 2150,
    dot: '#B8C0C4',
    accentLabel: 'Brushed Silver Bezel',
    img: heroWatchImg,
  },
  {
    id: 'gold',
    name: 'Champagne Gold',
    shortName: 'F-91WM-9A',
    modelCode: 'F-91WM-9A',
    price: 2250,
    dot: '#D4AF37',
    accentLabel: 'Warm Gold Trim',
    img: heroWatchImg,
  },
  {
    id: 'green',
    name: 'Retro Olive',
    shortName: 'F-91W-3DG',
    modelCode: 'F-91W-3DG',
    price: 1950,
    dot: '#8F9E8B',
    accentLabel: 'Classic LCD Green Trim',
    img: heroWatchImg,
  },
  {
    id: 'cobalt',
    name: 'Deep Cobalt',
    shortName: 'F-91WC-2A',
    modelCode: 'F-91WC-2A',
    price: 2050,
    dot: '#1E88E5',
    accentLabel: 'Cobalt Matte Resin',
    img: heroWatchImg,
  },
];

const CATEGORY_TILES = [
  { id: 'classic' as EditionId, label: 'F-91W Classic', img: heroWatchImg, finish: 'classic' },
  { id: 'silver' as EditionId, label: 'Metallic Silver', img: heroWatchImg, finish: 'silver' },
  { id: 'gold' as EditionId, label: 'Champagne Gold', img: heroWatchImg, finish: 'gold' },
  { id: 'green' as EditionId, label: 'Micro-LED Night', img: macroDialImg, finish: 'classic' },
  { id: 'cobalt' as EditionId, label: 'Dual Studio Pair', img: '/assets/watches/f91w-dual-pair.png', finish: 'classic' },
  { id: 'silver' as EditionId, label: 'Heritage Steel', img: '/assets/watches/f91w-heritage-steel.png', finish: 'classic' },
];

const RECOMMENDED_CARDS = [
  {
    edition: 'classic' as EditionId,
    title: 'Casio F-91W-1DG',
    subtitle: 'Matte Black Resin / Electric Blue',
    price: 1850,
    img: heroWatchImg,
    filterFinish: 'classic',
  },
  {
    edition: 'silver' as EditionId,
    title: 'Casio F-91WM-7A',
    subtitle: 'Metallic Silver Case / Black Resin',
    price: 2150,
    img: heroWatchImg,
    filterFinish: 'silver',
  },
  {
    edition: 'gold' as EditionId,
    title: 'Casio F-91WM-9A',
    subtitle: 'Champagne Gold Bezel / Black Resin',
    price: 2250,
    img: heroWatchImg,
    filterFinish: 'gold',
  },
  {
    edition: 'green' as EditionId,
    title: 'Casio F-91W-3DG',
    subtitle: 'Olive LCD Trim / 21g Featherlight',
    price: 1950,
    img: heroWatchImg,
    filterFinish: 'green',
  },
];

const STRAP_OPTIONS: { label: StrapOption; delta: number }[] = [
  { label: 'Matte Black Resin', delta: 0 },
  { label: 'Ribbed Field Resin', delta: 150 },
];

const SPEC_ROWS = [
  { label: 'Model', value: 'Casio F-91W-1DG' },
  { label: 'Module', value: '593 Quartz Digital' },
  { label: 'Case / Strap', value: 'Matte Black Resin' },
  { label: 'Dimensions', value: '38.2 × 35.2 × 8.5 mm' },
  { label: 'Weight', value: '21g' },
  { label: 'Battery', value: 'CR2016 · ~7 Years' },
  { label: 'Accuracy', value: '±30 sec/month' },
  { label: 'Water Resistance', value: 'Splash & Rain Resistant' },
];

const REVIEWS = [
  {
    quote:
      'Switched off my smartwatch two years ago for deep coding sessions. At 21 grams, I never feel the F-91W hitting the desk while typing, and I have not thought about a charger since day one.',
    name: 'Tariq Rahman',
    role: 'Staff Backend Engineer · Dhaka',
  },
  {
    quote:
      'The typography on Module 593 is a masterclass in restraint. The blue pinstripe, tiny WR badge, and crisp LCD segments give you everything you need in half a glance.',
    name: 'Nadia Chowdhury',
    role: 'Lead Product Designer · Studio Kinetix',
  },
  {
    quote:
      'Genuine F-91W-1DG arrived sealed with the crisp Casio verification check. Daily rain commutes and workshop dust have not left a mark on it.',
    name: 'Farhan Kabir',
    role: 'Hardware Systems Architect · Sylhet',
  },
];

const FAQS = [
  {
    q: 'Are Chrono91 watches 100% genuine Casio Module 593?',
    a: 'Yes. Every timepiece is sourced directly as an authentic Casio F-91W powered by genuine Module 593 electronics. You can verify authenticity immediately out of the box by holding the bottom-right Start/Stop button for 3 seconds to display the official "CASIO" LCD check.',
  },
  {
    q: 'What are the water resistance limits for daily wear?',
    a: 'The Casio F-91W is rated Water Resist (ISO 22810 splash resistant). It handles rain, handwashing, and everyday sweat effortlessly, though we do not recommend swimming, diving, or hot showers while wearing it.',
  },
  {
    q: 'Does the 7-year battery really last without charging?',
    a: 'Yes. The ultra-low-power Module 593 draws micro-amps from a single CR2016 lithium coin cell rated for approximately 7 years of continuous operation—assuming 1 daily alarm (20 sec) and 1 micro-LED light press per day.',
  },
  {
    q: 'How do delivery and Cash on Delivery work?',
    a: 'Orders dispatch within 24 hours with protective packaging. Delivery takes 1–2 business days inside Dhaka and 2–4 days nationwide across Bangladesh, with Cash on Delivery available at checkout.',
  },
];

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString('en-US')}`;
}

function formatStopwatch(centis: number): string {
  const mins = Math.floor(centis / 6000);
  const secs = Math.floor((centis % 6000) / 100);
  const cs = centis % 100;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

export default function App() {
  const [cutoutWatchImg, setCutoutWatchImg] = useState<string>(heroWatchImg);
  const [editionIdx, setEditionIdx] = useState<number>(0);
  const [activeTileIdx, setActiveTileIdx] = useState<number>(0);
  const [strap, setStrap] = useState<StrapOption>('Matte Black Resin');
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [bag, setBag] = useState<BagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [ledActive, setLedActive] = useState<boolean>(false);
  const [swRunning, setSwRunning] = useState<boolean>(false);
  const [swCentis, setSwCentis] = useState<number>(1058);

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const checkoutTimerRef = useRef<number | null>(null);

  const activeEdition = EDITIONS[editionIdx];
  const strapDelta = STRAP_OPTIONS.find((s) => s.label === strap)?.delta ?? 0;
  const activePrice = activeEdition.price + strapDelta;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    let cancelled = false;
    createTransparentWatchCutout(heroWatchImg).then((transparentUrl) => {
      if (!cancelled) setCutoutWatchImg(transparentUrl);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!swRunning) return;
    const id = window.setInterval(() => {
      setSwCentis((c) => (c + 3) % 360000);
    }, 30);
    return () => window.clearInterval(id);
  }, [swRunning]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.0,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let velX = 0;
    let velY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 12;
      targetRotX = -ny * 9;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        const ax = (targetRotX - curRotX) * 0.08;
        const ay = (targetRotY - curRotY) * 0.08;
        velX = (velX + ax) * 0.82;
        velY = (velY + ay) * 0.82;
        curRotX += velX;
        curRotY += velY;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
        if (shadowRef.current) {
          shadowRef.current.style.transform = `translateX(${(-curRotY * 1.4).toFixed(1)}px) scale(${1 - Math.abs(curRotX) * 0.01})`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced) return;
      if (bentoGridRef.current) {
        gsap.from('.reveal-tile', {
          y: 22,
          scale: 0.98,
          opacity: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGridRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      }
    });

    return () => {
      if (checkoutTimerRef.current !== null) {
        window.clearTimeout(checkoutTimerRef.current);
        checkoutTimerRef.current = null;
      }
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const selectEditionById = (id: EditionId) => {
    const found = EDITIONS.findIndex((e) => e.id === id);
    if (found >= 0) setEditionIdx(found);
  };

  const addItemToBag = (
    itemEdition: EditionId,
    itemStrap: StrapOption,
    unitPrice: number
  ) => {
    setConfirmedOrderId(null);
    if (checkoutTimerRef.current !== null) {
      window.clearTimeout(checkoutTimerRef.current);
      checkoutTimerRef.current = null;
    }
    setBag((prev) => {
      const idx = prev.findIndex(
        (item) => item.edition === itemEdition && item.strap === itemStrap
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          edition: itemEdition,
          strap: itemStrap,
          price: unitPrice,
          qty: 1,
        },
      ];
    });
    setDrawerOpen(true);
  };

  const updateBagQty = (idx: number, delta: number) => {
    setConfirmedOrderId(null);
    setBag((prev) => {
      const next = [...prev];
      const updatedQty = next[idx].qty + delta;
      if (updatedQty <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], qty: updatedQty };
      }
      return next;
    });
  };

  const handleCheckout = () => {
    if (confirmedOrderId || bag.length === 0) return;
    const orderNum = `C91-${Math.floor(1040 + Math.random() * 8900)}`;
    setConfirmedOrderId(orderNum);
    checkoutTimerRef.current = window.setTimeout(() => {
      checkoutTimerRef.current = null;
      setBag([]);
      setConfirmedOrderId(null);
      setDrawerOpen(false);
    }, 2400);
  };

  const toggleWishlist = (key: string) => {
    setWishlist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const totalQty = bag.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = bag.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <>
      {/* Fixed Top Bar (3-zone contract) */}
      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <a href="#hero" className="brand-lockup" aria-label="Chrono91 Home">
            <svg
              width="28"
              height="24"
              viewBox="0 0 32 26"
              fill="none"
              aria-hidden="true"
            >
              <polygon
                points="7,2 25,2 30,7 30,19 25,24 7,24 2,19 2,7"
                stroke="#0077C8"
                strokeWidth="2"
              />
              <text
                x="16"
                y="16.5"
                textAnchor="middle"
                fill="#F2F4F3"
                fontFamily="DM Mono, monospace"
                fontSize="8.5"
                fontWeight="700"
              >
                09:1
              </text>
            </svg>
            <span>Chrono91</span>
          </a>

          <nav className="header-nav" aria-label="Primary">
            <a href="#features" className="nav-link">
              Features
            </a>
            <a href="#specs" className="nav-link">
              Specs
            </a>
            <a href="#reviews" className="nav-link">
              Reviews
            </a>
            <a href="#faq" className="nav-link">
              FAQ
            </a>
          </nav>

          <div className="header-actions">
            <a href="#order" className="btn btn-primary btn-sm">
              Order Now
            </a>
            <button
              type="button"
              className="icon-btn"
              id="bag-trigger"
              aria-label="Open order bag"
              onClick={() => setDrawerOpen(true)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="32"
                  y="72"
                  width="192"
                  height="144"
                  rx="16"
                  stroke="currentColor"
                  strokeWidth="18"
                />
                <path
                  d="M88 72V64a40 40 0 0 1 80 0v8"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
              </svg>
              {totalQty > 0 && (
                <span className="bag-count" id="bag-count">
                  {totalQty}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Slim Authenticity Ribbon (matches mockup top bar) */}
        <div className="auth-strip">
          <span>
            100% Genuine Casio Module 593 · Verified In-House Before Dispatch
          </span>
        </div>

        {/* SECTION 1: 3-Column Mockup-Inspired Watch Hero */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-mockup-grid">
            {/* Left Copy Column */}
            <div className="hero-copy">
              <div className="hero-eyebrow">
                <span>ICONIC SINCE 1989</span>
                <span className="hero-eyebrow-gold" aria-hidden="true">
                  •
                </span>
                <span className="hero-eyebrow-gold">MODULE 593</span>
              </div>

              <h1 className="hero-title">
                Timeless Precision. Built for Every Second.
              </h1>

              <p className="hero-sub">
                Weighs just 21 grams. 7-year battery life. The legendary Casio
                F-91W blends retro-minimalist engineering with everyday
                durability—built for creators, engineers, and minimalists.
              </p>

              <div className="hero-actions">
                <a href="#order" className="btn btn-primary">
                  Get the Icon — {formatBdt(activeEdition.price)}
                </a>
                <a href="#specs" className="btn btn-ghost">
                  Explore Specs
                </a>
              </div>

              <div className="hero-proof-row">
                <div className="proof-avatars" aria-hidden="true">
                  <span className="proof-avatar-chip">TR</span>
                  <span className="proof-avatar-chip">NC</span>
                  <span className="proof-avatar-chip">FK</span>
                </div>
                <div className="proof-text">
                  <strong>14,200+</strong> Verified Owners · 21g Featherlight
                </div>
              </div>
            </div>

            {/* Center Watch Showcase Stage */}
            <div className="hero-center-stage" ref={heroStageRef} id="hero-stage">
              <div
                className="watch-tilt-wrap"
                ref={tiltWrapRef}
                id="watch-tilt-wrap"
              >
                <img
                  src={cutoutWatchImg}
                  alt={`Casio F-91W digital wristwatch (${activeEdition.modelCode}) ${activeEdition.name} three-quarter view`}
                  className="watch-hero-img"
                  data-finish={activeEdition.id}
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="watch-shadow" ref={shadowRef} aria-hidden="true" />

              <div
                className="hero-stage-controls"
                aria-label="Hero watch edition switcher"
              >
                <button
                  type="button"
                  className="carousel-arrow-btn"
                  aria-label="Previous edition"
                  onClick={() =>
                    setEditionIdx(
                      (i) => (i - 1 + EDITIONS.length) % EDITIONS.length
                    )
                  }
                >
                  ←
                </button>
                <div className="hero-dot-group">
                  {EDITIONS.map((ed, idx) => (
                    <button
                      key={ed.id}
                      type="button"
                      className={`hero-dot${editionIdx === idx ? ' is-active' : ''}`}
                      aria-label={`Select ${ed.name}`}
                      onClick={() => setEditionIdx(idx)}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className="carousel-arrow-btn"
                  aria-label="Next edition"
                  onClick={() =>
                    setEditionIdx((i) => (i + 1) % EDITIONS.length)
                  }
                >
                  →
                </button>
              </div>
            </div>

            {/* Right Annotated Callouts & Rotating Explore Stamp (matches mockup) */}
            <div className="hero-callouts-col">
              <div className="callout-block">
                <svg
                  className="callout-leader"
                  viewBox="0 0 44 18"
                  fill="none"
                  aria-hidden="true"
                >
                  <polyline
                    points="0,16 14,2 44,2"
                    stroke="rgba(255,255,255,0.34)"
                    strokeWidth="1"
                  />
                  <circle cx="2" cy="15" r="2" fill="#0077C8" />
                </svg>
                <div className="callout-title">Module 593 Dial</div>
                <p className="callout-desc">
                  Crisp high-contrast LCD framed by the iconic electric blue
                  border and side Micro-LED glow.
                </p>
              </div>

              <div className="explore-stamp-wrap">
                <a
                  href="#specs"
                  className="explore-stamp-btn"
                  aria-label="Explore full specifications"
                >
                  <svg
                    className="stamp-ring-svg"
                    viewBox="0 0 100 100"
                    aria-hidden="true"
                  >
                    <defs>
                      <path
                        id="stampCirclePath"
                        d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
                      />
                    </defs>
                    <text
                      fill="#9AA29E"
                      fontSize="8.5"
                      fontFamily="DM Mono, monospace"
                      letterSpacing="2.4"
                    >
                      <textPath href="#stampCirclePath">
                        EXPLORE SPECS · MODULE 593 ·
                      </textPath>
                    </text>
                  </svg>
                  <span className="stamp-core" aria-hidden="true">
                    →
                  </span>
                </a>
                <span className="explore-stamp-label">
                  {activeEdition.modelCode}
                  <br />
                  {activeEdition.name}
                </span>
              </div>

              <div className="callout-block">
                <svg
                  className="callout-leader"
                  viewBox="0 0 44 18"
                  fill="none"
                  aria-hidden="true"
                >
                  <polyline
                    points="0,2 14,16 44,16"
                    stroke="rgba(255,255,255,0.34)"
                    strokeWidth="1"
                  />
                  <circle cx="2" cy="3" r="2" fill="#D4AF37" />
                </svg>
                <div className="callout-title">21g Featherlight Resin</div>
                <p className="callout-desc">
                  Ultra-slim 8.5mm chassis and CR2016 lithium cell built for 7
                  years of zero-charger wear.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Editorial Recognition Bar (matches mockup press strip) */}
        <section className="press-strip" aria-label="Featured by">
          <div className="container press-row">
            <span className="press-wordmark serif">HODINKEE</span>
            <span className="press-wordmark">WIRED</span>
            <span className="press-wordmark">THE VERGE</span>
            <span className="press-wordmark serif">Gear Patrol</span>
            <span className="press-wordmark">FRATELLO</span>
            <span className="press-wordmark serif">MONOCHROME</span>
          </div>
        </section>

        {/* SECTION 3: Shop by Edition Strip (matches mockup SHOP BY CATEGORY) */}
        <section className="edition-strip-section" aria-label="Shop by edition">
          <div className="container">
            <div className="edition-strip-header">
              <h2 className="edition-strip-heading">SHOP BY EDITION</h2>
            </div>

            <div className="edition-tiles-row">
              {CATEGORY_TILES.map((tile, idx) => {
                const isActive = activeTileIdx === idx;
                return (
                  <button
                    key={tile.label}
                    type="button"
                    className={`edition-tile${isActive ? ' is-active' : ''}`}
                    onClick={() => {
                      setActiveTileIdx(idx);
                      selectEditionById(tile.id);
                    }}
                  >
                    <div className="edition-tile-img-wrap">
                      <img
                        src={tile.img === heroWatchImg ? cutoutWatchImg : tile.img}
                        alt={tile.label}
                        className="edition-tile-img watch-hero-img"
                        data-finish={tile.finish}
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <span className="edition-tile-name">{tile.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="edition-controls-bar">
              <div className="hero-dot-group">
                {CATEGORY_TILES.map((tile, idx) => (
                  <button
                    key={tile.label}
                    type="button"
                    className={`hero-dot${activeTileIdx === idx ? ' is-active' : ''}`}
                    aria-label={`Highlight ${tile.label}`}
                    onClick={() => {
                      setActiveTileIdx(idx);
                      selectEditionById(tile.id);
                    }}
                  />
                ))}
              </div>
              <div className="hero-stage-controls">
                <button
                  type="button"
                  className="carousel-arrow-btn"
                  aria-label="Previous category"
                  onClick={() => {
                    const next =
                      (activeTileIdx - 1 + CATEGORY_TILES.length) %
                      CATEGORY_TILES.length;
                    setActiveTileIdx(next);
                    selectEditionById(CATEGORY_TILES[next].id);
                  }}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="carousel-arrow-btn"
                  aria-label="Next category"
                  onClick={() => {
                    const next = (activeTileIdx + 1) % CATEGORY_TILES.length;
                    setActiveTileIdx(next);
                    selectEditionById(CATEGORY_TILES[next].id);
                  }}
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Recommended Editions — 4-Column Product Grid */}
        <section className="recommended-section" aria-label="Recommended editions">
          <div className="container">
            <h2 className="section-title section-title-center">
              Curated F-91W Editions
            </h2>

            <div className="product-grid-4">
              {RECOMMENDED_CARDS.map((card) => {
                const liked = Boolean(wishlist[card.edition]);
                return (
                  <article key={card.title} className="product-card">
                    <div className="product-card-media">
                      <span className="product-card-ref">Module 593</span>
                      <button
                        type="button"
                        className={`wishlist-btn${liked ? ' is-liked' : ''}`}
                        aria-label={`Save ${card.title} to favorites`}
                        aria-pressed={liked}
                        onClick={() => toggleWishlist(card.edition)}
                      >
                        {liked ? '♥' : '♡'}
                      </button>
                      <img
                        src={card.img === heroWatchImg ? cutoutWatchImg : card.img}
                        alt={card.title}
                        className="product-card-img watch-hero-img"
                        data-finish={card.filterFinish}
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <div className="product-card-body">
                      <h3 className="product-card-title">{card.title}</h3>
                      <p className="product-card-sub">{card.subtitle}</p>
                      <div className="product-card-stars" aria-label="5 stars">
                        ★★★★★
                      </div>
                      <div className="product-card-price">
                        {formatBdt(card.price)}
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary btn-full"
                        onClick={() => {
                          selectEditionById(card.edition);
                          addItemToBag(
                            card.edition,
                            'Matte Black Resin',
                            card.price
                          );
                        }}
                      >
                        Shop Now
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 5: 6-Card Engineering Bento Grid (Chrono91 Engineering) */}
        <section id="features" className="bento-section">
          <div className="container">
            <div className="section-header-stack">
              <div className="section-kicker">
                <span>Engineered Simplicity</span>
                <span className="kicker-sep" aria-hidden="true">
                  /
                </span>
                <span>Six Defining Traits</span>
              </div>
              <h2 className="section-title">Pure utility, zero excess.</h2>
            </div>

            <div className="bento-grid-6" ref={bentoGridRef}>
              {/* 1. Featherlight 21g Build */}
              <article className="bento-card bento-media-card bento-span-7 reveal-tile">
                <img
                  src={slimProfileImg}
                  alt="Side profile showing the 8.5mm ultra-slim matte black resin case of the Casio F-91W"
                  className="bento-img"
                  referrerPolicy="no-referrer"
                />
                <div className="bento-scrim">
                  <div className="bento-kicker">01 · Case Profile</div>
                  <h3 className="bento-title">Featherlight 21g Build</h3>
                  <p className="bento-desc">
                    Ultra-slim 8.5mm profile that disappears on your wrist while
                    typing or working.
                  </p>
                </div>
              </article>

              {/* 2. 7-Year Battery Life */}
              <article className="bento-card bento-span-5 reveal-tile">
                <div className="bento-top-row">
                  <span className="bento-kicker bento-kicker-gold">
                    02 · Power Cell
                  </span>
                  <span className="bento-kicker">CR2016 Lithium</span>
                </div>
                <div>
                  <div className="bento-metric-hero tabular-nums">~7 Years</div>
                  <h3 className="bento-title">7-Year Battery Life</h3>
                  <p className="bento-desc">
                    Powered by a CR2016 lithium cell. Zero chargers, zero
                    notifications, pure focus.
                  </p>
                </div>
              </article>

              {/* 3. Everyday Water Resistance */}
              <article className="bento-card bento-span-6 reveal-tile">
                <div className="bento-top-row">
                  <span className="bento-kicker">03 · Daily Seal</span>
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 3C12 3 6 10.2 6 14.5C6 17.8 8.7 20.5 12 20.5C15.3 20.5 18 17.8 18 14.5C18 10.2 12 3 12 3Z"
                      stroke="#0077C8"
                      strokeWidth="1.75"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="bento-title">Everyday Water Resistance</h3>
                  <p className="bento-desc">
                    Built to handle daily splashes, rain, and handwashing
                    effortlessly without bulky gaskets.
                  </p>
                </div>
              </article>

              {/* 4. Precision Stopwatch & Alarm (Interactive LCD Demo) */}
              <article className="bento-card bento-span-6 reveal-tile">
                <div className="bento-top-row">
                  <span className="bento-kicker bento-kicker-lcd">
                    04 · Chronograph
                  </span>
                  <span className="bento-kicker">1/100 Sec · Hourly Chime</span>
                </div>
                <div className={`lcd-widget${ledActive ? ' is-lit' : ''}`}>
                  <span className="lcd-digits tabular-nums">
                    {formatStopwatch(swCentis)}
                  </span>
                  <div className="lcd-controls">
                    <button
                      type="button"
                      className="mini-btn"
                      onClick={() => setSwRunning((r) => !r)}
                    >
                      {swRunning ? 'Stop' : 'Start'}
                    </button>
                    <button
                      type="button"
                      className="mini-btn"
                      onClick={() => {
                        setSwRunning(false);
                        setSwCentis(0);
                      }}
                    >
                      Reset
                    </button>
                  </div>
                </div>
                <div>
                  <h3 className="bento-title">Precision Stopwatch & Alarm</h3>
                  <p className="bento-desc">
                    1/100-second digital stopwatch, daily alarm, hourly chime,
                    and auto-calendar.
                  </p>
                </div>
              </article>

              {/* 5. Classic Micro-LED Light */}
              <article className="bento-card bento-media-card bento-span-5 reveal-tile">
                <img
                  src={macroDialImg}
                  alt="Macro close-up of the Casio F-91W LCD illuminated by its iconic green side micro-LED"
                  className={`bento-img${ledActive ? ' led-boost' : ''}`}
                  referrerPolicy="no-referrer"
                />
                <div className="bento-scrim">
                  <div className="bento-kicker bento-kicker-lcd">
                    05 · Illumination
                  </div>
                  <h3 className="bento-title">Classic Micro-LED Light</h3>
                  <p className="bento-desc">
                    Iconic green side-illuminator for instant readability in the
                    dark.
                  </p>
                  <button
                    type="button"
                    className={`led-toggle-btn${ledActive ? ' is-active' : ''}`}
                    onClick={() => setLedActive((v) => !v)}
                  >
                    {ledActive ? 'Micro-LED On' : 'Test Micro-LED'}
                  </button>
                </div>
              </article>

              {/* 6. 35+ Years of Heritage */}
              <article className="bento-card bento-media-card bento-span-7 reveal-tile">
                <img
                  src="/assets/watches/f91w-heritage-steel.png"
                  alt="Vintage Casio digital timepiece resting on a warm wooden worktable alongside an open book"
                  className="bento-img"
                  referrerPolicy="no-referrer"
                />
                <div className="bento-scrim">
                  <div className="bento-kicker bento-kicker-gold">
                    06 · Heritage
                  </div>
                  <h3 className="bento-title">35+ Years of Heritage</h3>
                  <p className="bento-desc">
                    Worn by tech founders, developers, and designers worldwide
                    since 1989.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 6: Technical Specifications + Interactive Module 593 Blueprint */}
        <section id="specs" className="specs-section">
          <div className="container specs-layout">
            <div className="specs-table-wrap">
              <div className="section-kicker">
                <span>Technical Specifications</span>
                <span className="kicker-sep" aria-hidden="true">
                  ·
                </span>
                <span>Module 593</span>
              </div>
              <h2 className="section-title">Exact tolerances.</h2>
              <p className="section-sub">
                Every millimeter of the F-91W-1DG is engineered around high
                legibility, low mass, and multi-year quartz reliability.
              </p>

              <div className="specs-two-col">
                {SPEC_ROWS.map((row) => (
                  <div key={row.label} className="spec-cell">
                    <span className="spec-cell-label">{row.label}</span>
                    <span className="spec-cell-value">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="specs-blueprint-card">
              <canvas
                ref={specsCanvasRef}
                id="specs-gl-canvas"
                className="specs-canvas"
                aria-hidden="true"
              />
              <div className="blueprint-caption">
                <div>
                  <div className="blueprint-title">
                    Octagonal Resin Architecture
                  </div>
                  <div className="blueprint-sub">
                    38.2 × 35.2 × 8.5 mm · 3-Pusher Chassis
                  </div>
                </div>
                <span className="blueprint-meta">21g Total Mass</span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 7: Why Chrono91 Banner + Reviews (matches mockup quote card) */}
        <section id="reviews" className="reviews-section">
          <div className="container">
            <div className="why-banner">
              <div className="why-banner-copy">
                <div className="section-kicker">
                  <span>Why Chrono91</span>
                  <span className="kicker-sep" aria-hidden="true">
                    ·
                  </span>
                  <span>Zero Distraction</span>
                </div>
                <span className="why-quote-mark" aria-hidden="true">
                  “
                </span>
                <p className="why-banner-headline">
                  We built Chrono91 for builders who wanted an authentic,
                  distraction-free timepiece that simply works for seven years
                  straight.
                </p>
              </div>
              <div className="why-banner-media">
                <img
                  src={deskSetupImg}
                  alt="Casio F-91W resting beside a matte mechanical keyboard on a minimalist software engineer desk"
                  className="why-banner-img"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            <div className="reviews-grid">
              {REVIEWS.map((rev) => (
                <article key={rev.name} className="review-card">
                  <div>
                    <div className="review-stars" aria-label="5 out of 5 stars">
                      ★★★★★
                    </div>
                    <p className="review-quote">“{rev.quote}”</p>
                  </div>
                  <div className="review-author">
                    <div className="review-name">{rev.name}</div>
                    <div className="review-role">{rev.role}</div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 8: Edition Configurator & Direct Order */}
        <section id="order" className="order-section">
          <div className="container order-grid">
            <div className="order-preview">
              <img
                src={cutoutWatchImg}
                alt={`Configured Casio ${activeEdition.modelCode} in ${activeEdition.name}`}
                className="order-watch-img"
                data-finish={activeEdition.id}
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="order-panel">
              <div className="section-kicker">
                <span>Direct Allocation</span>
                <span className="kicker-sep" aria-hidden="true">
                  ·
                </span>
                <span>In Stock</span>
              </div>
              <h2 className="section-title">
                Casio {activeEdition.modelCode}
              </h2>
              <p className="order-price tabular-nums">
                {formatBdt(activePrice)}
              </p>

              <div className="config-group">
                <span className="config-label">Edition</span>
                <div className="option-row">
                  {EDITIONS.map((ed, idx) => (
                    <button
                      key={ed.id}
                      type="button"
                      className={`option-btn${editionIdx === idx ? ' is-active' : ''}`}
                      onClick={() => setEditionIdx(idx)}
                    >
                      <span className="dot" style={{ background: ed.dot }} />
                      <span>{ed.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">Strap Configuration</span>
                <div className="option-row">
                  {STRAP_OPTIONS.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      className={`option-btn${strap === opt.label ? ' is-active' : ''}`}
                      onClick={() => setStrap(opt.label)}
                    >
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="order-summary-list">
                <div className="order-summary-row">
                  <span className="order-summary-key">Reference</span>
                  <span className="order-summary-val">
                    {activeEdition.modelCode} · {activeEdition.accentLabel}
                  </span>
                </div>
                <div className="order-summary-row">
                  <span className="order-summary-key">Authenticity</span>
                  <span className="order-summary-val">
                    100% Genuine Module 593
                  </span>
                </div>
                <div className="order-summary-row">
                  <span className="order-summary-key">Delivery</span>
                  <span className="order-summary-val">
                    Cash on Delivery · Free over ৳3,000
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-full"
                id="add-to-bag-btn"
                onClick={() => addItemToBag(activeEdition.id, strap, activePrice)}
              >
                Add to Bag — {formatBdt(activePrice)}
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 9: FAQ Accordion */}
        <section id="faq" className="faq-section">
          <div className="container faq-layout">
            <div>
              <div className="section-kicker">
                <span>Questions</span>
                <span className="kicker-sep" aria-hidden="true">
                  ·
                </span>
                <span>Verification & Care</span>
              </div>
              <h2 className="section-title">Everything you need to know.</h2>
              <p className="section-sub">
                Clear details on genuine Module 593 verification, water
                resistance, and 7-year lithium longevity.
              </p>
            </div>

            <div className="faq-list">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className={`faq-item${isOpen ? ' is-open' : ''}`}
                  >
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                    >
                      <span>{item.q}</span>
                      <span className="faq-icon" aria-hidden="true">
                        +
                      </span>
                    </button>
                    {isOpen && <p className="faq-answer">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand">Chrono91</span>
          <span>Casio F-91W · Module 593 Quartz Digital</span>
          <span>© 2026 Chrono91. All rights reserved.</span>
        </div>
      </footer>

      {/* Slide-Over Order Bag Drawer */}
      <div
        className="drawer-backdrop"
        id="drawer-backdrop"
        hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className="bag-drawer"
        id="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!drawerOpen}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            Your Bag
          </h2>
          <button
            type="button"
            className="icon-btn"
            id="drawer-close"
            aria-label="Close bag"
            onClick={() => setDrawerOpen(false)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 256 256"
              fill="none"
              aria-hidden="true"
            >
              <line
                x1="200"
                y1="56"
                x2="56"
                y2="200"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <line
                x1="200"
                y1="200"
                x2="56"
                y2="56"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="drawer-body">
          <div className="drawer-empty" hidden={bag.length > 0}>
            <p>Your Chrono91 bag is currently empty.</p>
            <a
              href="#order"
              className="btn btn-primary btn-sm"
              onClick={() => setDrawerOpen(false)}
            >
              Choose Edition
            </a>
          </div>

          <div className="drawer-items" hidden={bag.length === 0}>
            {bag.map((item, idx) => {
              const meta =
                EDITIONS.find((e) => e.id === item.edition) ?? EDITIONS[0];
              return (
                <div
                  key={`${item.edition}-${item.strap}`}
                  className="bag-item"
                >
                  <img
                    src={cutoutWatchImg}
                    alt={`Casio ${meta.modelCode} ${meta.name}`}
                    className="bag-item-thumb watch-hero-img"
                    data-finish={item.edition}
                    referrerPolicy="no-referrer"
                  />
                  <div className="bag-item-info">
                    <div className="bag-item-name">Casio {meta.modelCode}</div>
                    <div className="bag-item-meta">
                      {meta.name} · {item.strap} ({formatBdt(item.price)})
                    </div>
                    <div className="bag-qty-row">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Decrease quantity"
                        onClick={() => updateBagQty(idx, -1)}
                      >
                        −
                      </button>
                      <span className="bag-qty">{item.qty}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Increase quantity"
                        onClick={() => updateBagQty(idx, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="drawer-footer" hidden={bag.length === 0}>
          <div className="drawer-total-row">
            <span>Subtotal</span>
            <span className="drawer-total">{formatBdt(totalPrice)}</span>
          </div>
          <p className="drawer-cod-note">
            Cash on Delivery available · 100% genuine Module 593 seal
          </p>
          <button
            type="button"
            className="btn btn-primary btn-full"
            id="checkout-btn"
            disabled={Boolean(confirmedOrderId)}
            onClick={handleCheckout}
          >
            {confirmedOrderId
              ? `Order #${confirmedOrderId} Confirmed`
              : `Confirm Order — ${formatBdt(totalPrice)}`}
          </button>
          {confirmedOrderId && (
            <div className="checkout-notice">
              Order #{confirmedOrderId} Confirmed — Preparing Shipment
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
