import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

const projects = [
  {
    id: "Sistem Pengaduan Masyarakat",
    category: "Web Application",
    title: "Sistem Pengaduan Masyarakat",
    subtitle: "Sistem Pengaduan Masyarakat Berbasis Web",
    description:
      "Sistem informasi pengaduan masyarakat yang dikembangkan untuk membantu masyarakat menyampaikan laporan serta membantu pengelola dalam memantau, mengelola, dan menindaklanjuti pengaduan secara terstruktur.",
    tech: ["Laravel", "PHP", "MySQL", "Tailwind CSS", "JavaScript"],
    image: "/project/aduan/admin.png",
    featured: true,
  },
  {
    id: "padukuhan-jalan",
    category: "Web Development",
    title: "Padukuhan Jalan Website",
    subtitle: "Website Informasi Padukuhan",
    description:
      "Website informasi padukuhan yang menyediakan informasi profil, kegiatan, berita, pendidikan, struktur organisasi, dan berbagai informasi publik.",
    tech: ["Laravel", "Blade", "Tailwind CSS", "MySQL"],
    image: "/project/sistem_informasi/landingpage.jpeg",
  },
  {
    id: "umkm-diy",
    category: "Web Development",
    title: "UMKM DIY",
    subtitle: "Website Pendataan dan Informasi UMKM",
    description:
      "Website UMKM DIY yang saya rancang dan bangun dari awal sebagai project magang untuk mempermudah proses pendataan dan pengelolaan informasi UMKM.",
    tech: ["Laravel", "PHP", "MySQL", "HTML", "CSS", "JavaScript"],
    image: "/project/magang/PWM.jpeg",
  },
  {
    id: "perpustakaan-apollo",
    category: "Web Application",
    title: "Perpustakaan Apollo",
    subtitle: "Library Management Web Application",
    description:
      "Aplikasi web untuk membantu proses pengelolaan data perpustakaan dengan sistem basis data terintegrasi.",
    tech: ["PHP", "Laravel", "Tailwind CSS", "MySQL"],
    image: "/project/perpus/perpus.jpeg",
  },
];

/* Diurutkan sekali di luar komponen (featured di paling atas) */
const ordered = [...projects].sort(
  (a, b) => Number(!!b.featured) - Number(!!a.featured)
);

const HEX_CLIP =
  "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";
const EASE = "ease-[cubic-bezier(.2,.7,.2,1)]";
const pad = (n) => String(n).padStart(2, "0");

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const isTouchDevice = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(hover: none)").matches;

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]";

/* ---------- Screenshot yang menggulir sendiri ----------
   Desktop: bergulir saat di-hover.
   Layar sentuh: bergulir otomatis saat kartu terlihat penuh. */

const ScrollShot = ({ project }) => {
  const boxRef = useRef(null);
  const imgRef = useRef(null);
  const [dist, setDist] = useState(0);
  const [playing, setPlaying] = useState(false);

  const measure = () => {
    const box = boxRef.current;
    const img = imgRef.current;
    if (box && img) setDist(Math.max(0, img.offsetHeight - box.clientHeight));
  };

  /* ResizeObserver: ikut menangkap perubahan ukuran saat gambar dimuat
     maupun saat layar diubah, tanpa listener resize manual. */
  useEffect(() => {
    const ro = new ResizeObserver(measure);
    if (boxRef.current) ro.observe(boxRef.current);
    if (imgRef.current) ro.observe(imgRef.current);
    return () => ro.disconnect();
  }, []);

  const canPlay = dist > 0 && !prefersReducedMotion();

  useEffect(() => {
    if (!canPlay || !isTouchDevice()) return;
    const el = boxRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setPlaying(entry.isIntersecting),
      { threshold: 0.8 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [canPlay]);

  const play = () => canPlay && !isTouchDevice() && setPlaying(true);
  const stop = () => !isTouchDevice() && setPlaying(false);
  const duration = Math.max(3, dist / 90);

  return (
    <Link
      to={`/projects/${project.id}`}
      aria-label={`Buka ${project.title}`}
      onMouseEnter={play}
      onMouseLeave={stop}
      onFocus={play}
      onBlur={stop}
      className={`group block ${focusRing}`}
    >
      <div className="border border-[var(--border)] bg-[var(--background)] transition-colors duration-300 group-hover:border-[var(--accent)]">
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-3 py-2 sm:py-2.5">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--border)] sm:h-2 sm:w-2" />
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--border)] sm:h-2 sm:w-2" />
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--border)] sm:h-2 sm:w-2" />
          </div>
          <span className="truncate text-[10px] text-[var(--muted)] sm:text-[11px]">
            {project.subtitle}
          </span>
        </div>

        <div ref={boxRef} className="relative aspect-[16/10] overflow-hidden">
          <img
            ref={imgRef}
            src={project.image}
            alt={`Tampilan ${project.title}`}
            loading="lazy"
            decoding="async"
            onLoad={measure}
            className="block min-h-full w-full object-cover object-top"
            style={{
              transform: `translate3d(0, ${playing ? -dist : 0}px, 0)`,
              willChange: playing ? "transform" : "auto",
              transition: playing
                ? `transform ${duration}s cubic-bezier(.45,.05,.55,.95)`
                : `transform 900ms cubic-bezier(.2,.7,.2,1)`,
            }}
          />

          {canPlay && (
            <span
              className={`
                pointer-events-none absolute bottom-3 left-3 border
                border-[var(--border)] px-2.5 py-1 text-[11px]
                text-[var(--muted)] backdrop-blur-sm
                transition-opacity duration-300 [@media(hover:none)]:hidden
                ${playing ? "opacity-0" : "opacity-100"}
              `}
              style={{
                background:
                  "color-mix(in srgb, var(--background) 85%, transparent)",
              }}
            >
              Arahkan kursor untuk menggulir halaman
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

/* ---------- Section ---------- */

const Projects = () => {
  const [inView, setInView] = useState(false);
  const headerRef = useRef(null);
  const itemRefs = useRef([]);
  const cardRefs = useRef([]);

  /* Pemicu animasi header: mengamati header, bukan seluruh section
     (section sangat tinggi, ambang 20% bisa tidak pernah tercapai di HP). */
  useEffect(() => {
    const node = headerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  /* Kartu yang tertutup kartu berikutnya mengecil dan meredup.
     Nilai `top` sticky di-cache, hanya dihitung ulang saat resize. */
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let frame = 0;
    let sticks = [];

    const measureSticks = () => {
      sticks = itemRefs.current.map((el) =>
        el ? parseFloat(getComputedStyle(el).top) || 0 : 0
      );
    };

    const update = () => {
      frame = 0;
      const items = itemRefs.current;
      const vh = window.innerHeight;

      items.forEach((el, i) => {
        const inner = cardRefs.current[i];
        if (!el || !inner) return;

        let p = 0;
        const next = items[i + 1];
        if (next) {
          const top = next.getBoundingClientRect().top;
          const stick = sticks[i + 1] || 0;
          p = Math.min(1, Math.max(0, (vh - top) / (vh - stick)));
        }
        inner.style.setProperty("--s", (1 - p * 0.05).toFixed(4));
        inner.style.setProperty("--o", (p * 0.6).toFixed(4));
      });
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measureSticks();
      onScroll();
    };

    measureSticks();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const lineClass = `block transition-transform duration-[1000ms] ${EASE} motion-reduce:transition-none ${
    inView ? "translate-y-0" : "translate-y-full"
  }`;

  return (
    /* overflow-clip (bukan overflow-hidden) agar position: sticky tetap bekerja */
    <section
      id="projects"
      className="
        relative overflow-clip bg-[var(--background)] py-16
        text-[var(--foreground)] transition-colors duration-300
        sm:py-24 lg:py-32
      "
    >
      <div className="container-custom">
        {/* Header */}
        <div ref={headerRef} className="mb-10 sm:mb-14 lg:mb-16">
          <div className="mb-6 flex items-center gap-3 sm:mb-8">
            <span
              aria-hidden="true"
              className="h-3 w-3 bg-[#f5b800]"
              style={{ clipPath: HEX_CLIP }}
            />
            <h2 className="text-sm font-semibold text-[var(--muted)]">
              Projects
            </h2>
            <span className="h-px flex-1 bg-[var(--border)]" />
          </div>

          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <h3
              aria-label="Things I've built."
              className="display-text normal-case text-[clamp(2.4rem,7vw,4.75rem)] font-extrabold leading-[0.96] tracking-[-0.045em]"
            >
              <span className="block overflow-hidden py-[0.06em]">
                <span className={lineClass}>Things</span>
              </span>
              <span className="block overflow-hidden py-[0.06em]">
                <span
                  className={lineClass}
                  style={{ transitionDelay: "100ms" }}
                >
                  I&apos;ve built
                  <span
                    aria-hidden="true"
                    className="ml-[0.06em] inline-block h-[0.2em] w-[0.18em] bg-[#f5b800]"
                    style={{ clipPath: HEX_CLIP }}
                  />
                </span>
              </span>
            </h3>

            <p
              className={`max-w-xs text-sm leading-6 text-[var(--muted)] transition-opacity delay-500 duration-700 motion-reduce:transition-none ${
                inView ? "opacity-100" : "opacity-0"
              }`}
            >
              {ordered.length} project pilihan. Screenshot menggulir sendiri
              untuk menunjukkan halaman penuhnya.
            </p>
          </div>
        </div>

        {/* Tumpukan kartu */}
        <ul>
          {ordered.map((project, index) => {
            const flip = index % 2 === 1;
            const isLast = index === ordered.length - 1;

            return (
              <li
                key={project.id}
                ref={(el) => (itemRefs.current[index] = el)}
                className={`
                  sticky [--sb:68px] [--st:8px]
                  lg:[--sb:88px] lg:[--st:14px]
                  ${isLast ? "" : "mb-[14vh] lg:mb-[16vh]"}
                `}
                style={{ top: `calc(var(--sb) + var(--st) * ${index})` }}
              >
                <article
                  ref={(el) => (cardRefs.current[index] = el)}
                  className="relative origin-top border border-[var(--border)] bg-[var(--card)]"
                  style={{ transform: "scale(var(--s, 1))" }}
                >
                  <div
                    className="
                      grid gap-5 p-4 sm:gap-8 sm:p-8
                      lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]
                      lg:items-center lg:gap-12 lg:p-10
                    "
                  >
                    {/* Screenshot: di atas pada mobile */}
                    <div
                      className={`order-1 min-w-0 ${
                        flip ? "lg:order-1" : "lg:order-2"
                      }`}
                    >
                      <ScrollShot project={project} />
                    </div>

                    {/* Info */}
                    <div
                      className={`order-2 min-w-0 ${
                        flip ? "lg:order-2" : "lg:order-1"
                      }`}
                    >
                      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--muted)] sm:mb-5 sm:text-sm">
                        <span className="flex items-center gap-2 font-medium text-[var(--foreground)]">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 bg-[#f5b800]"
                            style={{ clipPath: HEX_CLIP }}
                          />
                          {project.category}
                        </span>
                        {project.featured && (
                          <span className="bg-[#f5b800] px-2 py-0.5 text-[11px] font-bold text-[#0b0b0b]">
                            Featured
                          </span>
                        )}
                        <span className="ml-auto tabular-nums">
                          {pad(index + 1)}/{pad(ordered.length)}
                        </span>
                      </div>

                      <h3 className="text-balance text-[clamp(1.75rem,7vw,2.5rem)] font-semibold leading-[0.98] tracking-[-0.04em] sm:text-[clamp(2rem,4.2vw,3.5rem)] sm:leading-[0.95]">
                        {project.title}
                      </h3>

                      <p className="mt-2 hidden text-xs text-[var(--muted)] sm:mt-3 sm:block sm:text-sm">
                        {project.subtitle}
                      </p>

                      <p className="mt-3 line-clamp-3 max-w-md text-[13px] leading-6 text-[var(--muted)] sm:mt-5 sm:line-clamp-none sm:text-sm sm:leading-7">
                        {project.description}
                      </p>

                      {/* Tech: satu baris bisa digeser di mobile */}
                      <ul
                        className="
                          mt-4 flex gap-y-2 overflow-x-auto whitespace-nowrap
                          text-xs text-[var(--muted)] [scrollbar-width:none]
                          sm:mt-6 sm:flex-wrap sm:overflow-visible
                          [&::-webkit-scrollbar]:hidden
                        "
                      >
                        {project.tech.map((item, i) => (
                          <li
                            key={item}
                            className={`shrink-0 pr-3 ${
                              i > 0
                                ? "border-l border-[var(--border)] pl-3"
                                : ""
                            }`}
                          >
                            {item}
                          </li>
                        ))}
                      </ul>

                      <Link
                        to={`/projects/${project.id}`}
                        className={`
                          group/cta mt-5 flex items-center justify-between gap-3
                          border-t border-[var(--border)] pt-4 text-sm font-medium
                          text-[var(--foreground)] transition-colors
                          hover:text-[var(--accent)]
                          sm:mt-8 sm:inline-flex sm:justify-start sm:border-t-0 sm:pt-0
                          ${focusRing}
                        `}
                      >
                        <span className="border-b border-[var(--accent)] pb-0.5">
                          Lihat case study
                        </span>
                        <span
                          className="
                            flex h-[42px] w-[36px] items-center justify-center
                            bg-[var(--accent)] text-[var(--selection-text)]
                            transition-transform duration-300 ease-out
                            group-hover/cta:-translate-y-1 group-hover/cta:translate-x-1
                            motion-reduce:transition-none
                          "
                          style={{ clipPath: HEX_CLIP }}
                        >
                          <ArrowUpRight size={15} />
                        </span>
                      </Link>
                    </div>
                  </div>

                  {/* Peredup saat tertutup kartu berikutnya */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[var(--background)]"
                    style={{ opacity: "var(--o, 0)" }}
                  />
                </article>
              </li>
            );
          })}
        </ul>

        <p className="mt-10 flex items-center gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted)] sm:mt-12 sm:pt-8">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 bg-[#f5b800]"
            style={{ clipPath: HEX_CLIP }}
          />
          Project lainnya menyusul
        </p>
      </div>
    </section>
  );
};

export default Projects;