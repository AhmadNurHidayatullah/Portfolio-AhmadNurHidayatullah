import { memo, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { skills } from "../data/skills";

const EASE = "ease-[cubic-bezier(.2,.7,.2,1)]";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Hanya render satu layout (desktop atau mobile), bukan keduanya */
const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches
  );
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    setMatches(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
};

/* Daftar skill sebagai baris besar; garis accent menyapu saat hover */
const ItemRows = memo(({ items, size = "lg" }) => (
  <ul>
    {items.map((name) => (
      <li
        key={name}
        className="group/row relative border-b border-[var(--border)]"
      >
        <span
          className={`
            block py-3.5 font-semibold tracking-[-0.035em] text-[var(--foreground)]
            transition-all duration-300 group-hover/row:translate-x-3
            group-hover/row:text-[var(--accent)] motion-reduce:transition-none
            ${size === "lg" ? "text-3xl sm:py-4 xl:text-[2rem]" : "text-xl"}
          `}
        >
          {name}
        </span>
        <span
          aria-hidden="true"
          className={`
            absolute -bottom-px left-0 h-px w-full origin-left scale-x-0
            bg-[var(--accent)] transition-transform duration-500 ${EASE}
            group-hover/row:scale-x-100 motion-reduce:transition-none
          `}
        />
      </li>
    ))}
  </ul>
));
ItemRows.displayName = "ItemRows";

const Skills = () => {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [inView, setInView] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0); // desktop: hasil scrollspy
  const [openIndex, setOpenIndex] = useState(0); // mobile: accordion
  const sectionRef = useRef(null);
  const chapterRefs = useRef([]);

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

  /* Scrollspy: bab mana yang sedang melewati tengah layar */
  useEffect(() => {
    if (!isDesktop) return;
    const nodes = chapterRefs.current.filter(Boolean);
    if (!nodes.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveIndex(Number(entry.target.dataset.index));
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [isDesktop]);

  const goTo = (i) => {
    chapterRefs.current[i]?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "center",
    });
  };

  const lineClass = `block transition-transform duration-[550ms] ${EASE} motion-reduce:transition-none ${
    inView ? "translate-y-0" : "translate-y-full"
  }`;

  return (
    /* overflow-clip (bukan overflow-hidden) agar position: sticky tetap bekerja */
    <section
      id="skills"
      ref={sectionRef}
      className="
        relative overflow-clip bg-[var(--background)] pb-14 pt-8
        text-[var(--foreground)] transition-colors duration-300
        sm:pb-20 sm:pt-12 md:pb-24 md:pt-14 lg:pb-28 lg:pt-16
      "
    >
      <div className="container-custom">
        {/* Header */}
        <div className="mb-10 flex flex-col gap-4 sm:mb-12 lg:mb-16 lg:flex-row lg:items-end lg:justify-between">
          <h2
            className="
              text-[clamp(2.25rem,8vw,4.5rem)] font-semibold
              leading-[0.92] tracking-[-0.05em]
            "
          >
            <span className="block overflow-hidden pb-1">
              <span className={lineClass}>Tools, skills</span>
            </span>
            <span className="block overflow-hidden pb-1.5">
              <span className={lineClass} style={{ transitionDelay: "60ms" }}>
                &amp; curiosity.
              </span>
            </span>
          </h2>

          <p
            className={`max-w-xs text-sm leading-6 text-[var(--muted)] transition-opacity delay-150 duration-500 motion-reduce:transition-none sm:text-base sm:leading-7 ${
              inView ? "opacity-100" : "opacity-0"
            }`}
          >
            Teknologi yang saya gunakan untuk merancang, membangun, dan
            menguji solusi digital.
          </p>
        </div>

        {/* ===== Desktop: indeks menempel di kiri, daftar bergulir di kanan ===== */}
        {isDesktop ? (
        <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-16 xl:gap-24">
          <nav aria-label="Kategori skill" className="sticky top-28 self-start">
            <ul className="flex flex-col gap-2">
              {skills.map((group, i) => {
                const active = i === activeIndex;
                return (
                  <li key={group.category}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={active ? "true" : undefined}
                      className="
                        group/toc flex items-center gap-4 text-left
                        focus-visible:outline focus-visible:outline-2
                        focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]
                      "
                    >
                      <span
                        aria-hidden="true"
                        className={`
                          h-[2px] bg-[var(--accent)] transition-all duration-500 ${EASE}
                          motion-reduce:transition-none
                          ${active ? "w-10 opacity-100" : "w-0 opacity-0"}
                        `}
                      />
                      <span
                        className={`
                          text-[clamp(2rem,3.6vw,3.25rem)] font-semibold leading-[1.1]
                          tracking-[-0.05em] transition-colors duration-500
                          motion-reduce:transition-none
                          ${
                            active
                              ? "text-[var(--foreground)]"
                              : "text-[var(--muted-dark)] group-hover/toc:text-[var(--muted)]"
                          }
                        `}
                      >
                        {group.category}
                      </span>
                      <span className="self-start pt-3 text-xs tabular-nums text-[var(--muted)]">
                        {group.items.length}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div>
            {skills.map((group, i) => (
              <div
                key={group.category}
                ref={(el) => (chapterRefs.current[i] = el)}
                data-index={i}
                className={`
                  min-h-[45svh] pb-14 transition-opacity duration-500
                  motion-reduce:transition-none
                  ${i === activeIndex ? "opacity-100" : "opacity-35"}
                `}
              >
                <p className="mb-3 border-t border-[var(--border)] pt-4 text-sm text-[var(--accent)]">
                  {group.category}
                </p>
                <ItemRows items={group.items} />
              </div>
            ))}
          </div>
        </div>

        ) : (
        /* ===== Mobile & tablet: accordion ===== */
        <div className="border-t border-[var(--border)]">
          {skills.map((group, i) => {
            const open = i === openIndex;
            return (
              <div key={group.category} className="border-b border-[var(--border)]">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenIndex(open ? -1 : i)}
                  className="
                    flex w-full items-center justify-between gap-4 py-6 text-left
                    focus-visible:outline focus-visible:outline-2
                    focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)]
                    sm:py-8
                  "
                >
                  <span
                    className={`
                      text-[clamp(2rem,9vw,3rem)] font-semibold leading-none
                      tracking-[-0.05em] transition-colors duration-300
                      motion-reduce:transition-none
                      ${open ? "text-[var(--accent)]" : "text-[var(--foreground)]"}
                    `}
                  >
                    {group.category}
                  </span>

                  <span className="flex shrink-0 items-center gap-3 text-xs text-[var(--muted)]">
                    <span className="tabular-nums">{group.items.length}</span>
                    <span
                      aria-hidden="true"
                      className="relative block h-3.5 w-3.5"
                    >
                      <span className="absolute left-0 top-1/2 h-px w-full bg-current" />
                      <span
                        className={`absolute left-1/2 top-0 h-full w-px bg-current transition-transform duration-300 motion-reduce:transition-none ${
                          open ? "scale-y-0" : "scale-y-100"
                        }`}
                      />
                    </span>
                  </span>
                </button>

                <div
                  className={`
                    grid transition-[grid-template-rows] duration-500 ${EASE}
                    motion-reduce:transition-none
                    ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}
                  `}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="pb-6">
                      <ItemRows items={group.items} size="sm" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )}

        {/* Bawah */}
        <div className="mt-10 flex sm:mt-14 sm:justify-end">
          <a
            href="#projects"
            className="
              group flex w-fit items-center gap-3 text-sm font-medium
              text-[var(--foreground)] transition-colors hover:text-[var(--accent)]
              focus-visible:outline focus-visible:outline-2
              focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]
            "
          >
            <span className="border-b border-[var(--accent)] pb-0.5">
              Lihat karya saya
            </span>
            <span
              className="
                flex h-9 w-9 shrink-0 items-center justify-center rounded-full
                bg-[var(--accent)] text-[var(--selection-text)]
                transition-transform duration-300 ease-out
                group-hover:-translate-y-1 group-hover:translate-x-1
                motion-reduce:transition-none sm:h-8 sm:w-8
              "
            >
              <ArrowUpRight size={15} />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default Skills;