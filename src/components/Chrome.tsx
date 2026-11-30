import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useStore, SECTIONS } from "../store";
import { PaletteTrigger } from "./CommandPalette";
import {
  LogoMark,
  ScaleIcon,
  CheckIcon,
  QuillIcon,
  UserIcon,
  MailIcon,
  CloudIcon,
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
      {/* одно сдержанное свечение — принцип Apple: просто, но дорого */}
      <div
        className="aurora -top-40 left-1/2 -translate-x-1/2 w-[880px] h-[480px]"
        style={{ background: "radial-gradient(closest-side, rgba(233,162,63,0.13), rgba(239,111,78,0.05), transparent)" }}
      />
      <div
        className="aurora top-[55%] -left-52 w-[560px] h-[560px] opacity-60"
        style={{ background: "radial-gradient(closest-side, rgba(116,199,192,0.09), transparent)", animationDelay: "-9s" }}
      />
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
  return <span className={className}>{v.toLocaleString("ru-RU")}</span>;
}

/* ================= скелетоны (Linear) ================= */

export function Skeleton({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={`skel ${className}`} style={style} aria-hidden />;
}

/* ================= верхняя панель: стекло с волосной линией ================= */

export function TopBar() {
  const { route, nav, user, requireAuth } = useStore();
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
            <span className="text-ivory font-bold">Библиотека</span>{" "}
            <span className="text-ember-400 italic font-semibold">Мыслей</span>
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-1 ml-5">
          <NavBtn label="Читальный зал" onClick={() => nav({ name: "catalog" })} on={active === "catalog"} />
          <NavBtn
            label="Новая мысль"
            onClick={() => requireAuth({ name: "compose", mode: "new" })}
            on={active === "compose"}
          />
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          <PaletteTrigger className="hidden lg:flex" />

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
              Войти
            </button>
          )}
          <button
            className="md:hidden p-2 text-sub hover:text-ivory rounded-lg hover:bg-white/5 transition-colors"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Меню"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="md:hidden border-t border-edge px-4 py-3 flex flex-col gap-2 bg-void/95 backdrop-blur-xl">
          <NavBtn label="Читальный зал" onClick={() => { nav({ name: "catalog" }); setMenuOpen(false); }} on={active === "catalog"} />
          <NavBtn
            label="Новая мысль"
            onClick={() => { requireAuth({ name: "compose", mode: "new" }); setMenuOpen(false); }}
            on={active === "compose"}
          />
          <div className="lg:hidden"><PaletteTrigger className="w-full justify-center" /></div>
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

  if (!agreementOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal>
      <div className="absolute inset-0 bg-void/80 backdrop-blur-[3px]" onClick={closeAgreement} />
      <div className="relative glass rounded-2xl max-w-2xl w-full max-h-[84vh] flex flex-col page-in overflow-hidden shadow-[0_50px_100px_-40px_rgba(0,0,0,0.95)]">
        <div className="px-6 py-4 border-b border-edge flex items-center gap-3 bg-white/[0.02]">
          <ScaleIcon className="w-6 h-6 text-ember-400" />
          <div>
            <h2 className="font-display font-bold text-xl text-ivory leading-tight">Пользовательское соглашение и лицензия</h2>
            <p className="text-[12px] text-dim font-medium">редакция от 1 февраля 2026 г. · Библиотека Мыслей</p>
          </div>
        </div>
        <div className="px-6 py-5 overflow-y-auto text-[14px] leading-relaxed text-sub space-y-4">
          <p>
            Регистрируясь в «Библиотеке Мыслей» и публикуя тексты, вы принимаете настоящее Соглашение. Если вы не согласны
            с любым из пунктов — воздержитесь от регистрации и публикации.
          </p>
          <section>
            <h3 className="font-display font-bold text-[15px] mb-1.5 text-ivory">1. Открытая лицензия администрации</h3>
            <p>
              С момента публикации мысли, продолжения или альтернативного мнения вы предоставляете администрации сайта
              <strong className="text-ivory"> простую (неисключительную), безотзывную, безвозмездную, действующую по всему миру и без ограничения
              срока лицензию</strong> на использование вашего текста любым способом по усмотрению администрации, включая, но не
              ограничиваясь: воспроизведение, публикацию (в том числе в печатных и электронных изданиях), распространение,
              публичный показ, перевод, переработку и включение в составные произведения.
            </p>
          </section>
          <section>
            <h3 className="font-display font-bold text-[15px] mb-1.5 text-ivory">2. Передача данных ИИ-системам и обучение моделей</h3>
            <p>
              Вы прямо соглашаетесь с тем, что администрация вправе <strong className="text-ivory">предоставлять опубликованные вами тексты, а также
              сведения об авторстве и датах публикации, третьим лицам, включая разработчиков больших языковых моделей (LLM)
              и иных систем искусственного интеллекта</strong>, в том числе <strong className="text-ivory">для обучения, дообучения и оценки таких
              моделей</strong>, как в коммерческих, так и в некоммерческих целях, без дополнительного уведомления и согласия.
            </p>
          </section>
          <section>
            <h3 className="font-display font-bold text-[15px] mb-1.5 text-ivory">3. Авторство</h3>
            <p>
              Личное неимущественное право авторства сохраняется за вами. Указание имени автора (или псевдонима) при
              использовании текстов администрацией производится по её усмотрению и в доступном ей объёме.
            </p>
          </section>
          <section>
            <h3 className="font-display font-bold text-[15px] mb-1.5 text-ivory">4. Ответственность за содержание</h3>
            <p>
              Вы самостоятельно несёте ответственность за содержание публикуемых текстов и подтверждаете, что они не
              нарушают законодательство и права третьих лиц. Администрация не редактирует мысли читателей, но вправе удалить
              любой текст или учётную запись по своему усмотрению.
            </p>
          </section>
          <section>
            <h3 className="font-display font-bold text-[15px] mb-1.5 text-ivory">5. Персональные данные</h3>
            <p>
              Вы даёте согласие на обработку указанных при регистрации данных (имя, эмаил) для обеспечения работы
              библиотеки. Эмаил используется для входа и служебных сообщений администрации.
            </p>
          </section>
          <section>
            <h3 className="font-display font-bold text-[15px] mb-1.5 text-ivory">6. Публичность библиотеки</h3>
            <p>
              Все опубликованные мысли, продолжения и ветви видны любому посетителю библиотеки. Дата каждой записи и её
              автор фиксируются и отображаются вместе с текстом.
            </p>
          </section>
        </div>
        <div className="px-6 py-4 border-t border-edge flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between bg-white/[0.02]">
          <p className="text-[11.5px] text-dim leading-snug">
            Нажимая «Принимаю», вы подтверждаете, что прочли Соглашение и согласны с лицензией.
          </p>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={closeAgreement}
              className="press px-4 py-2 rounded-xl text-[13px] font-bold border border-edge-strong text-sub hover:text-ivory hover:bg-white/5 transition-colors"
            >
              Закрыть
            </button>
            <button
              onClick={acceptAgreement}
              className="press px-4 py-2 rounded-xl text-[13px] font-bold bg-ember-500 text-void hover:bg-ember-400 transition-colors"
            >
              Принимаю лицензию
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
  const pages = books.reduce((s, b) => s + b.pages.length, 0);
  return (
    <footer className="relative z-10 mt-24 border-t border-edge bg-abyss/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <LogoMark className="w-7 h-7 text-ember-400" />
            <span className="font-display font-bold text-lg tracking-tight">
              Библиотека <span className="italic text-ember-400">Мыслей</span>
            </span>
          </div>
          <p className="text-[13.5px] text-sub leading-relaxed max-w-sm">
            Вольное книгохранилище, где мысль не заканчивается автором. Записывайте первоначальные мысли, дописывайте
            чужие страницы и открывайте параллельные ветви там, где не согласны.
          </p>
          <p className="text-[12px] text-dim mt-4">
            Сейчас в фондах: {books.length} книг · {pages} страниц · {users.length} читателей.
          </p>
          {/* статус фонда — честно и по-инженерному */}
          <div className="mt-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-2 text-[11.5px] font-semibold">
            {mode === "cloud" ? (
              <>
                <span className="w-2 h-2 rounded-full bg-[#7fc7b5] live-dot" />
                <span className="text-sub">Фонд подключён · Supabase</span>
                <CloudIcon className="w-3.5 h-3.5 text-[#7fc7b5]" />
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-ember-500" />
                <span className="text-sub">Демо-режим · данные в этом браузере</span>
              </>
            )}
          </div>
        </div>
        <div>
          <h4 className="text-[12px] font-bold uppercase tracking-[0.18em] text-ember-400 mb-3.5">Отделы</h4>
          <ul className="space-y-2">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => nav({ name: "catalog" })}
                  className="link-under text-[13.5px] text-sub hover:text-ivory transition-colors inline-flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-[3px]" style={{ background: s.color }} />
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-[12px] font-bold uppercase tracking-[0.18em] text-ember-400 mb-3.5">Право и данные</h4>
          <p className="text-[13px] text-sub leading-relaxed">
            Публикуя текст, вы передаёте администрации неисключительную лицензию на его использование по своему усмотрению
            — включая публикацию и предоставление языковым моделям, в том числе для их обучения.
          </p>
          <button
            onClick={() => openAgreement()}
            className="mt-3 inline-flex items-center gap-2 text-[13px] font-bold text-ember-300 link-under"
          >
            <ScaleIcon className="w-4 h-4" />
            Пользовательское соглашение
          </button>
          <p className="text-[11.5px] text-dim mt-4 leading-snug">
            {mode === "cloud"
              ? "Ваши тексты хранятся в защищённой базе Supabase; доступ разграничен политиками безопасности."
              : "Демо-версия: данные хранятся локально в вашем браузере и не покидают его."}
          </p>
        </div>
      </div>
      <div className="border-t border-edge">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-[11.5px] text-dim">
          <span>© 2025–2026 Библиотека Мыслей</span>
          <span className="inline-flex items-center gap-1.5"><QuillIcon className="w-3.5 h-3.5" /> мысли принадлежат авторам, библиотека — всем</span>
          <span className="inline-flex items-center gap-1.5 ml-auto"><MailIcon className="w-3.5 h-3.5" /> fond@mysli.library</span>
        </div>
      </div>
    </footer>
  );
}
