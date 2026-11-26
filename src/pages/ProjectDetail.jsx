import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  X,
} from "lucide-react";

import { projects } from "../data/projects";

/* Palet halaman ini dipertahankan: hitam, krem, kuning */
const EASE = "ease-[cubic-bezier(.2,.7,.2,1)]";

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "Problem & solution" },
  { id: "role", label: "Role & technologies" },
  { id: "features", label: "Features" },
  { id: "result", label: "Challenges & result" },
  { id: "screenshots", label: "Screenshots" },
];

const styles = `
@keyframes pd-swap {
  from { opacity: 0; transform: translateY(100%); }
  to   { opacity: 1; transform: translateY(0); }
}
.pd-swap { animation: pd-swap 420ms cubic-bezier(.2,.7,.2,1) both; }
@media (prefers-reduced-motion: reduce) { .pd-swap { animation: none; } }
`;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const isTouchDevice = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;

/* ---------- Reveal: satu observer bersama untuk semua elemen ---------- */

let sharedObserver;
const callbacks = new WeakMap();

const observeOnce = (el, cb) => {
  if (!el) return undefined;
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            callbacks.get(entry.target)?.();
            sharedObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
  }
  callbacks.set(el, cb);
  sharedObserver.observe(el);
  return () => {
    sharedObserver.unobserve(el);
    callbacks.delete(el);
  };
};

const Reveal = ({ children, delay = 0, className = "" }) => {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => observeOnce(ref.current, () => setShown(true)), []);

  return (
    <div
      ref={ref}
      className={`${className} transition-all duration-500 ${EASE} motion-reduce:transition-none ${
        shown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
      style={{ transitionDelay: shown ? `${delay}ms` : "0ms" }}
    >
      {children}
    </div>
  );
};

/* ---------- Overview: kata menyala satu per satu saat di-scroll ---------- */

const LitText = ({ text }) => {
  const ref = useRef(null);
  const words = (text ?? "").split(/\s+/).filter(Boolean);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion()) {
      el.style.setProperty("--p", "1");
      return undefined;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const rect = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (vh * 0.3 + rect.height)));
      el.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [text]);

  return (
    <p
      ref={ref}
      className="max-w-4xl text-2xl font-medium leading-[1.3] tracking-[-0.03em] text-[#e8e6df] md:text-4xl"
      style={{ "--p": 0 }}
    >
      {words.map((word, i) => (
        <span
          key={i}
          style={{
            "--s": (i / words.length) * 0.85,
            opacity: "clamp(0.22, calc(0.22 + (var(--p) - var(--s)) * 14), 1)",
          }}
        >
          {word}{" "}
        </span>
      ))}
    </p>
  );
};

/* ---------- Screenshot hero: menggulir sendiri (hover / otomatis di layar sentuh) ---------- */

const HeroShot = ({ src, title }) => {
  const boxRef = useRef(null);
  const imgRef = useRef(null);
  const [dist, setDist] = useState(0);
  const [playing, setPlaying] = useState(false);

  const measure = () => {
    const box = boxRef.current;
    const img = imgRef.current;
    if (box && img) setDist(Math.max(0, img.offsetHeight - box.clientHeight));
  };

  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const canPlay = dist > 0 && !prefersReducedMotion();

  useEffect(() => {
    if (!canPlay || !isTouchDevice()) return undefined;
    const el = boxRef.current;
    const observer = new IntersectionObserver(([e]) => setPlaying(e.isIntersecting), {
      threshold: 0.8,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [canPlay]);

  const play = () => canPlay && !isTouchDevice() && setPlaying(true);
  const stop = () => !isTouchDevice() && setPlaying(false);

  return (
    <div
      onMouseEnter={play}
      onMouseLeave={stop}
      className="border border-[#242424] bg-[#121212]"
    >
      <div className="flex items-center gap-3 border-b border-[#242424] px-3 py-2.5">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-[#2c2c2c]" />
          <span className="h-2 w-2 rounded-full bg-[#2c2c2c]" />
          <span className="h-2 w-2 rounded-full bg-[#2c2c2c]" />
        </div>
        <span className="truncate text-[11px] text-[#777]">{title}</span>
      </div>

      <div ref={boxRef} className="relative aspect-[16/10] overflow-hidden bg-[#0b0b0b]">
        <img
          ref={imgRef}
          src={src}
          alt={title}
          onLoad={measure}
          fetchPriority="high"
          className="block min-h-full w-full object-cover object-top will-change-transform"
          style={{
            transform: `translate3d(0, ${playing ? -dist : 0}px, 0)`,
            transition: playing
              ? `transform ${Math.max(3, dist / 90)}s cubic-bezier(.45,.05,.55,.95)`
              : "transform 900ms cubic-bezier(.2,.7,.2,1)",
          }}
        />
        {canPlay && (
          <span
            className={`pointer-events-none absolute bottom-3 left-3 border border-white/10 bg-[#0b0b0b]/90 px-2.5 py-1 text-[11px] text-[#888] transition-opacity duration-300 [@media(hover:none)]:hidden ${
              playing ? "opacity-0" : "opacity-100"
            }`}
          >
            Arahkan kursor untuk menggulir halaman
          </span>
        )}
      </div>
    </div>
  );
};

/* ---------- Lightbox ---------- */

const Lightbox = ({ images, index, onClose, onChange, title }) => {
  const closeRef = useRef(null);
  const touchX = useRef(null);
  const count = images.length;

  const go = (dir) => onChange((index + dir + count) % count);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const btn =
    "flex h-11 w-11 items-center justify-center border border-white/15 bg-[#0b0b0b]/80 text-[#f5f3ed] transition-colors hover:border-[#f5b800] hover:text-[#f5b800] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5b800]";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title}, screenshot ${index + 1} dari ${count}`}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0b0b0b]/95 p-4 sm:p-10"
      onClick={onClose}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <img
        src={images[index]}
        alt={`${title} screenshot ${index + 1}`}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[82svh] max-w-full object-contain"
      />

      <button ref={closeRef} type="button" onClick={onClose} aria-label="Tutup" className={`${btn} absolute right-4 top-4`}>
        <X size={18} />
      </button>

      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Sebelumnya"
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
            className={`${btn} absolute left-3 top-1/2 -translate-y-1/2 sm:left-6`}
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            aria-label="Berikutnya"
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
            className={`${btn} absolute right-3 top-1/2 -translate-y-1/2 sm:right-6`}
          >
            <ChevronRight size={20} />
          </button>
          <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-xs tabular-nums text-[#888]">
            {index + 1} / {count}
          </p>
        </>
      )}
    </div>
  );
};

/* ---------- Halaman studi kasus ---------- */

const Label = ({ children, dark = false }) => (
  <p className={`text-xs font-semibold ${dark ? "text-[#c89500]" : "text-[#f5b800]"}`}>{children}</p>
);

const CaseStudy = ({ project }) => {
  const [activeSection, setActiveSection] = useState(null);
  const [lightbox, setLightbox] = useState(-1);
  const progressRef = useRef(null);

  const screenshots = project.screenshots ?? [];
  const roles = project.role ?? [];
  const technologies = project.technologies ?? [];
  const features = project.features ?? [];

  const index = projects.findIndex((p) => p.id === project.id);
  const next = projects[(index + 1) % projects.length];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  /* Progress baca */
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  /* Scrollspy untuk label di top bar */
  useEffect(() => {
    const nodes = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, []);

  const activeLabel = SECTIONS.find((s) => s.id === activeSection)?.label ?? "Case study";

  return (
    <main className="min-h-screen bg-[#0b0b0b] text-[#f5f3ed]">
      <style>{styles}</style>

      {/* ===== Top bar: kembali, posisi baca, tautan cepat ===== */}
      <header className="sticky top-0 z-40 border-b border-[#1e1e1e] bg-[#0b0b0b]/85 backdrop-blur-md">
        <div className="container-custom relative grid h-14 grid-cols-[1fr_auto_1fr] items-center">
          <Link
            to="/"
            className="group inline-flex w-fit items-center gap-2 text-sm text-[#999] transition-colors hover:text-[#f5b800] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5b800]"
          >
            <ArrowLeft size={16} className="transition-transform duration-300 group-hover:-translate-x-1 motion-reduce:transition-none" />
            <span className="hidden sm:inline">Back to portfolio</span>
            <span className="sm:hidden">Back</span>
          </Link>

          <p className="flex items-center gap-2.5 text-xs text-[#888] sm:text-sm" aria-live="polite">
            <span className="h-1.5 w-1.5 rounded-full bg-[#f5b800]" />
            <span className="block overflow-hidden">
              <span key={activeLabel} className="pd-swap block text-[#f5f3ed]">
                {activeLabel}
              </span>
            </span>
          </p>

          <div className="flex justify-end">
            {project.liveDemo && (
              <a
                href={project.liveDemo}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-[#f5b800] transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5b800]"
              >
                Live demo
                <ArrowUpRight size={15} />
              </a>
            )}
          </div>

          <span
            ref={progressRef}
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-[#f5b800]"
          />
        </div>
      </header>

      {/* ===== Hero ===== */}
      <section className="container-custom pb-14 pt-10 md:pb-20 md:pt-14">
        <Reveal>
          <p className="flex items-center gap-3 text-xs text-[#777] sm:text-sm">
            <span className="font-semibold text-[#f5b800]">{project.category}</span>
            {project.year && (
              <>
                <span className="h-1 w-1 rounded-full bg-[#555]" />
                <span>{project.year}</span>
              </>
            )}
          </p>
        </Reveal>

        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-end lg:gap-14">
          <h1 className="text-balance text-[clamp(2.25rem,7.5vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
            <span className="block overflow-hidden pb-1.5">
              <span className="pd-swap block">{project.title}</span>
            </span>
          </h1>

          <Reveal delay={120}>
            <p className="max-w-md text-sm leading-6 text-[#999] md:text-base md:leading-7">
              {project.description}
            </p>
          </Reveal>
        </div>

        <Reveal delay={200} className="mt-10 md:mt-12">
          <HeroShot src={project.image} title={project.title} />
        </Reveal>
      </section>

      {/* ===== Overview ===== */}
      <section id="overview" className="border-y border-[#242424] bg-[#111111]">
        <div className="container-custom py-14 md:py-20">
          <Reveal>
            <Label>Overview</Label>
          </Reveal>
          <div className="mt-5">
            <LitText text={project.overview} />
          </div>
        </div>
      </section>

      {/* ===== Problem + solution ===== */}
      <section id="problem" className="bg-[#f5f3ed] text-[#0b0b0b]">
        <div className="container-custom grid gap-10 py-14 md:grid-cols-2 md:gap-0 md:py-20">
          <Reveal className="md:pr-12">
            <Label dark>Problem</Label>
            <h3 className="mt-3 text-3xl font-semibold tracking-[-0.04em] md:text-4xl">The challenge</h3>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#66635d] md:text-base">{project.problem}</p>
          </Reveal>

          <Reveal delay={120} className="border-t border-[#d5d2ca] pt-10 md:border-l md:border-t-0 md:pl-12 md:pt-0">
            <Label dark>Solution</Label>
            <h3 className="mt-3 text-3xl font-semibold tracking-[-0.04em] md:text-4xl">The approach</h3>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#66635d] md:text-base">{project.solution}</p>
          </Reveal>
        </div>
      </section>

      {/* ===== Role + technologies ===== */}
      <section id="role" className="bg-[#0b0b0b]">
        <div className="container-custom grid gap-12 py-14 md:grid-cols-2 md:gap-16 md:py-20">
          <Reveal>
            <Label>My role</Label>
            <ul className="mt-5 border-t border-[#242424]">
              {roles.map((item) => (
                <li key={item} className="border-b border-[#242424] py-4 text-sm text-[#d8d6d0] md:text-base">
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={120}>
            <Label>Technologies</Label>
            <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-3">
              {technologies.map((tech) => (
                <li key={tech} className="text-2xl font-semibold tracking-[-0.03em] text-[#f5f3ed] transition-colors hover:text-[#f5b800] md:text-3xl">
                  {tech}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ===== Features ===== */}
      <section id="features" className="bg-[#111111]">
        <div className="container-custom py-14 md:py-20">
          <Reveal>
            <Label>Features</Label>
          </Reveal>
          <ul className="mt-5 grid border-t border-[#292929] md:grid-cols-2 md:gap-x-16">
            {features.map((feature, i) => (
              <li key={feature} className="group/f relative border-b border-[#292929]">
                <Reveal delay={Math.min(i, 6) * 50}>
                  <span className="block py-4 text-sm text-[#ddd] transition-all duration-300 group-hover/f:translate-x-2 group-hover/f:text-[#f5b800] md:text-base">
                    {feature}
                  </span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===== Challenges + result ===== */}
      <section id="result" className="bg-[#f5f3ed] text-[#0b0b0b]">
        <div className="container-custom grid gap-10 py-14 md:grid-cols-2 md:gap-0 md:py-20">
          <Reveal className="md:pr-12">
            <Label dark>Challenges</Label>
            <p className="mt-4 text-base leading-7 text-[#66635d]">{project.challenges}</p>
          </Reveal>

          <Reveal delay={120} className="border-t border-[#d5d2ca] pt-10 md:border-l md:border-t-0 md:pl-12 md:pt-0">
            <Label dark>Result</Label>
            <p className="mt-4 text-base leading-7 text-[#66635d]">{project.result}</p>
          </Reveal>
        </div>
      </section>

      {/* ===== Screenshots + lightbox ===== */}
      {screenshots.length > 0 && (
        <section id="screenshots" className="bg-[#0b0b0b]">
          <div className="container-custom py-14 md:py-20">
            <div className="mb-8 flex items-end justify-between">
              <Label>Screenshots</Label>
              <span className="text-xs text-[#666]">Klik untuk memperbesar · {screenshots.length} tampilan</span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {screenshots.map((image, i) => (
                <Reveal key={image} delay={Math.min(i, 3) * 60} className={i === 0 ? "md:col-span-2" : ""}>
                  <button
                    type="button"
                    onClick={() => setLightbox(i)}
                    aria-label={`Perbesar screenshot ${i + 1}`}
                    className="group/s block w-full cursor-zoom-in overflow-hidden border border-[#242424] bg-[#121212] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5b800]"
                  >
                    <img
                      src={image}
                      alt={`${project.title} screenshot ${i + 1}`}
                      loading="lazy"
                      className={`h-auto w-full object-contain transition-transform duration-700 ${EASE} group-hover/s:scale-[1.02] motion-reduce:transition-none`}
                    />
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== Tautan project ===== */}
      {(project.liveDemo || project.github) && (
        <section className="border-t border-[#292929] bg-[#f5b800] text-[#0b0b0b]">
          <div className="container-custom flex flex-col gap-8 py-12 md:flex-row md:items-end md:justify-between md:py-14">
            <h2 className="text-4xl font-semibold leading-none tracking-[-0.05em] md:text-5xl">
              Want to see more?
            </h2>

            <div className="flex flex-col gap-2 sm:flex-row">
              {project.liveDemo && (
                <a
                  href={project.liveDemo}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center justify-between gap-3 bg-[#f5f3ed] px-6 py-4 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:bg-white"
                >
                  Live demo
                  <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              )}
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center justify-between gap-3 border border-[#0b0b0b] px-6 py-4 text-sm font-semibold transition-colors hover:bg-[#0b0b0b] hover:text-[#f5b800]"
                >
                  GitHub
                  <GitBranch size={16} />
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ===== Project berikutnya ===== */}
      {next && next.id !== project.id && (
        <Link
          to={`/projects/${next.id}`}
          className="group/n block border-t border-[#1e1e1e] bg-[#0b0b0b] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#f5b800]"
        >
          <div className="container-custom flex items-center justify-between gap-6 py-12 md:py-16">
            <div className="min-w-0">
              <p className="text-xs text-[#777] sm:text-sm">Project berikutnya</p>
              <p className="mt-3 text-balance text-[clamp(2rem,6vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.05em] transition-all duration-500 group-hover/n:translate-x-3 group-hover/n:text-[#f5b800] motion-reduce:transition-none">
                {next.title}
              </p>
            </div>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f5b800] text-[#0b0b0b] transition-transform duration-500 group-hover/n:-translate-y-1 group-hover/n:translate-x-1 motion-reduce:transition-none sm:h-14 sm:w-14">
              <ArrowUpRight size={22} />
            </span>
          </div>
        </Link>
      )}

      <footer className="border-t border-[#1e1e1e] bg-[#0b0b0b]">
        <div className="container-custom flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
          <Link
            to="/"
            className="group inline-flex items-center gap-2 text-sm text-[#777] transition-colors hover:text-[#f5f3ed]"
          >
            <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-1" />
            Back to portfolio
          </Link>
          <span className="text-xs text-[#555]">{project.title}</span>
        </div>
      </footer>

      {lightbox >= 0 && (
        <Lightbox
          images={screenshots}
          index={lightbox}
          title={project.title}
          onChange={setLightbox}
          onClose={() => setLightbox(-1)}
        />
      )}
    </main>
  );
};

/* ---------- Pembungkus: cari project, remount saat id berubah ---------- */

const ProjectDetail = () => {
  const { id } = useParams();
  const project = projects.find((item) => item.id === id);

  if (!project) {
    return (
      <main className="min-h-screen bg-[#0b0b0b] px-5 py-24 text-[#f5f3ed]">
        <div className="container-custom">
          <span className="text-sm font-semibold text-[#f5b800]">404</span>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] md:text-6xl">
            Project not found.
          </h1>
          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 text-sm text-[#a1a1a1] transition-colors hover:text-[#f5b800]"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return <CaseStudy key={project.id} project={project} />;
};

export default ProjectDetail;