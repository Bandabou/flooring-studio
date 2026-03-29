"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useInView } from "framer-motion";

// ─── TYPES ────────────────────────────────────────────────────────────────────

interface GalleryImg {
  src: string;
  alt: string;
  tall?: boolean;
}

// ─── DATA ─────────────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { label: "Home", id: "home" },
  { label: "Over ons", id: "over-ons" },
  { label: "Diensten", id: "diensten" },
  { label: "Galerij", id: "galerij" },
  { label: "Contact", id: "contact" },
];

const STATS = [
  { value: 200, suffix: "+", label: "Projecten voltooid" },
  { value: 5, suffix: "★", label: "Gemiddelde beoordeling" },
  { value: 10, suffix: "+", label: "Jaar ervaring" },
];

const SERVICES = [
  {
    title: "Vloerinstallatie",
    desc: "Hoogwaardige laminaat- en PVC-vloeren met perfecte afwerking, zodat uw vloer er jarenlang mooi uitziet.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="12" width="26" height="4" />
        <rect x="3" y="18" width="26" height="4" />
        <rect x="3" y="6" width="26" height="4" />
        <line x1="9" y1="6" x2="9" y2="26" />
        <line x1="16" y1="6" x2="16" y2="26" />
        <line x1="23" y1="6" x2="23" y2="26" />
      </svg>
    ),
  },
  {
    title: "Traprenovatie",
    desc: "Geef je trap een nieuwe look met PVC of laminaat. Slijtvast, makkelijk in onderhoud en in diverse designs.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="4,26 4,20 10,20 10,14 16,14 16,8 22,8 22,4 28,4" />
        <polyline points="4,26 28,26 28,4" />
      </svg>
    ),
  },
  {
    title: "Egaliseren",
    desc: "Een goede basis is essentieel. Wij egaliseren de ondergrond vakkundig zodat uw vloer perfect vlak ligt.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="4" y1="16" x2="28" y2="16" />
        <line x1="4" y1="22" x2="28" y2="22" />
        <rect x="8" y="8" width="16" height="6" rx="1" />
        <line x1="16" y1="8" x2="16" y2="4" />
      </svg>
    ),
  },
];

const GALLERY: GalleryImg[] = [
  { src: "https://images.unsplash.com/photo-1691010740417-9a2b68b9a953?auto=format&fit=crop&w=600&h=400", alt: "Laminaatvloer installatie" },
  { src: "https://images.unsplash.com/photo-1663145113135-cd13616d10d3?auto=format&fit=crop&w=600&h=800", alt: "PVC vloer woonkamer", tall: true },
  { src: "https://images.unsplash.com/photo-1683299604786-72386a4702f3?auto=format&fit=crop&w=600&h=600", alt: "Vloer afwerking detail" },
  { src: "https://images.unsplash.com/photo-1582483730092-2f066a986d7d?auto=format&fit=crop&w=600&h=400", alt: "Traprenovatie laminaat" },
];

const REVIEWS = [
  {
    stars: "★★★★★",
    quote: "Uitstekend vakmanschap en oog voor detail. Het team was professioneel en de installatie verliep vlekkeloos. Absoluut aan te raden!",
    name: "Jennifer M.",
  },
  {
    stars: "★★★★★",
    quote: "Uitstekende service van begin tot eind. Onze nieuwe vloer ziet er prachtig uit en de communicatie was helder. Zeer tevreden!",
    name: "David L.",
  },
  {
    stars: "★★★★★",
    quote: "De kwaliteit van het werk is uitzonderlijk. Ze hebben met grote zorg elk detail afgewerkt en waren eerder klaar dan gepland. Wij komen zeker terug!",
    name: "Maria K.",
  },
  {
    stars: "★★★★★",
    quote: "Professioneel team, prachtig resultaat. Ons huis ziet er compleet anders uit. We hadden niet gelukkiger kunnen zijn met de uitkomst.",
    name: "Robert T.",
  },
  {
    stars: "★★★★★",
    quote: "Van adviesgesprek tot oplevering, alles werd perfect verzorgd. De aandacht voor detail is opmerkelijk. Van harte aanbevolen!",
    name: "Anna S.",
  },
];

// ─── ANIMATION HELPERS ────────────────────────────────────────────────────────

const luxEase = [0.22, 1, 0.36, 1] as const;
const sharpEase = [0.76, 0, 0.24, 1] as const;

const revealUp = {
  hidden: { opacity: 0, y: 60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: luxEase },
  },
};

// ─── HOOKS ────────────────────────────────────────────────────────────────────

function useScrolled(threshold = 80) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > threshold);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, [threshold]);
  return scrolled;
}

function useCounter(target: number, active: boolean, duration = 1800) {
  const [count, setCount] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    if (!active || started.current) return;
    started.current = true;
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setCount(Math.floor((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [active, target, duration]);
  return count;
}

// ─── LOADING OVERLAY ──────────────────────────────────────────────────────────

function LoadingOverlay({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2000);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center"
      style={{ backgroundColor: "#1C1917" }}
      initial={{ y: 0 }}
      exit={{ y: "-100%", transition: { duration: 0.8, ease: sharpEase } }}
    >
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="block text-white text-2xl tracking-[0.2em] uppercase mb-4"
        style={{ fontFamily: "var(--font-cormorant)", fontWeight: 300 }}
      >
        Flooring Studio
      </motion.span>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: 80 }}
        transition={{ delay: 0.5, duration: 0.6, ease: "easeOut" }}
        className="h-px"
        style={{ backgroundColor: "#92694A" }}
      />
    </motion.div>
  );
}

// ─── STAT ITEM ────────────────────────────────────────────────────────────────

function StatItem({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const count = useCounter(value, inView);
  return (
    <div ref={ref} className="text-center px-10 py-4">
      <div
        className="text-6xl font-light mb-1 leading-none"
        style={{ fontFamily: "var(--font-cormorant)", color: "#fff" }}
      >
        {count}{suffix}
      </div>
      <div
        className="text-xs uppercase tracking-[0.12em] mt-2"
        style={{ fontFamily: "var(--font-dm)", color: "rgba(255,255,255,0.6)" }}
      >
        {label}
      </div>
    </div>
  );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────

function Navbar() {
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);

  const go = useCallback((id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{
        backgroundColor: scrolled ? "rgba(250,250,248,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: scrolled ? "1px solid #E7E0D8" : "none",
      }}
    >
      <div className="max-w-7xl mx-auto px-8 py-5 flex items-center justify-between">
        <button
          onClick={() => go("home")}
          className="tracking-[0.1em] uppercase transition-colors cursor-pointer"
          style={{
            fontFamily: "var(--font-cormorant)",
            fontWeight: 400,
            fontSize: "1.4rem",
            color: scrolled ? "#1C1917" : "#fff",
          }}
        >
          Flooring Studio
        </button>

        <ul className="hidden md:flex items-center gap-10">
          {NAV_LINKS.map((l) => (
            <li key={l.id}>
              <button
                onClick={() => go(l.id)}
                className="nav-link text-[0.8rem] tracking-[0.15em] uppercase transition-colors cursor-pointer"
                style={{
                  fontFamily: "var(--font-dm)",
                  fontWeight: 400,
                  color: scrolled ? "#1C1917" : "rgba(255,255,255,0.88)",
                }}
              >
                {l.label}
              </button>
            </li>
          ))}
          <li>
            <button
              onClick={() => go("contact")}
              className="relative text-[0.78rem] tracking-[0.12em] uppercase px-5 py-2.5 border cursor-pointer overflow-hidden group/cta"
              style={{
                fontFamily: "var(--font-dm)",
                borderColor: scrolled ? "#92694A" : "rgba(255,255,255,0.6)",
                color: scrolled ? "#92694A" : "rgba(255,255,255,0.88)",
                borderRadius: 0,
                transition: "color 0.35s ease, border-color 0.35s ease",
              }}
            >
              {/* fill layer */}
              <span
                className="absolute inset-0 translate-y-full group-hover/cta:translate-y-0 transition-transform duration-350 ease-in-out"
                style={{ backgroundColor: "#92694A" }}
              />
              {/* text layer — stays on top */}
              <span className="relative z-10 group-hover/cta:text-white transition-colors duration-350">
                Offerte aanvragen
              </span>
            </button>
          </li>
        </ul>

        <button
          className="md:hidden flex flex-col gap-[5px] p-2 cursor-pointer"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="block w-6 h-px transition-all duration-300 origin-center"
              style={{
                backgroundColor: scrolled ? "#1C1917" : "#fff",
                transform:
                  i === 0 && open ? "translateY(6px) rotate(45deg)"
                  : i === 2 && open ? "translateY(-6px) rotate(-45deg)"
                  : "none",
                opacity: i === 1 && open ? 0 : 1,
              }}
            />
          ))}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="md:hidden overflow-hidden"
            style={{ backgroundColor: "rgba(250,250,248,0.97)", borderTop: "1px solid #E7E0D8" }}
          >
            <ul className="flex flex-col px-8 py-6 gap-5">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <button
                    onClick={() => go(l.id)}
                    className="text-sm tracking-[0.12em] uppercase"
                    style={{ fontFamily: "var(--font-dm)", color: "#1C1917" }}
                  >
                    {l.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={() => go("contact")}
                  className="mt-2 px-5 py-3 text-sm tracking-[0.1em] uppercase text-white"
                  style={{ backgroundColor: "#92694A", fontFamily: "var(--font-dm)", borderRadius: 0 }}
                >
                  Offerte aanvragen
                </button>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

// ─── HERO ─────────────────────────────────────────────────────────────────────

function Hero() {
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const lineReveal = (delay: number) => ({
    hidden: { clipPath: "inset(0 100% 0 0)" },
    visible: {
      clipPath: "inset(0 0% 0 0)",
      transition: { duration: 1.1, delay, ease: luxEase },
    },
  });

  return (
    <section id="home" className="relative h-screen flex items-center overflow-hidden">
      <Image
        src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1600&h=900"
        alt="Premium vloerinstallatie"
        fill priority
        className="object-cover"
        sizes="100vw"
      />
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(to bottom, rgba(28,25,23,0.55), rgba(28,25,23,0.2))" }}
      />

      <div className="relative z-10 px-8 md:px-16 max-w-7xl mx-auto w-full">
        <div className="overflow-hidden">
          <motion.h1
            variants={lineReveal(0.2)}
            initial="hidden"
            animate="visible"
            className="text-white leading-[0.92] block"
            style={{
              fontFamily: "var(--font-cormorant)",
              fontWeight: 300,
              fontSize: "clamp(4rem, 9vw, 9rem)",
              letterSpacing: "0.01em",
            }}
          >
            Vakmanschap
          </motion.h1>
        </div>
        <div className="overflow-hidden mb-8">
          <motion.h1
            variants={lineReveal(0.45)}
            initial="hidden"
            animate="visible"
            className="text-white leading-[0.92] block"
            style={{
              fontFamily: "var(--font-cormorant)",
              fontWeight: 300,
              fontSize: "clamp(4rem, 9vw, 9rem)",
              letterSpacing: "0.01em",
            }}
          >
            in elke plank.
          </motion.h1>
        </div>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1, duration: 0.5, ease: "easeOut" }}
          className="mb-7 origin-left"
          style={{ width: 60, height: 1, backgroundColor: "#92694A" }}
        />

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.7, ease: luxEase }}
          className="text-white/80 mb-10 leading-relaxed"
          style={{ fontFamily: "var(--font-dm)", fontWeight: 300, fontSize: "1rem", maxWidth: 480 }}
        >
          Betrouwbaarheid en kwaliteit voor particuliere en zakelijke klanten. Premium vloeren, vakkundig gelegd.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.25, duration: 0.7, ease: luxEase }}
          className="flex flex-wrap gap-4"
        >
          <motion.button
            onClick={() => go("contact")}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="px-10 py-4 text-sm tracking-[0.1em] uppercase text-white transition-colors hover:bg-[#7A5640] cursor-pointer"
            style={{ fontFamily: "var(--font-dm)", backgroundColor: "#92694A", borderRadius: 0 }}
          >
            Vraag een offerte aan
          </motion.button>
          <motion.button
            onClick={() => go("galerij")}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="px-10 py-4 text-sm tracking-[0.1em] uppercase text-white border border-white/60 transition-colors hover:bg-white/10 cursor-pointer"
            style={{ fontFamily: "var(--font-dm)", borderRadius: 0 }}
          >
            Bekijk ons werk
          </motion.button>
        </motion.div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bounce-y">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" strokeLinecap="round">
          <polyline points="4,7 10,13 16,7" />
        </svg>
      </div>
    </section>
  );
}

// ─── STATS BAR ────────────────────────────────────────────────────────────────

function StatsBar() {
  return (
    <section style={{ backgroundColor: "#92694A" }} className="py-14">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-around gap-8 sm:gap-0 divide-y sm:divide-y-0 sm:divide-x divide-white/20">
        {STATS.map((s) => (
          <StatItem key={s.label} value={s.value} suffix={s.suffix} label={s.label} />
        ))}
      </div>
    </section>
  );
}

// ─── OVER ONS ─────────────────────────────────────────────────────────────────

function OverOns() {
  return (
    <section id="over-ons" className="py-28 px-8" style={{ backgroundColor: "#FAFAF8" }}>
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
        <motion.div
          variants={revealUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="relative"
        >
          
          <div className="relative z-10">
            <p
              className="text-xs uppercase tracking-[0.18em] mb-4"
              style={{ fontFamily: "var(--font-dm)", color: "#92694A" }}
            >
              Over ons
            </p>
            <h2
              className="mb-8 leading-tight"
              style={{
                fontFamily: "var(--font-cormorant)",
                fontWeight: 300,
                fontSize: "clamp(2.5rem, 5vw, 5rem)",
                letterSpacing: "0.02em",
                color: "#1C1917",
              }}
            >
              Over ons
            </h2>
            <p
              className="text-[0.95rem] leading-relaxed"
              style={{
                fontFamily: "var(--font-dm)",
                color: "#78716C",
                borderLeft: "2px solid #92694A",
                paddingLeft: "1.5rem",
              }}
            >
              Wij zijn dé specialist in het leggen van laminaat en PVC-vloeren.
              Met oog voor detail en een strakke afwerking zorgen we voor een vloer die er jarenlang mooi uitziet.
              Van plinten tot traprenovatie – wij regelen het vakkundig en zonder gedoe.
              Persoonlijk, professioneel en altijd met topservice.
            </p>
          </div>
        </motion.div>

        <motion.div
          variants={revealUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, delay: 0.2, ease: luxEase }}
          className="relative overflow-hidden"
          style={{ height: 460 }}
        >
          <Image
            src="https://images.unsplash.com/photo-1582483730092-2f066a986d7d?auto=format&fit=crop&w=800&h=600"
            alt="Professionele vloerinstallatie"
            fill
            className="object-cover"
            style={{ filter: "sepia(15%)" }}
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </motion.div>
      </div>
    </section>
  );
}

// ─── DIENSTEN ─────────────────────────────────────────────────────────────────

function Diensten() {
  return (
    <section id="diensten" className="py-28 px-8" style={{ backgroundColor: "#F2EDE8" }}>
      <div className="max-w-6xl mx-auto">
        <motion.div
          variants={revealUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="relative mb-20"
        >
          
          <div className="relative z-10">
            <p
              className="text-xs uppercase tracking-[0.18em] mb-4"
              style={{ fontFamily: "var(--font-dm)", color: "#92694A" }}
            >
              Wat wij doen
            </p>
            <h2
              className="leading-tight"
              style={{
                fontFamily: "var(--font-cormorant)",
                fontWeight: 300,
                fontSize: "clamp(2.5rem, 5vw, 5rem)",
                letterSpacing: "0.02em",
                color: "#1C1917",
              }}
            >
              Onze Diensten
            </h2>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-px" style={{ backgroundColor: "#E7E0D8" }}>
          {SERVICES.map((s, i) => (
            <motion.div
              key={s.title}
              variants={revealUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: i * 0.15, ease: luxEase }}
              className="group relative p-10 transition-shadow duration-300 hover:shadow-xl cursor-default"
              style={{ backgroundColor: "#fff" }}
            >
              <div
                className="absolute top-0 left-0 right-0 h-[3px] transition-transform duration-300 scale-x-0 group-hover:scale-x-100 origin-left"
                style={{ backgroundColor: "#92694A" }}
              />
              <div className="mb-7" style={{ color: "#92694A" }}>
                {s.icon}
              </div>
              <h3
                className="mb-3"
                style={{
                  fontFamily: "var(--font-cormorant)",
                  fontWeight: 300,
                  fontSize: "1.5rem",
                  letterSpacing: "0.02em",
                  color: "#1C1917",
                }}
              >
                {s.title}
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ fontFamily: "var(--font-dm)", color: "#78716C" }}
              >
                {s.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── GALERIJ ──────────────────────────────────────────────────────────────────

function GalleryItem({ img, onClick, delay = 0 }: { img: GalleryImg; onClick: () => void; delay?: number }) {
  return (
    <motion.div
      variants={revealUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      transition={{ duration: 0.9, delay, ease: luxEase }}
      className="group relative overflow-hidden cursor-pointer h-full"
      onClick={onClick}
    >
      <Image
        src={img.src}
        alt={img.alt}
        fill
        className="object-cover transition-all duration-500 group-hover:scale-[1.04] group-hover:[filter:grayscale(0%)]"
        style={{ filter: "grayscale(20%)" }}
        sizes="(max-width: 768px) 100vw, 50vw"
      />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-all duration-400 flex items-center justify-center">
        <span
          className="text-white text-xs tracking-[0.2em] uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ fontFamily: "var(--font-dm)" }}
        >
          Bekijk
        </span>
      </div>
    </motion.div>
  );
}

function Galerij() {
  const [lightbox, setLightbox] = useState<GalleryImg | null>(null);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => e.key === "Escape" && setLightbox(null);
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);

  return (
    <section id="galerij" className="py-28 px-8" style={{ backgroundColor: "#FAFAF8" }}>
      <div className="max-w-6xl mx-auto">
        <motion.div
          variants={revealUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="relative mb-20"
        >
          
          <div className="relative z-10">
            <p className="text-xs uppercase tracking-[0.18em] mb-4" style={{ fontFamily: "var(--font-dm)", color: "#92694A" }}>
              Ons portfolio
            </p>
            <h2
              className="leading-tight"
              style={{
                fontFamily: "var(--font-cormorant)",
                fontWeight: 300,
                fontSize: "clamp(2.5rem, 5vw, 5rem)",
                letterSpacing: "0.02em",
                color: "#1C1917",
              }}
            >
              Ons Werk
            </h2>
          </div>
        </motion.div>

        {/* Asymmetric grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Large left — tall image spanning 2 rows */}
          <div className="relative md:row-span-2" style={{ minHeight: 500 }}>
            <GalleryItem img={GALLERY[1]} onClick={() => setLightbox(GALLERY[1])} delay={0} />
          </div>
          {/* Top right */}
          <div className="relative" style={{ minHeight: 240 }}>
            <GalleryItem img={GALLERY[0]} onClick={() => setLightbox(GALLERY[0])} delay={0.15} />
          </div>
          {/* Bottom right */}
          <div className="relative" style={{ minHeight: 240 }}>
            <GalleryItem img={GALLERY[2]} onClick={() => setLightbox(GALLERY[2])} delay={0.3} />
          </div>
          {/* Full-width bottom */}
          <div className="relative md:col-span-2" style={{ minHeight: 280 }}>
            <GalleryItem img={GALLERY[3]} onClick={() => setLightbox(GALLERY[3])} delay={0.45} />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] bg-black/92 flex items-center justify-center p-6"
            onClick={() => setLightbox(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative max-w-4xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={lightbox.src}
                alt={lightbox.alt}
                width={1200}
                height={900}
                className="object-contain w-full h-auto max-h-[85vh]"
              />
              <button
                onClick={() => setLightbox(null)}
                className="absolute top-3 right-3 w-9 h-9 bg-black/60 text-white flex items-center justify-center text-lg hover:bg-black/80 transition-colors cursor-pointer"
              >
                ×
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

// ─── REVIEWS (MARQUEE) ────────────────────────────────────────────────────────

function ReviewCard({ r }: { r: typeof REVIEWS[0] }) {
  return (
    <div className="flex-shrink-0 w-80 mx-4 p-8" style={{ backgroundColor: "#2A2520" }}>
      <div className="text-sm tracking-widest mb-5" style={{ color: "#92694A" }}>
        {r.stars}
      </div>
      <p
        className="mb-5 leading-relaxed italic"
        style={{ fontFamily: "var(--font-cormorant)", fontWeight: 300, fontSize: "1.1rem", color: "rgba(255,255,255,0.85)" }}
      >
        &ldquo;{r.quote}&rdquo;
      </p>
      <p
        className="text-xs tracking-[0.1em] uppercase"
        style={{ fontFamily: "var(--font-dm)", color: "rgba(255,255,255,0.45)" }}
      >
        {r.name}
      </p>
    </div>
  );
}

function Reviews() {
  const doubled = [...REVIEWS, ...REVIEWS, ...REVIEWS, ...REVIEWS];
  return (
    <section className="py-28 overflow-hidden" style={{ backgroundColor: "#1C1917" }}>
      <div className="max-w-6xl mx-auto px-8 mb-16">
        <motion.div variants={revealUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <p className="text-xs uppercase tracking-[0.18em] mb-4" style={{ fontFamily: "var(--font-dm)", color: "#92694A" }}>
            Klantervaring
          </p>
          <h2
            className="text-white leading-tight"
            style={{
              fontFamily: "var(--font-cormorant)",
              fontWeight: 300,
              fontSize: "clamp(2.5rem, 5vw, 5rem)",
              letterSpacing: "0.02em",
            }}
          >
            Wat Onze Klanten Zeggen
          </h2>
        </motion.div>
      </div>

      <div className="marquee-track mb-4 overflow-hidden">
        <div className="flex marquee-left" style={{ width: "max-content" }}>
          {doubled.map((r, i) => <ReviewCard key={i} r={r} />)}
        </div>
      </div>
      <div className="marquee-track overflow-hidden">
        <div className="flex marquee-right" style={{ width: "max-content" }}>
          {[...doubled].reverse().map((r, i) => <ReviewCard key={i} r={r} />)}
        </div>
      </div>
    </section>
  );
}

// ─── CONTACT ──────────────────────────────────────────────────────────────────

function Contact() {
  const [form, setForm] = useState({ naam: "", email: "", bericht: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Bedankt! We nemen zo snel mogelijk contact met je op.");
    setForm({ naam: "", email: "", bericht: "" });
  };

  const inputBase: React.CSSProperties = {
    fontFamily: "var(--font-dm)",
    fontSize: "0.9rem",
    color: "#1C1917",
    backgroundColor: "transparent",
    borderBottom: "1px solid #E7E0D8",
    outline: "none",
    width: "100%",
    paddingBottom: "0.75rem",
    paddingTop: "0.25rem",
    transition: "border-color 0.2s",
  };

  const onFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderBottomColor = "#92694A";
  };
  const onBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderBottomColor = "#E7E0D8";
  };

  return (
    <section id="contact" className="py-28 px-8" style={{ backgroundColor: "#FAFAF8" }}>
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-start">
        <motion.div
          variants={revealUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="relative"
        >
          
          <div className="relative z-10">
            <p className="text-xs uppercase tracking-[0.18em] mb-4" style={{ fontFamily: "var(--font-dm)", color: "#92694A" }}>
              Neem contact op
            </p>
            <h2
              className="mb-10 leading-tight"
              style={{
                fontFamily: "var(--font-cormorant)",
                fontWeight: 300,
                fontSize: "clamp(2rem, 4vw, 4rem)",
                letterSpacing: "0.02em",
                color: "#1C1917",
              }}
            >
              Laten we iets moois maken.
            </h2>
            <div className="space-y-5" style={{ borderLeft: "2px solid #92694A", paddingLeft: "1.5rem" }}>
              <a
                href="tel:+31612345678"
                className="flex items-center gap-3 text-sm hover:opacity-70 transition-opacity"
                style={{ fontFamily: "var(--font-dm)", color: "#1C1917" }}
              >
                <span>📞</span> +31 6 12345678
              </a>
              <a
                href="mailto:info@flooringstudio.com"
                className="flex items-center gap-3 text-sm hover:opacity-70 transition-opacity"
                style={{ fontFamily: "var(--font-dm)", color: "#1C1917" }}
              >
                <span>✉️</span> info@flooringstudio.com
              </a>
            </div>
          </div>
        </motion.div>

        <motion.form
          variants={revealUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.2, ease: luxEase }}
          onSubmit={handleSubmit}
          className="space-y-8 pt-4"
        >
          {(["naam", "email"] as const).map((field) => (
            <div key={field}>
              <label
                htmlFor={field}
                className="block text-[0.7rem] uppercase tracking-[0.15em] mb-2"
                style={{ fontFamily: "var(--font-dm)", color: "#78716C" }}
              >
                {field === "naam" ? "Naam" : "E-mail"}
              </label>
              <input
                id={field}
                type={field === "email" ? "email" : "text"}
                required
                placeholder={field === "naam" ? "Je naam" : "je@email.nl"}
                value={form[field]}
                onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                style={inputBase}
                onFocus={onFocus}
                onBlur={onBlur}
              />
            </div>
          ))}
          <div>
            <label
              htmlFor="bericht"
              className="block text-[0.7rem] uppercase tracking-[0.15em] mb-2"
              style={{ fontFamily: "var(--font-dm)", color: "#78716C" }}
            >
              Bericht
            </label>
            <textarea
              id="bericht"
              rows={5}
              required
              placeholder="Vertel ons over uw project..."
              value={form.bericht}
              onChange={(e) => setForm((f) => ({ ...f, bericht: e.target.value }))}
              style={{ ...inputBase, resize: "none" }}
              onFocus={onFocus}
              onBlur={onBlur}
            />
          </div>
          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-4 text-sm tracking-[0.12em] uppercase text-white transition-colors hover:bg-[#7A5640] cursor-pointer"
            style={{ fontFamily: "var(--font-dm)", backgroundColor: "#92694A", borderRadius: 0 }}
          >
            Verstuur
          </motion.button>
        </motion.form>
      </div>
    </section>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="py-16 px-8" style={{ backgroundColor: "#1C1917" }}>
      <div className="max-w-6xl mx-auto flex flex-col items-center text-center gap-3">
        <h2
          className="text-white"
          style={{ fontFamily: "var(--font-cormorant)", fontWeight: 300, fontSize: "2.5rem", letterSpacing: "0.06em" }}
        >
          Flooring Studio
        </h2>
        <p
          className="italic"
          style={{ fontFamily: "var(--font-cormorant)", fontWeight: 300, fontSize: "1rem", color: "rgba(255,255,255,0.4)" }}
        >
          Vakmanschap in elke plank.
        </p>
        <div className="mt-6 pt-6 w-full" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <p
            className="text-xs tracking-[0.1em]"
            style={{ fontFamily: "var(--font-dm)", color: "rgba(255,255,255,0.3)" }}
          >
            © 2025 Flooring Studio
          </p>
        </div>
      </div>
    </footer>
  );
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────

export default function Page() {
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (sessionStorage.getItem("hasLoaded")) {
      setLoading(false);
    }
  }, []);

  const handleDone = useCallback(() => {
    sessionStorage.setItem("hasLoaded", "1");
    setLoading(false);
  }, []);

  if (!mounted) return null;

  return (
    <>
      <AnimatePresence>
        {loading && <LoadingOverlay onDone={handleDone} />}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: loading ? 0 : 1 }}
        transition={{ duration: 0.5 }}
      >
        <Navbar />
        <main>
          <Hero />
          <StatsBar />
          <OverOns />
          <Diensten />
          <Galerij />
          <Reviews />
          <Contact />
        </main>
        <Footer />
      </motion.div>
    </>
  );
}
