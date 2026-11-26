import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown, Download, Sparkles } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";

/* =========================================================
   KONSTANTA
========================================================= */

const HEX_CLIP =
  "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";
const STACK = ["Web", "Software", "API", "Database", "Application", "UI/UX"];
const EASE = [0.16, 1, 0.3, 1];

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]";

/* =========================================================
   HONEYCOMB CANVAS
   Grid heksagon yang menyala mengikuti kursor / sentuhan,
   meninggalkan jejak yang memudar. Saat idle, cahaya bergerak
   sendiri dan sesekali ada sel yang menyala acak.
========================================================= */

function Honeycomb({ reduced }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const R = 26;
    const HW = Math.sqrt(3) * R;
    const ROW = 1.5 * R;

    let w = 0,
      h = 0,
      dpr = 1,
      cols = 0,
      rows = 0,
      energy = new Float32Array(0),
      base = null,
      raf = 0,
      lastSpark = 0;
    const pointer = { x: 0, y: 0, seen: -99999 };

    const trace = (c, cx, cy, r) => {
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 180) * (60 * i - 30);
        const x = cx + r * Math.cos(a);
        const y = cy + r * Math.sin(a);
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.closePath();
    };
    const cx = (col, row) => col * HW + (row % 2 ? HW / 2 : 0) - HW / 2;
    const cy = (row) => row * ROW;

    const draw = (t, still) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(base, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const idle = t - pointer.seen > 2500;
      let px = pointer.x,
        py = pointer.y,
        gain = 1;
      if (idle) {
        px = w * (0.62 + 0.3 * Math.sin(t / 2600));
        py = h * (0.5 + 0.32 * Math.sin(t / 1900 + 1));
        gain = 0.55;
      }
      const radius = 170;

      if (!still && t - lastSpark > 650) {
        lastSpark = t;
        energy[Math.floor(Math.random() * energy.length)] = 0.9;
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const x = cx(c, r);
          const y = cy(r);
          let e = energy[i];
          if (!still) {
            const d = Math.hypot(x - px, y - py);
            const target = d < radius ? Math.pow(1 - d / radius, 2) * gain : 0;
            e = energy[i] = Math.max(e * 0.94, target);
          }
          if (e > 0.02) {
            ctx.beginPath();
            trace(ctx, x, y, R - 1.5);
            ctx.fillStyle = `rgba(245,184,0,${e * 0.3})`;
            ctx.fill();
            ctx.strokeStyle = `rgba(245,184,0,${0.15 + e * 0.7})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    };

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      cols = Math.ceil(w / HW) + 2;
      rows = Math.ceil(h / ROW) + 2;
      energy = new Float32Array(cols * rows);

      base = document.createElement("canvas");
      base.width = canvas.width;
      base.height = canvas.height;
      const b = base.getContext("2d");
      b.scale(dpr, dpr);
      b.globalAlpha = 0.08;
      b.strokeStyle = getComputedStyle(canvas.parentElement).color;
      b.lineWidth = 1;
      b.beginPath();
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) trace(b, cx(c, r), cy(r), R - 1.5);
      b.stroke();

      if (reduced) {
        for (let k = 0; k < 14; k++)
          energy[Math.floor(Math.random() * energy.length)] = 0.55;
        draw(0, true);
      }
    };

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.seen = performance.now();
    };

    const loop = (t) => {
      draw(t, false);
      raf = requestAnimationFrame(loop);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement);

    /* gambar ulang grid saat tema berganti (terang <-> gelap) */
    let themeTimer = 0;
    const onTheme = () => {
      clearTimeout(themeTimer);
      themeTimer = setTimeout(resize, 350);
    };
    const mo = new MutationObserver(onTheme);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener?.("change", onTheme);

    if (!reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onMove, { passive: true });
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      clearTimeout(themeTimer);
      mq.removeEventListener?.("change", onTheme);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{
        maskImage: "linear-gradient(to bottom, black 55%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, black 55%, transparent 100%)",
      }}
    />
  );
}

/* =========================================================
   KATA RAKSASA "PORTFOLIO" DI BELAKANG FOTO
   Pakai SVG textLength supaya selalu pas selebar container
   dan terlihat tinggi/condensed di ukuran apa pun.
   Mobile: dua baris (PORT / FOLIO). Desktop: satu baris.
========================================================= */

function GiantWord() {
  const textProps = {
    className: "display-text",
    fontWeight: 900,
    fontSize: 330,
    lengthAdjust: "spacingAndGlyphs",
  };
  return (
    <>
      {/* Satu baris (sm ke atas) */}
      <svg
        aria-hidden="true"
        viewBox="0 50 1000 260"
        preserveAspectRatio="none"
        className="hidden h-auto w-full sm:block lg:h-full"
      >
        <defs>
          <linearGradient id="word-fade-1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f5b800" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#f5b800" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#f5b800" stopOpacity="0.04" />
          </linearGradient>
        </defs>
        <text
          x="0"
          y="300"
          textLength="1000"
          fill="url(#word-fade-1)"
          {...textProps}
        >
          PORTFOLIO
        </text>
      </svg>

      {/* Dua baris (mobile) */}
      <svg
        aria-hidden="true"
        viewBox="0 20 1000 560"
        className="h-auto w-full sm:hidden"
      >
        <defs>
          <linearGradient
            id="word-fade-2"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="20"
            x2="0"
            y2="580"
          >
            <stop offset="0%" stopColor="#f5b800" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#f5b800" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#f5b800" stopOpacity="0.04" />
          </linearGradient>
        </defs>
        <text
          x="0"
          y="290"
          textLength="1000"
          fill="url(#word-fade-2)"
          {...textProps}
        >
          PORT
        </text>
        <text
          x="0"
          y="570"
          textLength="1000"
          fill="url(#word-fade-2)"
          {...textProps}
        >
          FOLIO
        </text>
      </svg>
    </>
  );
}

/* =========================================================
   HELPERS
========================================================= */

function useJakartaTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  return time;
}

/* Satu baris teks yang naik dari balik "mask" */
function RevealLine({ children, delay = 0, reduced }) {
  return (
    <span className="block overflow-hidden py-[0.06em]">
      <motion.span
        className="block"
        initial={reduced ? false : { y: "108%" }}
        animate={{ y: 0 }}
        transition={{ delay, duration: 0.95, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/* Ikon heksagon bergaris */
function HexIcon({ children }) {
  return (
    <span className="relative flex h-11 w-10 shrink-0 items-center justify-center text-[var(--accent)]">
      <svg
        aria-hidden="true"
        viewBox="0 0 866 1000"
        className="absolute inset-0 h-full w-full"
      >
        <polygon
          points="433,0 866,250 866,750 433,1000 0,750 0,250"
          fill="none"
          stroke="#f5b800"
          strokeOpacity="0.7"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {children}
    </span>
  );
}

/* =========================================================
   HOME
========================================================= */
const twStyles = `
@keyframes tw-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.tw-caret {
  display: inline-block;
  width: 2px;
  height: 1.05em;
  margin-left: 3px;
  vertical-align: -0.15em;
  background: var(--accent);
  animation: tw-blink 1s steps(1) infinite;
}
.tw-caret[data-busy="true"] { animation: none; }
@media (prefers-reduced-motion: reduce) { .tw-caret { animation: none; } }
`;

/* Efek ngetik berulang: ketik, tahan, hapus, lanjut ke kata berikutnya.
   - Berhenti saat tab tidak terlihat atau komponen di luar layar (hemat CPU)
   - Tinggi satu baris dicadangkan, jadi layout tidak bergeser
   - Pembaca layar mendapat kalimat lengkap lewat `label`
   - prefers-reduced-motion: tampil statis tanpa animasi */
 function Typewriter({
  words,
  label,
  startDelay = 1000,
  reduced = false,
  typeSpeed = 70,
  deleteSpeed = 34,
  holdFor = 1700,
}) {
  const [state, setState] = useState({ word: 0, len: 0, dir: 1 }); // dir: 1 mengetik, -1 menghapus
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const ref = useRef(null);

  const fullLabel = label ?? words.join(", ");
  const active = ready && inView && tabVisible && !reduced;

  /* Jeda awal supaya tidak bentrok dengan animasi nama */
  useEffect(() => {
    if (reduced) return;
    const id = setTimeout(() => setReady(true), startDelay);
    return () => clearTimeout(id);
  }, [reduced, startDelay]);

  useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced]);

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (!active) return;
    const full = words[state.word];
    let delay;
    let next;

    if (state.dir === 1) {
      if (state.len < full.length) {
        delay = typeSpeed * (0.7 + Math.random() * 0.8); // ritme sedikit tak beraturan
        next = { ...state, len: state.len + 1 };
      } else {
        delay = holdFor;
        next = { ...state, dir: -1 };
      }
    } else if (state.len > 0) {
      delay = deleteSpeed;
      next = { ...state, len: state.len - 1 };
    } else {
      delay = 380;
      next = { word: (state.word + 1) % words.length, len: 0, dir: 1 };
    }

    const id = setTimeout(() => setState(next), delay);
    return () => clearTimeout(id);
  }, [state, active, words, typeSpeed, deleteSpeed, holdFor]);

  if (reduced) {
    return <span>{fullLabel}</span>;
  }

  const full = words[state.word];
  const pausing =
    (state.dir === 1 && state.len === full.length) || (state.dir === -1 && state.len === 0);

  return (
    <span ref={ref} className="block min-h-[1.375em]">
      <style>{twStyles}</style>
      <span className="sr-only">{fullLabel}</span>
      <span aria-hidden="true">
        {full.slice(0, state.len)}
        <span className="tw-caret" data-busy={active && !pausing ? "true" : "false"} />
      </span>
    </span>
  );
}

export default function Home() {
  const reduced = useReducedMotion();
  const time = useJakartaTime();
  const sectionRef = useRef(null);

  const scrollToProjects = () => {
    document
      .querySelector("#projects")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  /* ---------- scroll parallax (halus) ---------- */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const textY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const photoScrollY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const wordScrollY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const gridOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  /* ---------- parallax kursor: kata dan foto bergerak berlawanan ---------- */
  const mx = useMotionValue(0);
  const spring = { stiffness: 90, damping: 18, mass: 0.7 };
  const wordX = useSpring(useTransform(mx, [-0.5, 0.5], [22, -22]), spring);
  const photoX = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), spring);

  const onStageMove = (e) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
  };
  const onStageLeave = () => mx.set(0);

  /* ---------- tombol magnetik ---------- */
  const bx = useSpring(useMotionValue(0), { stiffness: 220, damping: 15 });
  const by = useSpring(useMotionValue(0), { stiffness: 220, damping: 15 });
  const onBtnMove = (e) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    bx.set((e.clientX - (r.left + r.width / 2)) * 0.22);
    by.set((e.clientY - (r.top + r.height / 2)) * 0.3);
  };
  const onBtnLeave = () => {
    bx.set(0);
    by.set(0);
  };

  const fade = (delay) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { delay, duration: 0.7, ease: EASE },
        };

  return (
    <section
      ref={sectionRef}
      id="home"
      className="noise relative min-h-screen overflow-hidden bg-[var(--background)] text-[var(--foreground)]"
    >
      <style>{`
        @keyframes hero-marquee { to { transform: translateX(-50%); } }
        .hero-marquee-track { animation: hero-marquee 38s linear infinite; }
        .hero-marquee:hover .hero-marquee-track { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) {
          .hero-marquee-track { animation: none; }
        }

        /* Foto: semua sisi memudar halus supaya menyatu di mode terang maupun gelap.
           Di mobile, bagian bawah (jas) sudah hilang sebelum teks nama dimulai. */
        .hero-photo {
          -webkit-mask-image:
            linear-gradient(to bottom, transparent 0%, black 12%, black 50%, transparent 88%),
            linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%);
          mask-image:
            linear-gradient(to bottom, transparent 0%, black 12%, black 50%, transparent 88%),
            linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%);
          -webkit-mask-composite: source-in;
          mask-composite: intersect;
        }
        @media (min-width: 1024px) {
          /* Desktop: foto berdiri tepat di atas garis bawah (terpotong rapi),
             hanya tepi samping yang memudar tipis. */
          .hero-photo {
            -webkit-mask-image: linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%);
            mask-image: linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%);
            -webkit-mask-composite: source-over;
            mask-composite: add;
          }
        }

        /* Halo warna latar di sekitar teks: tetap terbaca di atas jas hitam
           pada mode terang, dan tidak terlihat pada mode gelap. */
        .hero-legible {
          text-shadow:
            0 0 22px var(--background),
            0 0 10px var(--background),
            0 0 4px var(--background);
        }
      `}</style>

      {/* ===== Honeycomb interaktif ===== */}
      <motion.div
        style={{ opacity: gridOpacity }}
        className="pointer-events-none absolute inset-0"
      >
        <Honeycomb reduced={reduced} />
      </motion.div>

      <div className="container-custom relative z-10 flex min-h-screen flex-col pb-5 pt-24 sm:pt-28">
        {/* ================= TOP BAR ================= */}
        <motion.div
          {...(reduced
            ? {}
            : {
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                transition: { duration: 0.6 },
              })}
          className="relative z-20 flex items-center justify-between text-xs text-[var(--muted)]"
        >
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f5b800] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#f5b800]" />
            </span>
            <span className="font-medium">Open to work</span>
          </div>

          <div className="flex items-center gap-3 font-medium tabular-nums">
            <span>Indonesia</span>
            <span className="h-px w-6 bg-[var(--border)]" />
            <span className="text-[var(--foreground)]">
              {time ? `${time} WIB` : "WIB"}
            </span>
          </div>
        </motion.div>

        {/* =====================================================
            STAGE: kata raksasa, foto, dan teks saling bertumpuk
        ===================================================== */}
        <div
          onPointerMove={onStageMove}
          onPointerLeave={onStageLeave}
          className="relative flex flex-1 flex-col justify-end pt-[92vw] sm:pt-[56vw] lg:min-h-[max(640px,calc(100svh_-_12rem))] lg:pt-0"
        >
          {/* --- Kata raksasa PORTFOLIO --- */}
          <motion.div
            style={reduced ? undefined : { x: wordX, y: wordScrollY }}
            className="pointer-events-none absolute inset-x-0 top-3 z-[1] sm:top-0 lg:h-[62%]"
          >
            <motion.div
              initial={reduced ? false : { opacity: 0, y: -24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 1, ease: EASE }}
              className="lg:h-full"
            >
              <GiantWord />
            </motion.div>
          </motion.div>

          {/* --- Foto (cutout, menimpa kata raksasa) --- */}
          <motion.div
            style={reduced ? undefined : { y: photoScrollY }}
            className="pointer-events-none absolute inset-x-0 top-[12vw] z-[2] flex h-[104vw] justify-center sm:top-[8vw] sm:h-[66vw] lg:inset-x-auto lg:bottom-0 lg:left-[27%] lg:right-[15%] lg:top-auto lg:h-full"
          >
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 1.1, ease: EASE }}
              style={reduced ? undefined : { x: photoX }}
              className="relative flex h-full justify-center"
            >
              {/* Cahaya kuning di belakang badan */}
              <div
                aria-hidden="true"
                className="absolute inset-[-20%] -z-10"
                style={{
                  background:
                    "radial-gradient(ellipse 42% 50% at 50% 38%, rgba(245,184,0,0.3), transparent 72%)",
                }}
              />
              <img
                src="/profil/bg.png"
                alt="Ahmad Nur Hidayatullah"
                fetchPriority="high"
                className="hero-photo h-full w-auto max-w-none select-none object-contain object-bottom"
                draggable={false}
              />
            </motion.div>
          </motion.div>

          {/* --- Teks kiri --- */}
          <motion.div
            style={reduced ? undefined : { y: textY }}
            className="relative z-[3] pb-8 sm:pb-10 lg:max-w-[54%] lg:pb-12"
          >
            <p className="hero-legible mb-2 text-sm font-medium text-[var(--muted)]">
              Hi, I'm
            </p>

            <h1
              className="hero-legible display-text normal-case font-black leading-[0.95] tracking-[-0.04em] text-[clamp(2.5rem,11.5vw,4.5rem)] sm:text-[clamp(4rem,10vw,6.5rem)] lg:text-[clamp(3.4rem,6.3vw,6.25rem)]"
              aria-label="Ahmad Nur Hidayatullah"
            >
              <RevealLine delay={0.1} reduced={reduced}>
                Ahmad Nur
              </RevealLine>
              <RevealLine delay={0.22} reduced={reduced}>
                Hidayatullah
              </RevealLine>
            </h1>

            <motion.div {...fade(0.6)} className="mt-6 max-w-[34ch]">
              <h2 className="hero-legible text-[1.65rem] font-bold leading-tight tracking-[-0.02em] text-[var(--accent)] sm:text-3xl lg:text-4xl">
    <Typewriter
      words={["Programmer", "Application developer", "Web developer"]}
      label="Programmer, application developer and web developer."
      startDelay={1100}
      reduced={reduced}
    />
  </h2>
              {/* <p className="hero-legible mt-3 text-[15px] leading-7 text-[var(--muted)]">
                Fresh IT graduate who builds functional, responsive and
                easy-to-use digital products, from the database to the
                interface.
              </p> */}
            </motion.div>

            <motion.div
              {...fade(0.75)}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <motion.button
                onClick={scrollToProjects}
                onPointerMove={onBtnMove}
                onPointerLeave={onBtnLeave}
                style={{ x: bx, y: by }}
                whileTap={{ scale: 0.97 }}
                className={`group flex items-center gap-4 bg-[#f5b800] px-6 py-4 text-sm font-extrabold text-[#0b0b0b] transition-[background-color,box-shadow] duration-300 hover:bg-[#ffd447] hover:shadow-[5px_5px_0_var(--foreground)] ${focusRing}`}
              >
                View my projects
                <ArrowDown
                  size={17}
                  strokeWidth={2.5}
                  className="transition-transform duration-300 group-hover:translate-y-1"
                />
              </motion.button>

              <a
                href="/cv/AhmadNurHidayatullah-Programmer.pdf"
                download
                className={`group flex items-center gap-3 border border-[var(--border)] px-6 py-4 text-sm font-semibold text-[var(--foreground)] transition-colors duration-300 hover:border-[#f5b800] hover:text-[var(--accent)] ${focusRing}`}
              >
                Download CV
                <Download
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-y-0.5"
                />
              </a>

              <div className="ml-1 flex items-center gap-1">
                {[
                  {
                    href: "https://github.com/AhmadNurHidayatullah",
                    label: "GitHub",
                    Icon: FaGithub,
                  },
                  {
                    href: "https://www.linkedin.com/in/ahmad-nurhidayatullah-853502341",
                    label: "LinkedIn",
                    Icon: FaLinkedin,
                  },
                ].map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className={`flex h-12 w-12 items-center justify-center text-[var(--muted)] transition-colors hover:bg-[#f5b800] hover:text-[#0b0b0b] ${focusRing}`}
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* --- Tagline kanan (desktop) --- */}
          <motion.div
            {...fade(1)}
            className="absolute right-0 top-[36%] z-[3] hidden max-w-[190px] items-center gap-3 lg:flex"
          >
            <HexIcon>
              <Sparkles size={15} />
            </HexIcon>
            <p className="text-sm leading-snug text-[var(--muted)]">
              Building functional products people enjoy using.
            </p>
          </motion.div>

          {/* --- Daftar keahlian kanan (desktop) --- */}
          <motion.ul
            {...fade(1.1)}
            className="absolute bottom-6 right-0 z-[3] hidden w-44 lg:block"
          >
            {STACK.map((item) => (
              <li
                key={item}
                className="group flex items-center gap-3 border-t border-[var(--border)] py-2.5 text-sm font-semibold text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
              >
                <span
                  className="h-2.5 w-2.5 bg-[#f5b800] transition-transform duration-300 group-hover:scale-150"
                  style={{ clipPath: HEX_CLIP }}
                />
                {item}
              </li>
            ))}
          </motion.ul>

          {/* --- Kartu yang bisa digeser --- */}
          {/* <motion.div
            drag
            dragSnapToOrigin
            dragElastic={0.3}
            whileDrag={{ scale: 1.05, rotate: -2 }}
            whileHover={{ y: -3 }}
            title="Drag me"
            className="absolute right-3 top-[58vw] z-[4] w-48 cursor-grab border border-[var(--border)] bg-[var(--card)] p-4 shadow-[6px_6px_0_var(--accent)] active:cursor-grabbing sm:right-8 sm:top-[30vw] lg:bottom-[10%] lg:right-[19%] lg:top-auto"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--muted-dark)]">
                Currently learning
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#f5b800]" />
            </div>
            <div className="mt-3 flex items-center gap-2 text-sm font-bold text-[var(--foreground)]">
              <span>React</span>
              <span className="text-[var(--muted-dark)]">/</span>
              <span>Next.js</span>
            </div>
          </motion.div> */}
        </div>

        {/* ================= BOTTOM ================= */}
        <motion.div
          {...(reduced
            ? {}
            : {
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                transition: { delay: 1, duration: 0.7 },
              })}
          className="relative z-20 flex items-center gap-5 border-t border-[var(--border)] pt-4"
        >
          <button
            onClick={scrollToProjects}
            aria-label="Scroll to projects"
            className={`group flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--border)] transition-colors hover:border-[var(--accent)] ${focusRing}`}
          >
            <ArrowDown
              size={15}
              className="text-[var(--accent)] transition-transform group-hover:translate-y-0.5"
            />
          </button>

          <span className="hidden text-xs font-medium text-[var(--muted)] lg:inline">
            Scroll to see projects
          </span>

          {/* Marquee: hanya di layar kecil (di desktop sudah ada daftar kanan) */}
          <div
            className="hero-marquee relative min-w-0 flex-1 overflow-hidden lg:hidden"
            style={{
              maskImage:
                "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
            }}
          >
            <div className="hero-marquee-track flex w-max items-center">
              {[0, 1].map((copy) => (
                <ul
                  key={copy}
                  aria-hidden={copy === 1}
                  className="flex shrink-0 items-center gap-8 pr-8"
                >
                  {[...STACK, ...STACK].map((item, i) => (
                    <li
                      key={`${copy}-${i}`}
                      className="flex items-center gap-3 text-sm font-semibold text-[var(--muted)]"
                    >
                      <span
                        className="h-2.5 w-2.5 bg-[#f5b800]"
                        style={{ clipPath: HEX_CLIP }}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}