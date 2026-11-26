import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowDown, ExternalLink } from "lucide-react";
import { certifications } from "../data/certifications";

/* =========================================================
   DATA
========================================================= */

const HEX_CLIP =
  "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";
const HEX_POINTS = "433,0 866,250 866,750 433,1000 0,750 0,250";
const EASE = [0.16, 1, 0.3, 1];

const AREAS = [
  "Programming",
  "Software Development",
  "Web Development",
  "Database",
  "UI/UX",
  "System Analysis",
];

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]";

/* =========================================================
   HELPERS
========================================================= */

/* Satu baris teks yang naik dari balik "mask".
   Pemicu in-view dipasang di pembungkus (yang terlihat), bukan di teks yang
   sedang tersembunyi di luar mask, supaya animasinya benar-benar berjalan. */
function RevealLine({ children, delay = 0, reduced }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  return (
    <span ref={ref} className="block overflow-hidden py-[0.06em]">
      <motion.span
        className="block"
        initial={{ y: reduced ? 0 : "108%" }}
        animate={{ y: reduced || inView ? 0 : "108%" }}
        transition={{ delay, duration: 0.95, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/* Titik heksagon di garis timeline: menyala saat garis mencapainya */
function Node({ lit }) {
  return (
    <span
      aria-hidden="true"
      className="absolute left-1/2 top-6 z-10 h-[23px] w-[20px] -translate-x-1/2"
    >
      <span
        className="absolute inset-0 transition-colors duration-300"
        style={{
          clipPath: HEX_CLIP,
          background: lit ? "var(--accent)" : "var(--border)",
        }}
      />
      <span
        className="absolute inset-[1.5px] transition-colors duration-300"
        style={{
          clipPath: HEX_CLIP,
          background: lit ? "var(--accent)" : "var(--background)",
        }}
      />
    </span>
  );
}

/* =========================================================
   ENTRY TIMELINE
   Setiap entri punya potongan garis sendiri yang terisi kuning
   mengikuti scroll, sehingga tersambung menjadi satu garis utuh.
========================================================= */

function Entry({
  year,
  node = true,
  last = false,
  divider = true,
  reduced,
  children,
}) {
  const ref = useRef(null);
  const [lit, setLit] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.65", "end 0.65"],
  });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (v) => setLit(v > 0.002));
  useEffect(() => {
    setLit(reduced || scrollYProgress.get() > 0.002);
  }, [reduced, scrollYProgress]);

  const lineEnd = last ? { bottom: "auto", height: "2.5rem" } : {};

  return (
    <div
      ref={ref}
      className="group grid grid-cols-[28px_minmax(0,1fr)] gap-x-4 md:grid-cols-[150px_28px_minmax(0,1fr)] md:gap-x-6"
    >
      {/* Tahun (desktop) */}
      <div className="hidden pt-[1.55rem] text-sm font-semibold tabular-nums text-[var(--muted)] md:block">
        {year}
      </div>

      {/* Rail */}
      <div className="relative">
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-[var(--border)]"
          style={lineEnd}
        />
        <motion.span
          aria-hidden="true"
          className="absolute left-1/2 top-0 bottom-0 w-px origin-top -translate-x-1/2 bg-[var(--accent)]"
          style={{ ...lineEnd, scaleY: reduced ? 1 : scaleY }}
        />
        {node && <Node lit={lit} />}
      </div>

      {/* Konten */}
      <div className="min-w-0 pt-6">
        <div
          className={`relative pb-8 sm:pb-10 ${
            divider ? "border-b border-[var(--border)]" : ""
          }`}
        >
          {divider && (
            <span
              aria-hidden="true"
              className="absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-[var(--accent)] transition-transform duration-500 group-hover:scale-x-100"
            />
          )}
          {year && (
            <p className="mb-1.5 text-xs font-semibold tabular-nums text-[var(--muted)] md:hidden">
              {year}
            </p>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   LENCANA IPK (hitung naik saat masuk layar)
========================================================= */

function GpaBadge({ reduced }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [val, setVal] = useState(reduced ? 3.74 : 0);

  useEffect(() => {
    if (!inView || reduced) return;
    const controls = animate(0, 3.74, {
      duration: 1.6,
      ease: EASE,
      onUpdate: setVal,
    });
    return () => controls.stop();
  }, [inView, reduced]);

  return (
    <div
      ref={ref}
      className="relative h-[132px] w-[114px] shrink-0"
      role="img"
      aria-label="IPK 3,74 dari 4,00"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 866 1000"
        className="absolute inset-0 h-full w-full overflow-visible"
      >
        <polygon
          points={HEX_POINTS}
          fill="var(--card)"
          stroke="var(--border)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <motion.polygon
          points={HEX_POINTS}
          fill="none"
          stroke="#f5b800"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: reduced ? 1 : 0 }}
          animate={inView ? { pathLength: 1 } : {}}
          transition={{ duration: 1.6, ease: EASE }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[11px] font-semibold text-[var(--muted)]">
          IPK
        </span>
        <span className="display-text text-[2rem] font-black leading-none tabular-nums text-[var(--foreground)]">
          {val.toFixed(2).replace(".", ",")}
        </span>
        <span className="mt-1 text-[11px] font-medium text-[var(--muted)]">
          / 4,00
        </span>
      </div>
    </div>
  );
}

/* =========================================================
   EDUCATION
========================================================= */

export default function Education() {
  const reduced = useReducedMotion();
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const hexA_Y = useTransform(scrollYProgress, [0, 1], [60, -80]);
  const hexA_R = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const hexB_Y = useTransform(scrollYProgress, [0, 1], [-40, 70]);
  const hexB_R = useTransform(scrollYProgress, [0, 1], [0, -30]);

  const reveal = (delay = 0) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.25 },
          transition: { delay, duration: 0.8, ease: EASE },
        };

  return (
    <section
      ref={sectionRef}
      id="education"
      className="relative overflow-hidden bg-[var(--background)] py-20 text-[var(--foreground)] transition-colors duration-300 sm:py-28 lg:py-36"
    >
      {/* ===== Heksagon dekoratif ===== */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 866 1000"
        className="pointer-events-none absolute -left-24 top-32 h-[340px] w-[295px] sm:-left-16 sm:h-[460px] sm:w-[398px]"
        style={reduced ? undefined : { y: hexA_Y, rotate: hexA_R }}
      >
        <polygon
          points={HEX_POINTS}
          fill="none"
          stroke="var(--border)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </motion.svg>
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 866 1000"
        className="pointer-events-none absolute -right-12 bottom-24 h-[200px] w-[173px] sm:h-[260px] sm:w-[225px]"
        style={reduced ? undefined : { y: hexB_Y, rotate: hexB_R }}
      >
        <polygon
          points={HEX_POINTS}
          fill="none"
          stroke="#f5b800"
          strokeWidth="2"
          strokeOpacity="0.45"
          vectorEffect="non-scaling-stroke"
        />
      </motion.svg>

      <div className="container-custom relative">
        {/* ================= HEADER ================= */}
        <motion.div
          {...reveal()}
          className="mb-10 flex items-center gap-3 sm:mb-14"
        >
          <span
            aria-hidden="true"
            className="h-3 w-3 bg-[#f5b800]"
            style={{ clipPath: HEX_CLIP }}
          />
          <h2 className="text-sm font-semibold text-[var(--muted)]">
            Education
          </h2>
          <span className="h-px flex-1 bg-[var(--border)]" />
        </motion.div>

        {/* ================= HEADING ================= */}
        <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.65fr)] lg:gap-14">
          <h3
            aria-label="Education & learning."
            className="display-text normal-case max-w-4xl text-[clamp(2.6rem,9vw,6rem)] font-extrabold leading-[0.96] tracking-[-0.045em]"
          >
            <RevealLine reduced={reduced}>Education &amp;</RevealLine>
            <RevealLine delay={0.12} reduced={reduced}>
              <span>learning</span>
              <span
                aria-hidden="true"
                className="ml-[0.06em] inline-block h-[0.2em] w-[0.18em] bg-[#f5b800]"
                style={{ clipPath: HEX_CLIP }}
              />
            </RevealLine>
          </h3>

          <motion.div {...reveal(0.1)} className="flex items-end">
            <p className="max-w-md text-[15px] leading-7 text-[var(--muted)] sm:text-base">
              Latar belakang pendidikan dan proses belajar yang terus saya
              kembangkan untuk memperkuat kemampuan di bidang teknologi.
            </p>
          </motion.div>
        </div>

        {/* ================= TIMELINE ================= */}
        <div className="mt-14 sm:mt-16 lg:mt-20">
          {/* --- Universitas --- */}
          <Entry year="2022 — 2026" reduced={reduced}>
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">
              <div className="min-w-0">
                <h4 className="text-2xl font-semibold leading-tight tracking-tight text-[var(--foreground)] sm:text-3xl lg:text-4xl">
                  Universitas Muhammadiyah Yogyakarta
                </h4>
                <p className="mt-2 text-sm font-medium text-[var(--muted)] sm:text-base">
                  S1 Teknologi Informasi
                </p>

                <p className="mt-5 max-w-2xl text-[15px] leading-7 text-[var(--muted)]">
                  Mempelajari dan penerapan teknologi informasi, meliputi
                  pemrograman, pengembangan perangkat lunak dan web,
                  pengelolaan basis data, analisis sistem, serta perancangan
                  antarmuka dan pengalaman pengguna. Mengembangkan berbagai
                  proyek aplikasi dan website secara individu maupun tim
                  sebagai penerapan kemampuan teknis dan pemecahan masalah.
                </p>

                <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2.5">
                  {AREAS.map((item) => (
                    <li
                      key={item}
                      className="group/area flex items-center gap-2.5 text-sm font-medium text-[var(--muted)] transition-colors duration-200 hover:text-[var(--accent)]"
                    >
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 bg-[#f5b800] transition-transform duration-300 group-hover/area:scale-150"
                        style={{ clipPath: HEX_CLIP }}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <GpaBadge reduced={reduced} />
            </div>
          </Entry>

          {/* --- Label sertifikasi --- */}
          <Entry node={false} divider={false} reduced={reduced}>
            <div className="-mt-1">
              <p className="text-lg font-semibold text-[var(--foreground)] sm:text-xl">
                Certifications
              </p>
              <p className="mt-1.5 max-w-sm text-sm leading-6 text-[var(--muted)]">
                Selected courses and credentials from continuous learning.
              </p>
            </div>
          </Entry>

          {/* --- Sertifikasi --- */}
          {certifications.map((certificate, index) => (
            <Entry
              key={`${certificate.name}-${index}`}
              year={certificate.year}
              last={index === certifications.length - 1}
              divider={index !== certifications.length - 1}
              reduced={reduced}
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-8">
                <div className="min-w-0">
                  <h4 className="text-base font-semibold leading-snug text-[var(--foreground)] transition-transform duration-300 group-hover:translate-x-1 sm:text-lg">
                    {certificate.name}
                  </h4>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {certificate.issuer}
                  </p>
                </div>

                {certificate.credentialUrl && (
                  <a
                    href={certificate.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group/link flex w-fit shrink-0 items-center gap-2 text-sm font-semibold text-[var(--foreground)] transition-colors duration-200 hover:text-[var(--accent)] ${focusRing}`}
                  >
                    View credential
                    <ExternalLink
                      size={14}
                      className="transition-transform duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                    />
                  </a>
                )}
              </div>
            </Entry>
          ))}
        </div>

        {/* ================= BOTTOM CTA ================= */}
        <motion.div
          {...reveal()}
          className="mt-12 flex flex-col justify-between gap-5 sm:mt-14 sm:flex-row sm:items-center"
        >
          <p className="text-sm font-medium text-[var(--muted)]">
            Learning never stops.
          </p>

          <a
            href="#skills"
            className={`group inline-flex w-fit items-center gap-4 text-sm font-bold text-[var(--foreground)] transition-colors hover:text-[var(--accent)] ${focusRing}`}
          >
            Explore my skills
            <span
              className="flex h-11 w-10 shrink-0 items-center justify-center bg-[var(--foreground)] text-[var(--background)] transition-colors duration-300 group-hover:bg-[#f5b800] group-hover:text-[#0b0b0b]"
              style={{ clipPath: HEX_CLIP }}
            >
              <ArrowDown
                size={16}
                strokeWidth={2.5}
                className="transition-transform duration-300 group-hover:translate-y-0.5"
              />
            </span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}