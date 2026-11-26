import { Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const navItems = [
  { name: "Home", href: "#home" },
  { name: "About", href: "#about" },
  { name: "Education", href: "#education" },
  { name: "Projects", href: "#projects" },
  { name: "Skills", href: "#skills" },
  { name: "CV", href: "#cv" },
  { name: "Contact", href: "#contact" },
];

const EMAIL = "ahmadnurhidayatulla@gmail.com";

const socials = [
  { name: "LinkedIn", href: "https://www.linkedin.com/in/ahmad-nurhidayatullah-853502341" },
  { name: "GitHub", href: "https://github.com/AhmadNurHidayatullah" },
  { name: "Instagram", href: "https://www.instagram.com/ahmadnurop" },
];
const EASE = "ease-[cubic-bezier(.2,.7,.2,1)]";

const styles = `
@keyframes nav-swap {
  from { opacity: 0; transform: translateY(100%); }
  to   { opacity: 1; transform: translateY(0); }
}
.nav-swap { animation: nav-swap 450ms cubic-bezier(.2,.7,.2,1) both; }
@media (prefers-reduced-motion: reduce) { .nav-swap { animation: none; } }
`;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const formatTime = () =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(new Date());

function Navbar() {
  /* ---------- Tema (logika asli dipertahankan) ---------- */
  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) return savedTheme === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  /* ---------- State ---------- */
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const [time, setTime] = useState(formatTime);

  const railFillRef = useRef(null);
  const progressRef = useRef(null);
  const menuOpenRef = useRef(false);
  menuOpenRef.current = menuOpen;

  const activeItem = navItems.find((i) => i.href.slice(1) === activeId) ?? navItems[0];

  /* ---------- Jam WIB ---------- */
  useEffect(() => {
    const id = setInterval(() => setTime(formatTime()), 30000);
    return () => clearInterval(id);
  }, []);

  /* ---------- Scroll: progress rail, sembunyi saat scroll turun ---------- */
  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;

      if (progressRef.current) {
        const r = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        progressRef.current.style.transform = `scaleX(${r})`;
      }

      if (railFillRef.current) {
        const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        railFillRef.current.style.transform = `scaleY(${ratio})`;
      }

      setScrolled(y > 24);

      if (!prefersReducedMotion() && !menuOpenRef.current) {
        const delta = y - lastY;
        if (y > 160 && delta > 6) setHidden(true);
        else if (delta < -6 || y <= 160) setHidden(false);
      }
      lastY = y;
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

  /* ---------- Scrollspy ---------- */
  useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.href.slice(1)))
      .filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  /* ---------- Escape + kunci scroll saat menu terbuka ---------- */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);
  const circleOrigin =
    typeof window !== "undefined" && window.innerWidth < 640
      ? "calc(100% - 2.5rem) 2rem"
      : "calc(100% - 4.5rem) 2.25rem";

  return (
    <>
      <style>{styles}</style>

      {/* ================= Top bar minimal ================= */}
      <header
        className={`
          fixed inset-x-0 top-0 z-50 transition-transform duration-500 ${EASE}
          motion-reduce:transition-none
          ${hidden ? "-translate-y-full" : "translate-y-0"}
        `}
      >
        <div
          aria-hidden="true"
          className={`
            absolute inset-0 border-b bg-[var(--navbar-bg)] backdrop-blur-xl
            transition-all duration-500 motion-reduce:transition-none
            ${
              scrolled && !menuOpen
                ? "border-[var(--border)] opacity-100"
                : "border-transparent opacity-0"
            }
          `}
        />

        {/* Progress baca untuk layar tanpa rail */}
        <div
          aria-hidden="true"
          ref={progressRef}
          className={`absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-[var(--accent)] transition-opacity duration-300 lg:hidden ${
            scrolled && !menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        <nav
          aria-label="Navigasi utama"
          className={`
            container-custom relative grid grid-cols-[1fr_auto_1fr] items-center
            transition-[height] duration-500 motion-reduce:transition-none
            ${scrolled ? "h-14 lg:h-16" : "h-16 lg:h-20"}
          `}
        >
          {/* Logo */}
          <a
            href="#home"
            onClick={closeMenu}
            aria-label="AH, ke beranda"
            className="
              group w-fit text-lg font-black tracking-tight text-[var(--foreground)] sm:text-xl
              focus-visible:outline focus-visible:outline-2
              focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]
            "
          >
            <span className="inline-block text-[var(--accent)] transition-transform duration-300 group-hover:-translate-x-1.5 motion-reduce:transition-none">
              &lt;
            </span>
            AH
            <span className="inline-block text-[var(--accent)] transition-transform duration-300 group-hover:translate-x-1.5 motion-reduce:transition-none">
              /&gt;
            </span>
          </a>

          {/* Tengah: section yang sedang dibaca */}
          <div
            className="flex items-center gap-2.5 text-xs font-medium text-[var(--muted)] sm:text-sm"
            aria-live="polite"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            <span className="block overflow-hidden">
              <span key={activeItem.name} className="nav-swap block text-[var(--foreground)]">
                {activeItem.name}
              </span>
            </span>
          </div>

          {/* Kanan */}
          <div className="flex items-center justify-end gap-2 sm:gap-3">
            <span className="mr-2 hidden text-xs tabular-nums text-[var(--muted)] lg:block">
              {time} WIB
            </span>

            <button
              onClick={() => setDarkMode((prev) => !prev)}
              className="
                relative flex h-9 w-9 items-center justify-center overflow-hidden
                rounded-full border border-[var(--border)] bg-[var(--card)]
                text-[var(--foreground)] transition-colors duration-300
                hover:border-[var(--accent)] hover:text-[var(--accent)]
                focus-visible:outline focus-visible:outline-2
                focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]
              "
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              <Sun
                size={16}
                className={`absolute transition-all duration-500 ${EASE} motion-reduce:transition-none ${
                  darkMode ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-0 opacity-0"
                }`}
              />
              <Moon
                size={16}
                className={`absolute transition-all duration-500 ${EASE} motion-reduce:transition-none ${
                  darkMode ? "-rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
                }`}
              />
            </button>

            <button
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className="
                flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] sm:w-auto sm:justify-start sm:gap-3
                bg-[var(--card)] text-xs font-semibold sm:pl-4 sm:pr-3.5
                text-[var(--foreground)] transition-colors duration-300
                hover:border-[var(--accent)]
                focus-visible:outline focus-visible:outline-2
                focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]
              "
            >
              <span className="hidden min-w-[2.25rem] text-left sm:block">
                {menuOpen ? "Tutup" : "Menu"}
              </span>
              <span className="flex flex-col gap-[4px]" aria-hidden="true">
                <span
                  className={`block h-px w-3.5 bg-current transition-transform duration-300 motion-reduce:transition-none ${
                    menuOpen ? "translate-y-[2.5px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-px w-3.5 bg-current transition-transform duration-300 motion-reduce:transition-none ${
                    menuOpen ? "-translate-y-[2.5px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* ================= Rail section di tepi kanan (desktop) ================= */}
      <nav
        aria-label="Navigasi section"
        className={`
          group/rail fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 lg:block
          transition-opacity duration-500 xl:right-6
          ${menuOpen ? "pointer-events-none opacity-0" : "opacity-100"}
        `}
      >
        <div className="relative py-1">
          {/* Garis + isi progress */}
          <span
            aria-hidden="true"
            className="absolute bottom-0 right-0 top-0 w-px bg-[var(--border)]"
          />
          <span
            aria-hidden="true"
            ref={railFillRef}
            className="absolute bottom-0 right-0 top-0 w-px origin-top scale-y-0 bg-[var(--accent)]"
          />

          <ul className="flex flex-col gap-1">
            {navItems.map((item) => {
              const id = item.href.slice(1);
              const isActive = id === activeId;
              return (
                <li key={item.name}>
                  <a
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className="
                      group/item flex items-center justify-end gap-3 py-2
                      focus-visible:outline-none
                    "
                  >
                    <span
                      className={`
                        whitespace-nowrap bg-[var(--background)]/80 px-2 py-0.5 text-xs
                        font-medium backdrop-blur-sm transition-all duration-300
                        motion-reduce:transition-none
                        group-focus-visible/item:text-[var(--accent)]
                        ${
                          isActive
                            ? "translate-x-0 text-[var(--foreground)] opacity-100"
                            : "translate-x-2 text-[var(--muted)] opacity-0 group-hover/rail:translate-x-0 group-hover/rail:opacity-100 group-focus-within/rail:translate-x-0 group-focus-within/rail:opacity-100"
                        }
                        group-hover/item:!text-[var(--accent)]
                      `}
                    >
                      {item.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`
                        relative z-10 h-px transition-all duration-300 ${EASE}
                        motion-reduce:transition-none
                        group-hover/item:w-6 group-hover/item:bg-[var(--accent)]
                        group-focus-visible/item:w-6 group-focus-visible/item:bg-[var(--accent)]
                        ${isActive ? "w-7 bg-[var(--accent)]" : "w-3 bg-[var(--muted-dark)]"}
                      `}
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* ================= Menu layar penuh ================= */}
      <div
        id="site-menu"
        aria-hidden={!menuOpen}
        className={`
          fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto overscroll-contain
          bg-[var(--background)] px-[max(1.25rem,5vw)] pb-6 pt-20 sm:pb-8 sm:pt-24
          ${menuOpen ? "visible" : "invisible"}
        `}
        style={{
          clipPath: `circle(${menuOpen ? "150%" : "0%"} at ${circleOrigin})`,
          transition: prefersReducedMotion()
            ? "none"
            : `clip-path 800ms cubic-bezier(.2,.7,.2,1), visibility 0s linear ${
                menuOpen ? "0s" : "800ms"
              }`,
        }}
      >
        <div className="container-custom !px-0">
          <ul className="group/menu flex flex-col">
            {navItems.map((item, index) => {
              const id = item.href.slice(1);
              const isActive = id === activeId;
              return (
                <li
                  key={item.name}
                  className="overflow-hidden border-b border-[var(--border)] first:border-t"
                >
                  <a
                    href={item.href}
                    onClick={closeMenu}
                    tabIndex={menuOpen ? 0 : -1}
                    className={`
                      group/link flex items-center justify-between gap-6 py-1.5 sm:py-2
                      font-semibold
                      leading-none tracking-[-0.055em]
                      transition-all duration-700 ${EASE} motion-reduce:transition-none
                      hover:!text-[var(--accent)]
                      group-hover/menu:text-[var(--muted-dark)]
                      focus-visible:outline focus-visible:outline-2
                      focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)]
                      ${isActive ? "text-[var(--accent)]" : "text-[var(--foreground)]"}
                      ${menuOpen ? "translate-y-0" : "translate-y-full"}
                    `}
                    style={{
                      transitionDelay: menuOpen ? `${200 + index * 60}ms` : "0ms",
                      fontSize:
                        "clamp(1.75rem, min(10vw, calc((100svh - 18rem) / 7)), 6.5rem)",
                    }}
                  >
                    <span className="transition-transform duration-500 group-hover/link:translate-x-3 motion-reduce:transition-none">
                      {item.name}
                    </span>
                    <span
                      className={`hidden text-sm font-medium tracking-normal sm:block ${
                        isActive ? "text-[var(--accent)]" : "text-transparent"
                      }`}
                    >
                      Kamu di sini
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <div
          className={`
            container-custom !px-0 pt-5 transition-opacity delay-500 duration-700
            motion-reduce:transition-none
            ${menuOpen ? "opacity-100" : "opacity-0"}
          `}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <a
              href={`mailto:${EMAIL}`}
              tabIndex={menuOpen ? 0 : -1}
              className="w-fit break-all text-sm text-[var(--foreground)] underline decoration-[var(--accent)] underline-offset-4 transition-colors hover:text-[var(--accent)]"
            >
              {EMAIL}
            </a>

            <ul className="flex gap-5 text-sm text-[var(--muted)]">
              {socials.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={menuOpen ? 0 : -1}
                    className="transition-colors hover:text-[var(--accent)]"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Tombol tutup di jangkauan jempol (mobile) */}
          <button
            type="button"
            onClick={closeMenu}
            tabIndex={menuOpen ? 0 : -1}
            className="
              mt-5 flex w-full items-center justify-center gap-2 border
              border-[var(--border)] bg-[var(--card)] py-3.5 text-sm font-medium
              text-[var(--foreground)] transition-colors hover:border-[var(--accent)]
              focus-visible:outline focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]
              sm:hidden
            "
          >
            Tutup menu
          </button>
        </div>
      </div>
    </>
  );
}

export default Navbar;