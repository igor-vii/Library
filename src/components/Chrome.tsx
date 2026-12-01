import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useStore, SECTIONS } from "../store";
import { useT, type Lang } from "../lib/i18n";
import { PaletteTrigger } from "./CommandPalette";
import {
  LogoMark,
  ScaleIcon,
  CheckIcon,
  QuillIcon,
  UserIcon,
  MailIcon,
  CloudIcon,
  GlobeIcon,
} from "./Icons";

/* ================= фон: северное сияние и пылинки ================= */

export function Ambient() {
  const motes = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        id: i,
        left: `${(i * 61) % 100}%`,
        top: `${(i * 37 + 12) % 100}%`,
        size: 2 + ((i * 7) % 4),
        dur: 11 + ((i * 3) % 10),
        delay: -((i * 1.7) % 8),
        op: 0.18 + ((i * 13) % 40) / 100,
      })),
    []
  );
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden>
      {/* три свечения — тон суток переключает их плавным кроссфейдом opacity */}
      <div className="aurora glow-warm -top-40 left-1/2 -translate-x-1/2 w-[880px] h-[480px]" />
      <div className="aurora glow-cool top-[55%] -left-52 w-[560px] h-[560px]" />
      <div className="aurora glow-rose -top-24 right-[-160px] w-[620px] h-[420px]" />
      {motes.map((m) => (
        <span
          key={m.id}
          className="mote"
          style={{
            left: m.left,
            top: m.top,
            width: m.size,
            height: m.size,
            opacity: m.op,
            animationDuration: `${m.dur}s`,
            animationDelay: `${m.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ================= scroll reveal ================= */

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add("in");
            io.disconnect();
          }
        });
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ================= счётчик с набеганием ================= */

export function CountUp({ value, className = "" }: { value: number; className?: string }) {
  const { fn } = useT();
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const dur = 900;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setV(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span className={className}>{fn(v)}</span>;
}

/* ================= скелетоны (Linear) ================= */

export function Skeleton({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={`skel ${className}`} style={style} aria-hidden />;
}

/* ================= переключатель языка: EN стартовый ================= */

export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, setLang } = useT();
  const opts: Array<{ id: Lang; label: string; title: string }> = [
    { id: "en", label: "EN", title: "English" },
    { id: "ru", label: "RU", title: "Русский" },
  ];
  return (
    <div
      className={`inline-flex items-center rounded-xl glass-2 p-0.5 ${className}`}
      role="group"
      aria-label="Language / Язык"
    >
      {opts.map((o) => (
        <button
          key={o.id}
          onClick={() => setLang(o.id)}
          title={o.title}
          aria-pressed={lang === o.id}
          className={`px-2.5 py-1.5 rounded-[10px] text-[11px] font-bold tracking-wide transition-all duration-200 ${
            lang === o.id ? "bg-ember-500 text-void" : "text-dim hover:text-sub"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ================= верхняя панель: стекло с волосной линией ================= */

export function TopBar() {
  const { route, nav, user, requireAuth } = useStore();
  const { t } = useT();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = route.name;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const NavBtn = ({ label, onClick, on }: { label: string; onClick: () => void; on: boolean }) => (
    <button
      onClick={onClick}
      className={`px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-all duration-200 ${
        on ? "text-ember-400 bg-ember-500/10" : "text-sub hover:text-ivory hover:bg-white/5"
      }`}
    >
      {label}
    </button>
  );

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled ? "border-b border-edge bg-void/78 backdrop-blur-xl" : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
        <button onClick={() => nav({ name: "catalog" })} className="flex items-center gap-2.5 group shrink-0 press">
          <LogoMark className="w-8 h-8 text-ember-400 group-hover:text-ember-300 transition-colors duration-300 group-hover:rotate-3" />
          <span className="font-display text-lg leading-none hidden sm:block tracking-tight">
            <span className="text-ivory font-bold">{t("brand.1")}</span>{" "}
            <span className="text-ember-400 italic font-semibold">{t("brand.2")}</span>
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-1 ml-5">
          <NavBtn label={t("nav.room")} onClick={() => nav({ name: "catalog" })} on={active === "catalog"} />
          <NavBtn
            label={t("nav.new")}
            onClick={() => requireAuth({ name: "compose", mode: "new" })}
            on={active === "compose"}
          />
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          <PaletteTrigger className="hidden lg:flex" />
          <LangSwitch className="hidden sm:inline-flex" />

          {user ? (
            <button
              onClick={() => nav({ name: "profile" })}
              className={`press flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-xl border transition-all duration-200 ${
                active === "profile"
                  ? "border-ember-500/50 bg-ember-500/10"
                  : "border-edge hover:border-edge-strong bg-white/[0.03]"
              }`}
            >
              <span
                className="w-7 h-7 rounded-full grid place-items-center font-display font-bold text-[13px] text-void"
                style={{ background: "linear-gradient(135deg,#ffd9a0,#e9a23f)" }}
              >
                {user.name.trim()[0]?.toUpperCase()}
              </span>
              <span className="text-[13px] font-semibold text-ivory hidden sm:block max-w-[120px] truncate">
                {user.name.split(" ")[0]}
              </span>
            </button>
          ) : (
            <button
              onClick={() => nav({ name: "auth" })}
              className="press flex items-center gap-2 px-4 py-2 rounded-xl bg-ember-500 text-void font-bold text-[13px] transition-all duration-200 hover:bg-ember-400 hover:shadow-[var(--shadow-ember)]"
            >
              <UserIcon className="w-4 h-4" />
              {t("nav.signIn")}
            </button>
          )}
          <button
            className="md:hidden p-2 text-sub hover:text-ivory rounded-lg hover:bg-white/5 transition-colors"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={t("nav.menu")}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="md:hidden border-t border-edge px-4 py-3 flex flex-col gap-2 bg-void/95 backdrop-blur-xl">
          <NavBtn label={t("nav.room")} onClick={() => { nav({ name: "catalog" }); setMenuOpen(false); }} on={active === "catalog"} />
          <NavBtn
            label={t("nav.new")}
            onClick={() => { requireAuth({ name: "compose", mode: "new" }); setMenuOpen(false); }}
            on={active === "compose"}
          />
          <div className="lg:hidden"><PaletteTrigger className="w-full justify-center" /></div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-dim inline-flex items-center gap-1.5">
              <GlobeIcon className="w-3.5 h-3.5" /> {t("set.lang")}
            </span>
            <LangSwitch />
          </div>
        </div>
      )}
    </header>
  );
}

/* ================= тосты: тёмное стекло ================= */

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="fixed bottom-5 right-5 z-[70] flex flex-col gap-2 max-w-[360px]">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast-in glass rounded-xl px-4 py-3 text-[13.5px] font-medium leading-snug flex items-start gap-2.5 shadow-[var(--shadow-lift)] ${
            t.kind === "warn" ? "border-l-2 !border-l-coral-500" : "border-l-2 !border-l-ember-500"
          }`}
        >
          {t.kind === "ok" ? (
            <CheckIcon className="w-4 h-4 mt-0.5 text-ember-400 shrink-0" />
          ) : (
            <svg viewBox="0 0 24 24" className="w-4 h-4 mt-0.5 text-coral-400 shrink-0" fill="none">
              <path d="M12 4 2.5 20h19L12 4Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <path d="M12 10v4.5M12 17.2v.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
          <span className="text-ivory">{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

/* ================= пользовательское соглашение ================= */

export function AgreementModal() {
  const { agreementOpen, closeAgreement, acceptAgreement } = useStore();
  const { t } = useT();

  if (!agreementOpen) return null;

  const items: Array<[string, string]> = [
    [t("agr.h1"), t("agr.p1")],
    [t("agr.h2"), t("agr.p2")],
    [t("agr.h3"), t("agr.p3")],
    [t("agr.h4"), t("agr.p4")],
    [t("agr.h5"), t("agr.p5")],
    [t("agr.h6"), t("agr.p6")],
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal>
      <div className="absolute inset-0 bg-void/80 backdrop-blur-[3px]" onClick={closeAgreement} />
      <div className="relative glass rounded-2xl max-w-2xl w-full max-h-[84vh] flex flex-col page-in overflow-hidden shadow-[0_50px_100px_-40px_rgba(0,0,0,0.95)]">
        <div className="px-6 py-4 border-b border-edge flex items-center gap-3 bg-white/[0.02]">
          <ScaleIcon className="w-6 h-6 text-ember-400" />
          <div>
            <h2 className="font-display font-bold text-xl text-ivory leading-tight">{t("agr.title")}</h2>
            <p className="text-[12px] text-dim font-medium">{t("agr.edition")}</p>
          </div>
        </div>
        <div className="px-6 py-5 overflow-y-auto text-[14px] leading-relaxed text-sub space-y-4">
          <p>{t("agr.intro")}</p>
          {items.map(([h, p]) => (
            <section key={h}>
              <h3 className="font-display font-bold text-[15px] mb-1.5 text-ivory">{h}</h3>
              <p>{p}</p>
            </section>
          ))}
        </div>
        <div className="px-6 py-4 border-t border-edge flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between bg-white/[0.02]">
          <p className="text-[11.5px] text-dim leading-snug">{t("agr.note")}</p>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={closeAgreement}
              className="press px-4 py-2 rounded-xl text-[13px] font-bold border border-edge-strong text-sub hover:text-ivory hover:bg-white/5 transition-colors"
            >
              {t("agr.close")}
            </button>
            <button
              onClick={acceptAgreement}
              className="press px-4 py-2 rounded-xl text-[13px] font-bold bg-ember-500 text-void hover:bg-ember-400 transition-colors"
            >
              {t("agr.accept")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= подвал ================= */

export function Footer() {
  const { nav, openAgreement, books, users, mode } = useStore();
  const { t, fn } = useT();
  const pages = books.reduce((s, b) => s + b.pages.length, 0);
  return (
    <footer className="relative z-10 mt-24 border-t border-edge bg-abyss/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <LogoMark className="w-7 h-7 text-ember-400" />
            <span className="font-display font-bold text-lg tracking-tight">
              {t("brand.1")} <span className="italic text-ember-400">{t("brand.2")}</span>
            </span>
          </div>
          <p className="text-[13.5px] text-sub leading-relaxed max-w-sm">{t("footer.tagline")}</p>
          <p className="text-[12px] text-dim mt-4">{t("footer.counts", fn(books.length), fn(pages), fn(users.length))}</p>
          {/* статус фонда — честно и по-инженерному */}
          <div className="mt-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-2 text-[11.5px] font-semibold">
            {mode === "cloud" ? (
              <>
                <span className="w-2 h-2 rounded-full bg-[#7fc7b5] live-dot" />
                <span className="text-sub">{t("footer.status.cloud")}</span>
                <CloudIcon className="w-3.5 h-3.5 text-[#7fc7b5]" />
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-ember-500" />
                <span className="text-sub">{t("footer.status.demo")}</span>
              </>
            )}
          </div>
        </div>
        <div>
          <h4 className="text-[12px] font-bold uppercase tracking-[0.18em] text-ember-400 mb-3.5">{t("footer.sections")}</h4>
          <ul className="space-y-2">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => nav({ name: "catalog" })}
                  className="link-under text-[13.5px] text-sub hover:text-ivory transition-colors inline-flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-[3px]" style={{ background: s.color }} />
                  {t(s.labelKey)}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-[12px] font-bold uppercase tracking-[0.18em] text-ember-400 mb-3.5">{t("footer.law")}</h4>
          <p className="text-[13px] text-sub leading-relaxed">{t("footer.lawText")}</p>
          <button
            onClick={() => openAgreement()}
            className="mt-3 inline-flex items-center gap-2 text-[13px] font-bold text-ember-300 link-under"
          >
            <ScaleIcon className="w-4 h-4" />
            {t("footer.agreement")}
          </button>
          <p className="text-[11.5px] text-dim mt-4 leading-snug">
            {mode === "cloud" ? t("footer.storage.cloud") : t("footer.storage.demo")}
          </p>
        </div>
      </div>
      <div className="border-t border-edge">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-[11.5px] text-dim">
          <span>{t("footer.copyright")}</span>
          <span className="inline-flex items-center gap-1.5"><QuillIcon className="w-3.5 h-3.5" /> {t("footer.motto")}</span>
          <span className="inline-flex items-center gap-1.5 ml-auto"><MailIcon className="w-3.5 h-3.5" /> fond@mysli.library</span>
        </div>
      </div>
    </footer>
  );
}
