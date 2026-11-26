import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine, ArrowUpRight } from "lucide-react";

const CV_URL = "/cv/AhmadNurHidayatullah-Programmer.pdf";
const EASE = "ease-[cubic-bezier(.2,.7,.2,1)]";

const sections = ["Pendidikan", "Pengalaman", "Kemampuan", "Organisasi", "Project"];

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Satu lembar kertas: ukuran font memakai cqw agar semuanya
   ikut mengecil/membesar proporsional dengan lebar kertas. */
const Sheet = () => (
  <div
    className="absolute inset-0 flex flex-col border border-[var(--border)] bg-[var(--card)] p-[9%] shadow-[0_30px_70px_-30px_color-mix(in_srgb,var(--accent)_28%,transparent)]"
    style={{ containerType: "inline-size" }}
  >
    <p className="font-semibold leading-none tracking-[-0.04em]" style={{ fontSize: "8.2cqw" }}>
      Ahmad Nur
      <br />
      Hidayatullah
    </p>
    <p className="mt-[2.5cqw] text-[var(--muted)]" style={{ fontSize: "3.6cqw" }}>
      Programmer
    </p>
    <span className="mt-[4cqw] block h-[0.8cqw] w-[14cqw] bg-[var(--accent)]" />

    <div className="mt-[7cqw] flex flex-1 flex-col gap-[5.2cqw]">
      {sections.map((title, i) => (
        <div key={title}>
          <p className="font-semibold" style={{ fontSize: "3.4cqw" }}>
            {title}
          </p>
          <div className="mt-[1.8cqw] space-y-[1.5cqw]">
            {[0, 1].map((line) => (
              <span
                key={line}
                className={`
                  block h-[1.2cqw] bg-[var(--border)] transition-[width] duration-700 ${EASE}
                  motion-reduce:transition-none
                  ${line === 0 ? "w-[78%] group-hover/doc:w-full" : "w-[52%] group-hover/doc:w-[84%]"}
                `}
                style={{ transitionDelay: `${i * 70 + line * 40}ms` }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>

    <p className="text-[var(--muted-dark)]" style={{ fontSize: "2.8cqw" }}>
      AhmadNurHidayatullah-Programmer.pdf
    </p>
  </div>
);

const CV = () => {
  const [inView, setInView] = useState(false);
  const sectionRef = useRef(null);
  const tiltRef = useRef(null);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px -8% 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  /* Tumpukan kertas miring mengikuti kursor (hanya mouse) */
  const tilt = (e) => {
    const el = tiltRef.current;
    if (!el || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(1100px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg)`;
  };
  const untilt = () => {
    if (tiltRef.current) {
      tiltRef.current.style.transform = "perspective(1100px) rotateY(0deg) rotateX(0deg)";
    }
  };

  const lineClass = `block transition-transform duration-[550ms] ${EASE} motion-reduce:transition-none ${
    inView ? "translate-y-0" : "translate-y-full"
  }`;

  const reveal = (delay = 0) => ({
    className: `transition-all duration-500 ${EASE} motion-reduce:transition-none ${
      inView ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
    }`,
    style: { transitionDelay: inView ? `${delay}ms` : "0ms" },
  });

  return (
    <section
      id="cv"
      ref={sectionRef}
      className="
        relative overflow-hidden bg-[var(--background)] pb-16 pt-8
        text-[var(--foreground)] transition-colors duration-300
        sm:pb-20 sm:pt-12 md:pb-24 md:pt-14 lg:pb-28 lg:pt-16
      "
    >
      <div className="container-custom">
        <div className="grid min-w-0 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-16 xl:gap-24">
          {/* Teks + aksi */}
          <div className="min-w-0">
            <h2 className="text-[clamp(2.5rem,8.5vw,4.75rem)] font-semibold leading-[0.92] tracking-[-0.055em]">
              <span className="block overflow-hidden pb-1">
                <span className={lineClass}>Want the</span>
              </span>
              <span className="block overflow-hidden pb-1.5">
                <span className={lineClass} style={{ transitionDelay: "60ms" }}>
                  full picture?
                </span>
              </span>
            </h2>

            <p
              className={`mt-6 max-w-md text-sm leading-6 text-[var(--muted)] sm:text-base sm:leading-7 ${reveal(150).className}`}
              style={reveal(150).style}
            >
              Lihat CV saya untuk informasi lebih lengkap mengenai pendidikan,
              pengalaman, kemampuan, organisasi, dan project yang pernah saya
              kerjakan.
            </p>

            <div
              className={`mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap ${reveal(220).className}`}
              style={reveal(220).style}
            >
              <a
                href={CV_URL}
                download
                className="
                  group inline-flex items-center justify-between gap-4
                  bg-[var(--accent)] px-6 py-4 text-sm font-semibold
                  text-[var(--selection-text)] transition-[filter] duration-300
                  hover:brightness-110 sm:justify-start
                  focus-visible:outline focus-visible:outline-2
                  focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]
                "
              >
                Unduh CV
                <ArrowDownToLine
                  size={17}
                  className="transition-transform duration-300 group-hover:translate-y-0.5 motion-reduce:transition-none"
                />
              </a>

              <a
                href={CV_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  group inline-flex items-center justify-between gap-4 border
                  border-[var(--border)] px-6 py-4 text-sm font-semibold
                  transition-colors duration-300 hover:border-[var(--accent)]
                  hover:text-[var(--accent)] sm:justify-start
                  focus-visible:outline focus-visible:outline-2
                  focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]
                "
              >
                Lihat di tab baru
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </a>
            </div>
          </div>

          {/* Tumpukan kertas */}
          <div
            className={`flex justify-center lg:justify-end ${reveal(300).className}`}
            style={reveal(300).style}
          >
            <a
              href={CV_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Buka CV Ahmad Nur Hidayatullah (PDF)"
              onMouseMove={tilt}
              onMouseLeave={untilt}
              className="
                group/doc block w-full max-w-[17rem] px-2 sm:max-w-[20rem] lg:max-w-[22rem]
                focus-visible:outline focus-visible:outline-2
                focus-visible:outline-offset-8 focus-visible:outline-[var(--accent)]
              "
            >
              <div
                ref={tiltRef}
                className={`relative aspect-[1/1.414] will-change-transform transition-transform duration-300 ease-out motion-reduce:transition-none`}
              >
                {/* Lembar belakang: membuka seperti kipas saat hover */}
                <span
                  aria-hidden="true"
                  className={`
                    absolute inset-0 -translate-x-[3%] translate-y-[2%] -rotate-[4deg]
                    border border-[var(--border)] bg-[var(--card)] opacity-70
                    transition-transform duration-500 ${EASE}
                    group-hover/doc:-translate-x-[11%] group-hover/doc:-rotate-[9deg]
                    motion-reduce:transition-none
                  `}
                />
                <span
                  aria-hidden="true"
                  className={`
                    absolute inset-0 translate-x-[3%] translate-y-[1%] rotate-[3deg]
                    border border-[var(--border)] bg-[var(--card)] opacity-85
                    transition-transform duration-500 ${EASE}
                    group-hover/doc:translate-x-[11%] group-hover/doc:rotate-[7deg]
                    motion-reduce:transition-none
                  `}
                />

                {/* Lembar depan */}
                <div
                  className={`
                    absolute inset-0 transition-transform duration-500 ${EASE}
                    group-hover/doc:-translate-y-[2%] motion-reduce:transition-none
                  `}
                >
                  <Sheet />

                  <span
                    className={`
                      absolute bottom-[5%] right-[7%] flex items-center gap-2
                      bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold
                      text-[var(--selection-text)] opacity-0 transition-all
                      duration-300 group-hover/doc:opacity-100
                      [@media(hover:none)]:opacity-100
                      motion-reduce:transition-none
                    `}
                  >
                    Buka PDF
                    <ArrowUpRight size={13} />
                  </span>
                </div>
              </div>
            </a>
          </div>
        </div>

        {/* Penutup */}
        <p className="mt-14 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted)] sm:mt-16 sm:text-sm">
          Web Development · Software Development · Full Stack · UI/UX Design
        </p>
      </div>
    </section>
  );
};

export default CV;