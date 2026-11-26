import { memo, useEffect, useRef, useState } from "react";
import {
  LazyMotion,
  domAnimation,
  m,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown, Download, Sparkles } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";

/* =========================================================
   KONSTANTA (semua di luar komponen supaya referensinya stabil
   dan tidak dibuat ulang di setiap render)
========================================================= */

const HEX_CLIP =
  "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";
const STACK = ["Web", "Software", "API", "Database", "Application", "UI/UX"];
const MARQUEE_ITEMS = [...STACK, ...STACK];
const WORDS = ["Programmer", "Application developer", "Web developer"];

const SOCIALS = [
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
];

/* Foto. Setelah file WebP/AVIF dibuat, isi path-nya di sini
   (contoh: "/profil/bg.webp"). Biarkan "" kalau belum ada. */
const PHOTO = {
  png: "/profil/bg.png",
  webp: "",
  avif: "",
};

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]";

/* =========================================================
   GATE ANIMASI AWAL
   Animasi masuk, canvas, dan typewriter baru mulai setelah font
   dan foto selesai di-decode. Sebelumnya semuanya jalan bersamaan
   dengan download/decode foto dan font, sehingga frame animasi
   awal patah-patah. Fallback 1.8 detik supaya tidak pernah macet.
========================================================= */

const HERO_EVENT = "hero-ready";
const heroIsReady = () =>
  !!document.getElementById("home")?.classList.contains("hero-ready");

function whenHeroReady(cb, extra = 0) {
  let timer = 0;
  let fired = false;
  const fire = () => {
    if (fired) return;
    fired = true;
    window.removeEventListener(HERO_EVENT, fire);
    timer = setTimeout(cb, extra);
  };
  if (heroIsReady()) fire();
  else window.addEventListener(HERO_EVENT, fire);
  const fallback = setTimeout(fire, 3000);
  return () => {
    fired = true;
    window.removeEventListener(HERO_EVENT, fire);
    clearTimeout(timer);
    clearTimeout(fallback);
  };
}

/* delay / durasi animasi CSS lewat custom property */
const A = (d = 0, t) =>
  t ? { "--d": `${d}s`, "--t": `${t}s` } : { "--d": `${d}s` };

/* =========================================================
   HONEYCOMB CANVAS
   Perubahan performa (tampilan sama):
   - Grid statis digambar SEKALI di canvas sendiri, bukan drawImage
     di setiap frame.
   - Fade bawah ditanam ke canvas (destination-in), bukan CSS mask
     yang harus dikomposit ulang setiap frame.
   - Loop berhenti saat hero keluar layar atau tab tidak terlihat
     (sebelumnya jalan terus selama halaman terbuka).
   - Di layar sentuh dibatasi ~30fps; peluruhan berbasis waktu sehingga
     kecepatan pudar tetap sama.
   - Tanpa sqrt/hypot untuk sel di luar radius.
   - Resize hanya diproses kalau ukuran benar-benar berubah.
   - Loop baru mulai sesaat setelah paint pertama agar tidak
     bersaing dengan decode foto dan animasi masuk.
========================================================= */

const Honeycomb = memo(function Honeycomb({ reduced }) {
  const wrapRef = useRef(null);
  const baseRef = useRef(null);
  const dynRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const baseCv = baseRef.current;
    const cv = dynRef.current;
    const bctx = baseCv.getContext("2d");
    const ctx = cv.getContext("2d");

    const R = 26;
    const HW = Math.sqrt(3) * R;
    const ROW = 1.5 * R;
    const RADIUS = 170;
    const R2 = RADIUS * RADIUS;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const minGap = coarse ? 30 : 0;

    let w = 0,
      h = 0,
      dpr = 1,
      cols = 0,
      rows = 0,
      energy = new Float32Array(0),
      xs = new Float32Array(0),
      ys = new Float32Array(0),
      fade = null,
      raf = 0,
      lastDraw = 0,
      lastSpark = 0,
      started = false,
      inView = true;
    const pointer = { x: 0, y: 0, seen: -99999 };

    const trace = (c, px, py, r) => {
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 180) * (60 * i - 30);
        const x = px + r * Math.cos(a);
        const y = py + r * Math.sin(a);
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.closePath();
    };

    const applyFade = (c) => {
      c.globalCompositeOperation = "destination-in";
      c.fillStyle = fade;
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "source-over";
    };

    /* grid statis: digambar sekali (dan saat tema berganti) */
    const buildBase = () => {
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.clearRect(0, 0, baseCv.width, baseCv.height);
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.globalAlpha = 0.08;
      bctx.strokeStyle = getComputedStyle(wrap).color;
      bctx.lineWidth = 1;
      bctx.beginPath();
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++)
          trace(bctx, xs[r * cols + c], ys[r * cols + c], R - 1.5);
      bctx.stroke();
      bctx.globalAlpha = 1;
      applyFade(bctx);
    };

    const draw = (t, dt, still) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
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

      if (!still && t - lastSpark > 650) {
        lastSpark = t;
        energy[Math.floor(Math.random() * energy.length)] = 0.9;
      }

      const decay = Math.pow(0.94, dt / 16.667);
      const n = rows * cols;

      for (let i = 0; i < n; i++) {
        let e = energy[i];
        if (!still) {
          const dx = xs[i] - px;
          const dy = ys[i] - py;
          const d2 = dx * dx + dy * dy;
          let target = 0;
          if (d2 < R2) {
            const k = 1 - Math.sqrt(d2) / RADIUS;
            target = k * k * gain;
          }
          e = energy[i] = Math.max(e * decay, target);
        }
        if (e > 0.02) {
          ctx.beginPath();
          trace(ctx, xs[i], ys[i], R - 1.5);
          ctx.fillStyle = `rgba(245,184,0,${e * 0.3})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(245,184,0,${0.15 + e * 0.7})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      applyFade(ctx);
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const nw = rect.width;
      const nh = rect.height;
      if (nw === 0 || nh === 0) return;
      if (Math.abs(nw - w) < 0.5 && Math.abs(nh - h) < 0.5) return;

      w = nw;
      h = nh;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const c of [baseCv, cv]) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      cols = Math.ceil(w / HW) + 2;
      rows = Math.ceil(h / ROW) + 2;
      energy = new Float32Array(cols * rows);
      xs = new Float32Array(cols * rows);
      ys = new Float32Array(cols * rows);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          xs[i] = c * HW + (r % 2 ? HW / 2 : 0) - HW / 2;
          ys[i] = r * ROW;
        }
      }

      fade = ctx.createLinearGradient(0, 0, 0, h);
      fade.addColorStop(0, "rgba(0,0,0,1)");
      fade.addColorStop(0.55, "rgba(0,0,0,1)");
      fade.addColorStop(1, "rgba(0,0,0,0)");

      buildBase();

      if (reduced) {
        for (let k = 0; k < 14; k++)
          energy[Math.floor(Math.random() * energy.length)] = 0.55;
        draw(0, 0, true);
      }
    };

    const onMove = (e) => {
      const rect = wrap.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.seen = performance.now();
    };

    const loop = (t) => {
      raf = requestAnimationFrame(loop);
      if (t - lastDraw < minGap) return;
      const dt = lastDraw ? Math.min(t - lastDraw, 100) : 16.667;
      lastDraw = t;
      draw(t, dt, false);
    };

    /* jalan hanya kalau terlihat */
    const sync = () => {
      const should = !reduced && started && inView && !document.hidden;
      if (should && !raf) {
        lastDraw = 0;
        raf = requestAnimationFrame(loop);
      } else if (!should && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    /* gambar ulang grid saat tema berganti (terang <-> gelap) */
    let themeTimer = 0;
    const onTheme = () => {
      clearTimeout(themeTimer);
      themeTimer = setTimeout(() => {
        if (w) buildBase();
      }, 350);
    };
    const mo = new MutationObserver(onTheme);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener?.("change", onTheme);

    let io = null;
    let cancelStart = () => {};
    if (!reduced) {
      io = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        sync();
      });
      io.observe(wrap);
      document.addEventListener("visibilitychange", sync);
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onMove, { passive: true });
      cancelStart = whenHeroReady(() => {
        started = true;
        sync();
      }, 800);
    }

    return () => {
      cancelAnimationFrame(raf);
      cancelStart();
      clearTimeout(themeTimer);
      ro.disconnect();
      mo.disconnect();
      io?.disconnect();
      mq.removeEventListener?.("change", onTheme);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
    };
  }, [reduced]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    >
      <canvas
        ref={baseRef}
        className="absolute inset-0 h-full w-full"
      />
      <canvas ref={dynRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
});

/* =========================================================
   KATA RAKSASA "PORTFOLIO" DI BELAKANG FOTO
   Pakai SVG textLength supaya selalu pas selebar container
   dan terlihat tinggi/condensed di ukuran apa pun.
   Mobile: dua baris (PORT / FOLIO). Desktop: satu baris.
   (memo: tidak ikut render ulang)
========================================================= */

const GiantWord = memo(function GiantWord() {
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
});

/* =========================================================
   HELPERS
========================================================= */

/* Jam dipisah jadi komponen sendiri: sebelumnya setState tiap 15 detik
   membuat seluruh Home (SVG raksasa, canvas, dll.) ikut render ulang. */
const JakartaClock = memo(function JakartaClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    });
    const tick = () => {
      const next = fmt.format(new Date());
      setTime((prev) => (prev === next ? prev : next));
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="text-[var(--foreground)]">
      {time ? `${time} WIB` : "WIB"}
    </span>
  );
});

/* Satu baris teks yang naik dari balik "mask" */
function RevealLine({ children, delay = 0 }) {
  return (
    <span className="block overflow-hidden py-[0.06em]">
      <span
        className="hero-anim hero-line block"
        style={A(delay, 0.95)}
      >
        {children}
      </span>
    </span>
  );
}

/* Ikon heksagon bergaris */
const HexIcon = memo(function HexIcon({ children }) {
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
});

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
    return whenHeroReady(() => setReady(true), startDelay);
  }, [reduced, startDelay]);

  useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting)
    );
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
    (state.dir === 1 && state.len === full.length) ||
    (state.dir === -1 && state.len === 0);

  return (
    <span ref={ref} className="block min-h-[1.375em]">
      <style>{twStyles}</style>
      <span className="sr-only">{fullLabel}</span>
      <span aria-hidden="true">
        {full.slice(0, state.len)}
        <span
          className="tw-caret"
          data-busy={active && !pausing ? "true" : "false"}
        />
      </span>
    </span>
  );
}

export default function Home() {
  const reduced = useReducedMotion();
  const sectionRef = useRef(null);

  /* Mulai semua animasi masuk setelah font + foto siap */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let done = false;
    let raf = 0;
    const go = () => {
      if (done) return;
      done = true;
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => {
          el.classList.add("hero-ready");
          window.dispatchEvent(new Event(HERO_EVENT));
        });
      });
    };
    const img = el.querySelector("img.hero-photo");
    Promise.all(
      [document.fonts?.ready, img?.decode?.()].map((p) =>
        Promise.resolve(p).catch(() => {})
      )
    ).then(go);
    const fallback = setTimeout(go, 1800);
    return () => {
      done = true;
      clearTimeout(fallback);
      cancelAnimationFrame(raf);
    };
  }, []);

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

  const photoClass =
    "hero-photo h-full w-auto max-w-none select-none object-contain object-bottom";

  return (
    <LazyMotion features={domAnimation}>
    <section
      ref={sectionRef}
      id="home"
      className="noise relative min-h-screen overflow-hidden bg-[var(--background)] text-[var(--foreground)]"
    >
      <style>{`
        /* Animasi masuk: murni CSS (transform/opacity) sehingga jalan di
           compositor dan tidak terganggu kerja main thread. Ditahan
           (paused) sampai section diberi class hero-ready. */
        @keyframes hero-up { from { opacity: 0; transform: translate3d(0, 16px, 0); } to { opacity: 1; transform: none; } }
        @keyframes hero-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes hero-word { from { opacity: 0; transform: translate3d(0, -24px, 0); } to { opacity: 1; transform: none; } }
        @keyframes hero-photo-in { from { opacity: 0; transform: translate3d(0, 60px, 0); } to { opacity: 1; transform: none; } }
        @keyframes hero-line { from { transform: translate3d(0, 108%, 0); } to { transform: none; } }
        .hero-anim {
          animation-delay: var(--d, 0s);
          animation-duration: var(--t, 0.7s);
          animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
          animation-fill-mode: both;
          animation-play-state: paused;
        }
        .hero-ready .hero-anim { animation-play-state: running; }
        .hero-up { animation-name: hero-up; }
        .hero-fade { animation-name: hero-fade; }
        .hero-word { animation-name: hero-word; }
        .hero-photo-in { animation-name: hero-photo-in; }
        .hero-line { animation-name: hero-line; }
        @media (prefers-reduced-motion: reduce) {
          .hero-anim { animation: none !important; }
        }

        @keyframes hero-marquee { to { transform: translateX(-50%); } }
        .hero-marquee-track { animation: hero-marquee 38s linear infinite; will-change: transform; }
        .hero-marquee:hover .hero-marquee-track { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) {
          .hero-marquee-track { animation: none; will-change: auto; }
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
      <m.div
        style={{ opacity: gridOpacity }}
        className="pointer-events-none absolute inset-0 will-change-[opacity]"
      >
        <Honeycomb reduced={reduced} />
      </m.div>

      <div className="container-custom relative z-10 flex min-h-screen flex-col pb-5 pt-24 sm:pt-28">
        {/* ================= TOP BAR ================= */}
        <m.div
          style={A(0, 0.6)}
          className="hero-anim hero-fade relative z-20 flex items-center justify-between text-xs text-[var(--muted)]"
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
            <JakartaClock />
          </div>
        </m.div>

        {/* =====================================================
            STAGE: kata raksasa, foto, dan teks saling bertumpuk
        ===================================================== */}
        <div
          onPointerMove={onStageMove}
          onPointerLeave={onStageLeave}
          className="relative flex flex-1 flex-col justify-end pt-[92vw] sm:pt-[56vw] lg:min-h-[max(640px,calc(100svh_-_12rem))] lg:pt-0"
        >
          {/* --- Kata raksasa PORTFOLIO --- */}
          <m.div
            style={reduced ? undefined : { x: wordX, y: wordScrollY }}
            className="pointer-events-none absolute inset-x-0 top-3 z-[1] will-change-transform sm:top-0 lg:h-[62%]"
          >
            <m.div
              style={A(0.15, 1)}
              className="hero-anim hero-word lg:h-full"
            >
              <GiantWord />
            </m.div>
          </m.div>

          {/* --- Foto (cutout, menimpa kata raksasa) --- */}
          <m.div
            style={reduced ? undefined : { y: photoScrollY }}
            className="pointer-events-none absolute inset-x-0 top-[12vw] z-[2] flex h-[104vw] justify-center will-change-transform sm:top-[8vw] sm:h-[66vw] lg:inset-x-auto lg:bottom-0 lg:left-[27%] lg:right-[15%] lg:top-auto lg:h-full"
          >
            <m.div
              style={reduced ? undefined : { x: photoX }}
              className="flex h-full justify-center"
            >
              <div
                style={A(0.35, 1.1)}
                className="hero-anim hero-photo-in relative flex h-full justify-center"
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
              {PHOTO.webp || PHOTO.avif ? (
                <picture className="contents">
                  {PHOTO.avif && <source srcSet={PHOTO.avif} type="image/avif" />}
                  {PHOTO.webp && <source srcSet={PHOTO.webp} type="image/webp" />}
                  <img
                    src={PHOTO.png}
                    alt="Ahmad Nur Hidayatullah"
                    fetchPriority="high"
                    decoding="async"
                    className={photoClass}
                    draggable={false}
                  />
                </picture>
              ) : (
                <img
                  src={PHOTO.png}
                  alt="Ahmad Nur Hidayatullah"
                  fetchPriority="high"
                  decoding="async"
                  className={photoClass}
                  draggable={false}
                />
              )}
              </div>
            </m.div>
          </m.div>

          {/* --- Teks kiri --- */}
          <m.div
            style={reduced ? undefined : { y: textY }}
            className="relative z-[3] pb-8 will-change-transform sm:pb-10 lg:max-w-[54%] lg:pb-12"
          >
            <p className="hero-legible mb-2 text-sm font-medium text-[var(--muted)]">
              Hi, I'm
            </p>

            <h1
              className="hero-legible display-text normal-case font-black leading-[0.95] tracking-[-0.04em] text-[clamp(2.5rem,11.5vw,4.5rem)] sm:text-[clamp(4rem,10vw,6.5rem)] lg:text-[clamp(3.4rem,6.3vw,6.25rem)]"
              aria-label="Ahmad Nur Hidayatullah"
            >
              <RevealLine delay={0.1}>
                Ahmad Nur
              </RevealLine>
              <RevealLine delay={0.22}>
                Hidayatullah
              </RevealLine>
            </h1>

            <m.div style={A(0.6)} className="hero-anim hero-up mt-6 max-w-[34ch]">
              <h2 className="hero-legible text-[1.65rem] font-bold leading-tight tracking-[-0.02em] text-[var(--accent)] sm:text-3xl lg:text-4xl">
                <Typewriter
                  words={WORDS}
                  label="Programmer, application developer and web developer."
                  startDelay={1100}
                  reduced={reduced}
                />
              </h2>
            </m.div>

            <m.div
              style={A(0.75)}
              className="hero-anim hero-up mt-7 flex flex-wrap items-center gap-3"
            >
              <m.button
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
              </m.button>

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
                {SOCIALS.map(({ href, label, Icon }) => (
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
            </m.div>
          </m.div>

          {/* --- Tagline kanan (desktop) --- */}
          <m.div
            style={A(1)}
            className="hero-anim hero-up absolute right-0 top-[36%] z-[3] hidden max-w-[190px] items-center gap-3 lg:flex"
          >
            <HexIcon>
              <Sparkles size={15} />
            </HexIcon>
            <p className="text-sm leading-snug text-[var(--muted)]">
              Building functional products people enjoy using.
            </p>
          </m.div>

          {/* --- Daftar keahlian kanan (desktop) --- */}
          <m.ul
            style={A(1.1)}
            className="hero-anim hero-up absolute bottom-6 right-0 z-[3] hidden w-44 lg:block"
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
          </m.ul>
        </div>

        {/* ================= BOTTOM ================= */}
        <m.div
          style={A(1, 0.7)}
          className="hero-anim hero-fade relative z-20 flex items-center gap-5 border-t border-[var(--border)] pt-4"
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
                  {MARQUEE_ITEMS.map((item, i) => (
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
        </m.div>
      </div>
    </section>
    </LazyMotion>
  );
}