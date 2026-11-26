import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, RotateCcw } from "lucide-react";

const EMAIL = "ahmadnurhidayatulla@gmail.com";
const EASE = "ease-[cubic-bezier(.2,.7,.2,1)]";

const topics = ["Peluang kerja", "Kolaborasi", "Sekadar menyapa"];

const roles = [
  "Junior Programmer",
  "Web Development",
  "Software Development",
  "Frontend Development",
  "Backend Development",
  "Full Stack Development",
  "System Analysis",
  "Quality Assurance",
  "UI/UX Design",
];

const socials = [
  {
    name: "LinkedIn",
    handle: "ahmad-nurhidayatullah",
    href: "https://www.linkedin.com/in/ahmad-nurhidayatullah-853502341",
  },
  {
    name: "GitHub",
    handle: "AhmadNurHidayatullah",
    href: "https://github.com/AhmadNurHidayatullah",
  },
  {
    name: "Instagram",
    handle: "@ahmadnurop",
    href: "https://www.instagram.com/ahmadnurop",
  },
];

const styles = `
@keyframes chat-pop {
  from { opacity: 0; transform: translateY(10px) scale(.98); }
  to   { opacity: 1; transform: none; }
}
@keyframes chat-dot {
  0%, 60%, 100% { transform: translateY(0); opacity: .35; }
  30%           { transform: translateY(-4px); opacity: 1; }
}
.chat-pop { animation: chat-pop 320ms cubic-bezier(.2,.7,.2,1) both; }
.chat-dot { animation: chat-dot 1.1s infinite ease-in-out; }
@media (prefers-reduced-motion: reduce) {
  .chat-pop, .chat-dot { animation: none; }
}
`;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const Contact = () => {
  const [inView, setInView] = useState(false);
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [phase, setPhase] = useState("idle"); // idle | topic | name | message | done
  const [data, setData] = useState({ topic: "", name: "", message: "" });
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);

  const sectionRef = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const idRef = useRef(0);
  const mounted = useRef(true);
  const started = useRef(false);
  const copyTimer = useRef(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(copyTimer.current);
    };
  }, []);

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

  /* ---------- Alur percakapan ---------- */

  const push = (from, text) =>
    setMessages((m) => [...m, { id: ++idRef.current, from, text }]);

  const say = async (text, delay = 700) => {
    setTyping(true);
    await wait(delay);
    if (!mounted.current) return;
    setTyping(false);
    push("bot", text);
  };

  const start = async () => {
    await say("Halo, saya Ahmad. Senang kamu mampir.", 500);
    await say("Kamu ingin membahas apa?", 800);
    if (mounted.current) setPhase("topic");
  };

  useEffect(() => {
    if (inView && !started.current) {
      started.current = true;
      start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  const chooseTopic = async (topic) => {
    setPhase("idle");
    setData((d) => ({ ...d, topic }));
    push("me", topic);
    await say("Siap. Boleh tahu namamu?");
    if (mounted.current) setPhase("name");
  };

  const submitName = async (skip = false) => {
    const name = skip ? "" : draft.trim();
    if (!skip && !name) return;
    setPhase("idle");
    setDraft("");
    setData((d) => ({ ...d, name }));
    push("me", skip ? "Lewati" : name);
    await say(
      name
        ? `Senang berkenalan, ${name}. Ceritakan singkat kebutuhanmu ya.`
        : "Tidak masalah. Ceritakan singkat kebutuhanmu ya."
    );
    if (mounted.current) setPhase("message");
  };

  const submitMessage = async () => {
    const message = draft.trim();
    if (!message) return;
    setPhase("idle");
    setDraft("");
    setData((d) => ({ ...d, message }));
    push("me", message);
    await say("Terima kasih, pesanmu sudah siap.", 600);
    await say("Kirim lewat email, atau salin alamatku dan hubungi kapan saja.", 800);
    if (mounted.current) setPhase("done");
  };

  const reset = () => {
    setMessages([]);
    setTyping(false);
    setDraft("");
    setData({ topic: "", name: "", message: "" });
    setPhase("idle");
    start();
  };

  const mailto = (() => {
    const { topic, name, message } = data;
    const subject = `Halo Ahmad: ${topic || "Pesan dari portfolio"}${name ? ` (${name})` : ""}`;
    const body = `${message}${name ? `\n\n${name}` : ""}`;
    return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  })();

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      /* Clipboard tidak tersedia */
    }
  };

  /* Gulir daftar pesan ke bawah (hanya di dalam kotak chat, bukan halaman) */
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [messages, typing]);

  useEffect(() => {
    if (phase === "name" || phase === "message") {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  const onEnter = (submit) => (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  /* ---------- Tampilan ---------- */

  const lineClass = `block transition-transform duration-[550ms] ${EASE} motion-reduce:transition-none ${
    inView ? "translate-y-0" : "translate-y-full"
  }`;

  const reveal = (delay = 0) => ({
    className: `transition-all duration-500 ${EASE} motion-reduce:transition-none ${
      inView ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
    }`,
    style: { transitionDelay: inView ? `${delay}ms` : "0ms" },
  });

  const sendButton = (onClick, disabled) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label="Kirim"
      className="
        flex h-10 w-10 shrink-0 items-center justify-center rounded-full
        bg-[var(--accent)] text-[var(--selection-text)] transition-all
        duration-300 hover:scale-105 disabled:scale-100 disabled:opacity-30
        focus-visible:outline focus-visible:outline-2
        focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]
        motion-reduce:transition-none
      "
    >
      <ArrowUpRight size={18} />
    </button>
  );

  const inputClass = `
    min-w-0 flex-1 resize-none border-0 border-b border-[var(--border)]
    bg-transparent py-2.5 text-base text-[var(--foreground)]
    placeholder:text-[var(--muted-dark)] transition-colors
    focus:border-[var(--accent)] focus:outline-none
  `;

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="
        relative overflow-hidden bg-[var(--background)] pb-16 pt-8
        text-[var(--foreground)] transition-colors duration-300
        sm:pb-20 sm:pt-12 md:pb-24 md:pt-14 lg:pb-28 lg:pt-16
      "
    >
      <style>{styles}</style>

      <div className="container-custom">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2 xl:gap-x-24">
          {/* Pengantar */}
          <div className="min-w-0 lg:self-end">
            <h2 className="text-[clamp(2.5rem,9vw,5.25rem)] font-semibold leading-[0.92] tracking-[-0.055em]">
              <span className="block overflow-hidden pb-1">
                <span className={lineClass}>Let&apos;s build</span>
              </span>
              <span className="block overflow-hidden pb-1.5">
                <span className={lineClass} style={{ transitionDelay: "60ms" }}>
                  something
                </span>
              </span>
              <span className="block overflow-hidden pb-1.5">
                <span className={lineClass} style={{ transitionDelay: "120ms" }}>
                  meaningful.
                </span>
              </span>
            </h2>

            <p
              className={`mt-6 max-w-md text-sm leading-6 text-[var(--muted)] sm:text-base sm:leading-7 ${reveal(150).className}`}
              style={reveal(150).style}
            >
              Saya terbuka untuk kesempatan kerja, kolaborasi, maupun project di
              bidang teknologi. Ngobrol singkat di samping, atau langsung kirim
              email.
            </p>
          </div>

          {/* Chat */}
          <div
            className={`min-w-0 border border-[var(--border)] bg-[var(--card)] lg:row-span-2 ${reveal(200).className}`}
            style={reveal(200).style}
          >
            {/* Bilah atas */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-[var(--selection-text)]">
                  AH
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-semibold">Ahmad</p>
                  <p className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                    Terbuka untuk project
                  </p>
                </div>
              </div>

              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  className="flex items-center gap-1.5 text-xs text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
                >
                  <RotateCcw size={13} />
                  Mulai ulang
                </button>
              )}
            </div>

            {/* Pesan */}
            <div
              ref={listRef}
              role="log"
              aria-live="polite"
              aria-label="Percakapan"
              className="flex h-[22rem] flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-5 sm:h-[26rem] sm:px-6"
            >
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`chat-pop max-w-[85%] whitespace-pre-wrap break-words px-4 py-2.5 text-sm leading-6 sm:text-[15px] ${
                    m.from === "me"
                      ? "self-end bg-[var(--accent)] text-[var(--selection-text)]"
                      : "self-start border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]"
                  }`}
                >
                  {m.text}
                </div>
              ))}

              {typing && (
                <div
                  className="chat-pop flex w-fit items-center gap-1.5 self-start border border-[var(--border)] bg-[var(--background)] px-4 py-3.5"
                  aria-label="Ahmad sedang mengetik"
                >
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="chat-dot h-1.5 w-1.5 rounded-full bg-[var(--muted)]"
                      style={{ animationDelay: `${i * 160}ms` }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Area balasan */}
            <div className="min-h-[5.75rem] border-t border-[var(--border)] px-4 py-4 sm:px-6">
              {phase === "topic" && (
                <div className="chat-pop flex flex-wrap gap-2">
                  {topics.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => chooseTopic(topic)}
                      className="
                        border border-[var(--border)] px-3.5 py-2.5 text-sm
                        font-medium text-[var(--foreground)] transition-colors
                        duration-300 hover:border-[var(--accent)]
                        hover:bg-[var(--accent)] hover:text-[var(--selection-text)]
                        focus-visible:outline focus-visible:outline-2
                        focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]
                      "
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              )}

              {phase === "name" && (
                <div className="chat-pop">
                  <div className="flex items-end gap-3">
                    <input
                      ref={inputRef}
                      type="text"
                      autoComplete="name"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={onEnter(() => submitName(false))}
                      placeholder="Nama kamu"
                      aria-label="Nama kamu"
                      className={inputClass}
                    />
                    {sendButton(() => submitName(false), !draft.trim())}
                  </div>
                  <button
                    type="button"
                    onClick={() => submitName(true)}
                    className="mt-2 text-xs text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
                  >
                    Lewati
                  </button>
                </div>
              )}

              {phase === "message" && (
                <div className="chat-pop flex items-end gap-3">
                  <textarea
                    ref={inputRef}
                    rows={2}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={onEnter(submitMessage)}
                    placeholder="Tulis pesan singkat. Enter untuk kirim"
                    aria-label="Pesan"
                    className={inputClass}
                  />
                  {sendButton(submitMessage, !draft.trim())}
                </div>
              )}

              {phase === "done" && (
                <div className="chat-pop flex flex-col gap-3 sm:flex-row sm:items-center">
                  <a
                    href={mailto}
                    className="
                      group/send inline-flex items-center justify-between gap-4
                      bg-[var(--accent)] px-5 py-3 text-sm font-semibold
                      text-[var(--selection-text)]
                      focus-visible:outline focus-visible:outline-2
                      focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]
                      sm:justify-start
                    "
                  >
                    Kirim lewat email
                    <ArrowUpRight
                      size={17}
                      className="transition-transform duration-300 group-hover/send:-translate-y-0.5 group-hover/send:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </a>

                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex items-center gap-2 text-sm text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
                  >
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                    <span aria-live="polite">{copied ? "Email tersalin" : "Salin email"}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Detail: peran + sosial media */}
          <div className={`min-w-0 ${reveal(300).className}`} style={reveal(300).style}>
            <p className="text-xs text-[var(--muted)] sm:text-sm">Terbuka untuk peran sebagai</p>
            <p className="mt-2 max-w-lg text-base leading-7 text-[var(--foreground)]">
              {roles.join(", ")}.
            </p>

            <ul className="mt-8 border-t border-[var(--border)]">
              {socials.map((item) => (
                <li key={item.name} className="border-b border-[var(--border)]">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                      group/social flex items-center justify-between gap-4 py-4
                      focus-visible:outline focus-visible:outline-2
                      focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)]
                    "
                  >
                    <span className="flex min-w-0 items-baseline gap-4">
                      <span className="text-lg font-semibold tracking-[-0.02em] transition-all duration-300 group-hover/social:translate-x-2 group-hover/social:text-[var(--accent)] motion-reduce:transition-none sm:text-xl">
                        {item.name}
                      </span>
                      <span className="truncate text-xs text-[var(--muted)] sm:text-sm">
                        {item.handle}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={18}
                      className="shrink-0 text-[var(--muted)] transition-all duration-300 group-hover/social:-translate-y-0.5 group-hover/social:translate-x-0.5 group-hover/social:text-[var(--accent)] motion-reduce:transition-none"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;