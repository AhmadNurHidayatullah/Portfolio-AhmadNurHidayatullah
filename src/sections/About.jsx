import { useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowDown } from "lucide-react";

/* =========================================================
   DATA
========================================================= */

const HEX_CLIP =
  "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";
const HEX_POINTS = "433,0 866,250 866,750 433,1000 0,750 0,250";
const EASE = [0.16, 1, 0.3, 1];

const STATEMENT = ["Turning", "ideas", "into", "functional", "digital", "solutions."];

const SKILLS = [
  ["Web", "Development"],
  ["Software", "Development"],
  ["API", "Development"],
  ["Database", "Management"],
  ["Front-End", "Development"],
  ["Back-End", "Development"],
  ["Full Stack", "Development"],
  ["UI/UX", "Design"],
  ["System", "Analysis"],
  ["Problem", "Solving"],
];
/* 3 + 4 + 3 = 10 sel, tersusun seperti sarang lebah */
const ROWS = [3, 4, 3];

const FACTS = [
  { label: "Focus", value: "Software, Web & Application Developer" },
  { label: "Experience", value: "Internship & Projects" },
  { label: "Based in", value: "Yogyakarta, Indonesia" },
];

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]";

/* =========================================================
   KALIMAT UTAMA: tiap kata menyala saat di-scroll
========================================================= */

function Word({ children, progress, range, underline, reduced }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  const scaleX = useTransform(progress, range, [0, 1]);

  return (
    <span className="relative inline-block">
      <motion.span
        className="inline-block"
        style={{ opacity: reduced ? 1 : opacity }}
      >
        {children}
      </motion.span>
      {underline && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-[0.04em] h-[0.1em] origin-left bg-[var(--accent)]"
          style={{ scaleX: reduced ? 1 : scaleX }}
        />
      )}
    </span>
  );
}

function Statement({ reduced }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.5"],
  });
  const n = STATEMENT.length;

  return (
    <h5
      ref={ref}
      aria-label={STATEMENT.join(" ")}
      className="display-text normal-case flex max-w-4xl flex-wrap gap-x-[0.26em] text-[clamp(2.4rem,8.2vw,6rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-[var(--foreground)]"
    >
      {STATEMENT.map((word, i) => {
        const start = (i / n) * 0.72;
        return (
          <Word
            key={word}
            progress={scrollYProgress}
            range={[start, start + 0.26]}
            underline={word === "ideas"}
            reduced={reduced}
          >
            {word}
          </Word>
        );
      })}
    </h5>
  );
}

/* =========================================================
   SARANG LEBAH KEAHLIAN
   Hover / fokus / tap: satu sel menyala, yang lain meredup.
========================================================= */

const clusterV = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};
const tileV = {
  hidden: { opacity: 0, scale: 0.55 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, ease: EASE },
  },
};

function Cluster({ reduced }) {
  const [active, setActive] = useState(null);
  let cursor = 0;

  return (
    <div
      style={{
        "--w": "clamp(64px, 20vw, 104px)",
        "--h": "calc(var(--w) * 1.1547)",
      }}
    >
      <motion.ul
        variants={clusterV}
        initial={reduced ? "visible" : "hidden"}
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        onPointerLeave={() => setActive(null)}
        className="mx-auto flex w-fit flex-col items-center"
        aria-label="Skills"
      >
        {ROWS.map((count, r) => {
          const items = SKILLS.slice(cursor, cursor + count);
          const base = cursor;
          cursor += count;
          return (
            <li
              key={r}
              className="flex justify-center"
              style={{
                marginTop: r === 0 ? 0 : "calc(var(--h) * -0.25 + 3.5px)",
              }}
            >
              <ul className="flex">
                {items.map((lines, k) => {
                  const index = base + k;
                  const isActive = active === index;
                  const dim = active !== null && !isActive;
                  return (
                    <motion.li
                      key={lines.join(" ")}
                      variants={tileV}
                      whileHover={reduced ? undefined : { scale: 1.1 }}
                      tabIndex={0}
                      onPointerEnter={(e) =>
                        e.pointerType === "mouse" && setActive(index)
                      }
                      onFocus={() => setActive(index)}
                      onBlur={() => setActive(null)}
                      onClick={() =>
                        setActive((a) => (a === index ? null : index))
                      }
                      className={`relative cursor-default select-none outline-none ${
                        isActive ? "z-10" : "z-0"
                      } ${focusRing}`}
                      style={{
                        width: "var(--w)",
                        height: "var(--h)",
                        margin: "0 2px",
                      }}
                    >
                      <div
                        className="absolute inset-0 transition-opacity duration-300"
                        style={{ opacity: dim ? 0.35 : 1 }}
                      >
                        {/* garis heksagon */}
                        <div
                          className="absolute inset-0 transition-colors duration-300"
                          style={{
                            clipPath: HEX_CLIP,
                            background: isActive
                              ? "var(--accent)"
                              : "var(--border)",
                          }}
                        />
                        {/* isi heksagon */}
                        <div
                          className="absolute inset-[1.5px] transition-colors duration-300"
                          style={{
                            clipPath: HEX_CLIP,
                            background: isActive
                              ? "var(--accent)"
                              : "var(--card)",
                          }}
                        />
                        <span
                          className="absolute inset-0 flex items-center justify-center px-[14%] text-center font-semibold leading-[1.15] transition-colors duration-300"
                          style={{
                            fontSize:
                              "clamp(8.5px, calc(var(--w) * 0.115), 12px)",
                            color: isActive ? "#0b0b0b" : "var(--muted)",
                          }}
                        >
                          <span>
                            {lines[0]}
                            <br />
                            {lines[1]}
                          </span>
                        </span>
                      </div>
                    </motion.li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </motion.ul>
    </div>
  );
}

/* =========================================================
   ABOUT
========================================================= */

export default function About() {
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
      id="about"
      className="relative overflow-hidden bg-[var(--background)] py-20 text-[var(--foreground)] transition-colors duration-300 sm:py-28 lg:py-36"
    >
      {/* ===== Heksagon dekoratif (bergerak & berputar saat scroll) ===== */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 866 1000"
        className="pointer-events-none absolute -right-24 top-24 h-[340px] w-[295px] sm:-right-16 sm:h-[460px] sm:w-[398px]"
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
        className="pointer-events-none absolute -left-16 bottom-16 h-[200px] w-[173px] sm:h-[260px] sm:w-[225px]"
        style={reduced ? undefined : { y: hexB_Y, rotate: hexB_R }}
      >
        <polygon
          points={HEX_POINTS}
          fill="none"
          stroke="#f5b800"
          strokeOpacity="0.45"
          strokeWidth="2"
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
            About me
          </h2>
          <span className="h-px flex-1 bg-[var(--border)]" />
        </motion.div>

        {/* ================= KALIMAT UTAMA ================= */}
        <div className="mb-16 sm:mb-20 lg:mb-28">
          <Statement reduced={reduced} />
        </div>

        {/* ================= KONTEN ================= */}
        <div className="grid min-w-0 gap-14 lg:grid-cols-2 lg:gap-x-20 lg:gap-y-12 xl:gap-x-28">
          {/* --- Bio --- */}
          <motion.div
            {...reveal()}
            className="min-w-0 lg:col-start-1 lg:row-start-1"
          >
            <p className="text-lg leading-8 text-[var(--foreground)] sm:text-xl sm:leading-9">
              Saya merupakan fresh graduate Teknologi Informasi yang memiliki
              ketertarikan pada Web Development, Software Development, dan
              UI/UX Design.
            </p>
            <p className="mt-5 max-w-xl text-[15px] leading-7 text-[var(--muted)]">
              Terbiasa terlibat dalam proses pengembangan aplikasi, mulai dari
              analisis kebutuhan, perancangan alur sistem dan antarmuka,
              implementasi fitur, pengembangan REST API, hingga pengujian
              aplikasi. Saya senang mempelajari teknologi baru dan
              mengembangkan solusi digital yang fungsional, terstruktur, serta
              mudah digunakan.
            </p>
          </motion.div>

          {/* --- Sarang lebah keahlian --- */}
          <motion.div
            {...reveal(0.1)}
            className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1"
          >
            <p className="mb-6 text-sm font-medium text-[var(--muted)] lg:text-center">
              Things I work with
            </p>
            <Cluster reduced={reduced} />
          </motion.div>

          {/* --- Fakta singkat + CTA --- */}
          <motion.div
            {...reveal(0.1)}
            className="min-w-0 lg:col-start-1 lg:row-start-2"
          >
            <dl className="border-t border-[var(--border)]">
              {FACTS.map(({ label, value }) => (
                <div
                  key={label}
                  className="group relative flex items-baseline justify-between gap-6 border-b border-[var(--border)] py-4 sm:py-5"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-[var(--accent)] transition-transform duration-500 group-hover:scale-x-100"
                  />
                  <dt className="text-sm text-[var(--muted)]">{label}</dt>
                  <dd className="text-right text-sm font-semibold text-[var(--foreground)] sm:text-base">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <a
              href="#projects"
              className={`group mt-8 inline-flex w-fit items-center gap-4 text-sm font-bold text-[var(--foreground)] transition-colors hover:text-[var(--accent)] ${focusRing}`}
            >
              Explore my work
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
      </div>
    </section>
  );
}