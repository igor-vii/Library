import { useMemo, useState } from "react";
import {
  useStore,
  SECTIONS,
  FIRST_LIMIT,
  CONT_LIMIT,
  fmtNum,
  excerpt,
  fmtDate,
  plural,
  type SectionId,
} from "../store";
import { Reveal } from "../components/Chrome";
import { BackIcon, QuillIcon, BranchIcon, PageIcon, LinkIcon, UserIcon, ScaleIcon } from "../components/Icons";

/* ================= счётчик знаков ================= */

function CharMeter({ value, limit, unit }: { value: number; limit: number; unit: string }) {
  const pct = Math.min(100, (value / limit) * 100);
  const left = limit - value;
  const tone = left <= 0 ? "#c9532f" : left < limit * 0.08 ? "#b55f35" : "#8a6a2f";
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-inklet/55">{unit}</span>
        <span className="font-display font-bold text-[15px] tabular-nums" style={{ color: tone }}>
          {fmtNum(value)} <span className="text-inklet/45 text-[12px] font-semibold">/ {fmtNum(limit)}</span>
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-inklet/10 overflow-hidden">
        <div className="countbar h-full rounded-full" style={{ width: `${pct}%`, background: tone }} />
      </div>
    </div>
  );
}

/* ================= переключатель отделов ================= */

function SectionPicker({ value, onChange }: { value: SectionId; onChange: (s: SectionId) => void }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
      {SECTIONS.map((s) => {
        const on = s.id === value;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onChange(s.id)}
            className={`press rounded-xl border px-2.5 py-2.5 text-[11.5px] font-bold uppercase tracking-wide transition-all duration-200 text-left ${
              on ? "text-void border-transparent shadow-md scale-[1.02]" : "border-inklet/15 text-inklet/60 hover:border-inklet/40"
            }`}
            style={on ? { background: `linear-gradient(120deg, ${s.color}, ${s.deep})` } : undefined}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );
}

/* ================= поле ввода на бумаге ================= */

const fieldCls =
  "w-full rounded-xl bg-paper-deep/50 border border-inklet/15 focus:border-ember-600 text-[14.5px] text-inklet placeholder:text-inklet/40 px-4 py-3 transition-colors duration-200";

export function Composer({
  mode,
  bookId,
  pageId,
}: {
  mode: "new" | "continue" | "branch";
  bookId?: string;
  pageId?: string;
}) {
  const { books, users, user, nav, createBook, addPage, toast, openAgreement } = useStore();
  const sourceBook = bookId ? books.find((b) => b.id === bookId) : undefined;
  const sourcePage = pageId ? sourceBook?.pages.find((p) => p.id === pageId) : undefined;
  const sourcePageNum = sourceBook && sourcePage ? sourceBook.pages.findIndex((p) => p.id === sourcePage.id) + 1 : 0;

  const [title, setTitle] = useState(
    mode === "branch" && sourceBook ? `Несогласие: ${excerpt(sourceBook.title, 42)}` : ""
  );
  const [sectionId, setSectionId] = useState<SectionId>(sourceBook?.sectionId ?? "philosophy");
  const [text, setText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const limit = mode === "continue" ? CONT_LIMIT : FIRST_LIMIT;
  const lastPage = sourceBook?.pages[sourceBook.pages.length - 1];

  const head = useMemo(() => {
    if (mode === "new")
      return {
        tag: "новая книга · отдел по выбору",
        title: "Записать первоначальную мысль",
        note: `Мысль ограничена ${fmtNum(FIRST_LIMIT)} знаков. Дата и авторство будут зафиксированы, книга попадёт на полку выбранного отдела.`,
      };
    if (mode === "continue")
      return {
        tag: "продолжение · следующая страница",
        title: "Дописать чужую мысль",
        note: `Продолжение ограничено ${fmtNum(CONT_LIMIT)} знаков на страницу. Страниц станет на одну больше — число продолжений не ограничено.`,
      };
    return {
      tag: "альтернативное мнение · параллельная ветвь",
      title: "Открыть ветвь несогласия",
      note: `Ветвь — это отдельная книга в общем каталоге: своя первоначальная мысль до ${fmtNum(
        FIRST_LIMIT
      )} знаков. Связь с первоисточником и точкой расхождения будет видна всем читателям.`,
    };
  }, [mode]);

  if (!user) {
    return (
      <div className="relative z-10 max-w-2xl mx-auto px-4 py-24 text-center">
        <UserIcon className="w-10 h-10 text-dim mx-auto mb-4" />
        <h1 className="font-display font-bold text-2xl text-ivory tracking-tight">Писать могут только читатели фонда</h1>
        <p className="text-sub mt-2 text-[14px]">Войдите или зарегистрируйтесь по эмайлу — это занимает полминуты.</p>
        <button
          onClick={() => nav({ name: "auth" })}
          className="press mt-6 px-6 py-3 rounded-xl bg-ember-500 text-void font-bold text-[13px] hover:bg-ember-400 transition-colors"
        >
          Войти в библиотеку
        </button>
      </div>
    );
  }

  if ((mode === "continue" || mode === "branch") && (!sourceBook || (mode === "branch" && !sourcePage))) {
    return (
      <div className="relative z-10 max-w-2xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display font-bold text-2xl text-ivory tracking-tight">Исходная книга не найдена</h1>
        <button
          onClick={() => nav({ name: "catalog" })}
          className="press mt-6 px-6 py-3 rounded-xl bg-ember-500 text-void font-bold text-[13px] hover:bg-ember-400 transition-colors"
        >
          К полкам
        </button>
      </div>
    );
  }

  const submit = async () => {
    const t = text.trim();
    if (t.length < 40) {
      setErr(`Слишком коротко для библиотеки: нужно не меньше 40 знаков, у вас ${t.length}.`);
      return;
    }
    setErr(null);
    setBusy(true);
    try {
      if (mode === "new") {
        if (title.trim().length < 4) {
          setErr("Дайте мысли название — хотя бы 4 знака.");
          return;
        }
        const id = await createBook({ title, sectionId, text: t, alternativeOf: null });
        if (id) {
          toast("Мысль записана и поставлена на полку.");
          nav({ name: "book", bookId: id });
        }
      } else if (mode === "continue" && sourceBook) {
        const ok = await addPage(sourceBook.id, t);
        if (ok) {
          toast(`Страница ${sourceBook.pages.length + 1} дописана. Книга растёт.`);
          nav({ name: "book", bookId: sourceBook.id });
        }
      } else if (mode === "branch" && sourceBook && sourcePage) {
        if (title.trim().length < 4) {
          setErr("Дайте ветви название — хотя бы 4 знака.");
          return;
        }
        const id = await createBook({
          title,
          sectionId,
          text: t,
          alternativeOf: { bookId: sourceBook.id, pageId: sourcePage.id },
        });
        if (id) {
          toast("Ветвь несогласия открыта и записана отдельной книгой.");
          nav({ name: "book", bookId: id });
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (!busy) void submit();
    }
  };

  return (
    <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-10">
      <button
        onClick={() => (sourceBook ? nav({ name: "book", bookId: sourceBook.id }) : nav({ name: "catalog" }))}
        className="inline-flex items-center gap-2 text-[12.5px] font-bold text-sub hover:text-ember-300 transition-colors group"
      >
        <BackIcon className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
        {sourceBook ? "Назад к книге" : "В читальный зал"}
      </button>

      <Reveal>
        <header className="mt-6 mb-7">
          <p
            className={`inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] mb-3 ${
              mode === "branch" ? "text-coral-400" : "text-ember-400"
            }`}
          >
            {mode === "branch" ? <BranchIcon className="w-4 h-4" /> : <QuillIcon className="w-4 h-4" />}
            {head.tag}
          </p>
          <h1 className="font-display font-black text-ivory text-4xl sm:text-[44px] leading-[1.05] tracking-tight">{head.title}</h1>
          <p className="text-[14px] text-sub leading-relaxed mt-3 max-w-xl">{head.note}</p>
        </header>
      </Reveal>

      {/* контекст */}
      {mode === "continue" && sourceBook && lastPage && (
        <Reveal delay={80}>
          <div className="glass rounded-2xl p-5 mb-6">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-ember-400 flex items-center gap-2 mb-2">
              <PageIcon className="w-4 h-4" /> вы продолжаете книгу
            </p>
            <p className="font-display font-bold text-xl text-ivory leading-snug tracking-tight">«{sourceBook.title}»</p>
            <p className="text-[12px] text-dim font-semibold mt-1">
              {sourceBook.pages.length} {plural(sourceBook.pages.length, "страница", "страницы", "страниц")} · последняя —{" "}
              {users.find((u) => u.id === lastPage.authorId)?.name ?? "Архив фонда"} · {fmtDate(lastPage.createdAt)}
            </p>
            <blockquote className="mt-3 pl-4 border-l-2 border-ember-500/60 font-display italic text-[14.5px] leading-relaxed text-sub">
              «{excerpt(lastPage.text, 260)}»
            </blockquote>
          </div>
        </Reveal>
      )}

      {mode === "branch" && sourceBook && sourcePage && (
        <Reveal delay={80}>
          <div className="rounded-2xl border border-coral-500/35 bg-coral-500/[0.06] p-5 mb-6">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-coral-400 flex items-center gap-2 mb-2">
              <LinkIcon className="w-4 h-4" /> точка расхождения — страница {sourcePageNum} книги «{sourceBook.title}»
            </p>
            <p className="text-[12px] text-dim font-semibold">
              автор страницы: {users.find((u) => u.id === sourcePage.authorId)?.name ?? "Архив фонда"} · {fmtDate(sourcePage.createdAt)}
            </p>
            <blockquote className="mt-3 pl-4 border-l-2 border-coral-500/70 font-display italic text-[14.5px] leading-relaxed text-sub">
              «{excerpt(sourcePage.text, 300)}»
            </blockquote>
            <p className="text-[12.5px] text-sub leading-relaxed mt-3">
              Ваша ветвь станет отдельной книгой: читатели увидят связь с этой страницей и смогут прочесть обе версии.
            </p>
          </div>
        </Reveal>
      )}

      {/* форма — письмо на бумаге */}
      <Reveal delay={140}>
        <form
          className="paper-card rounded-2xl p-6 sm:p-8 space-y-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (!busy) void submit();
          }}
        >
          {mode !== "continue" && (
            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-[0.14em] text-inklet/55 mb-2">
                Название книги
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={90}
                placeholder={mode === "branch" ? "Например: «Карта важнее календаря»" : "Коротко и по существу"}
                className={`${fieldCls} font-display font-bold text-lg`}
              />
            </div>
          )}

          {mode !== "continue" && (
            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-[0.14em] text-inklet/55 mb-2">
                Отдел библиотеки
              </label>
              <SectionPicker value={sectionId} onChange={setSectionId} />
            </div>
          )}

          <div>
            <label className="block text-[11.5px] font-bold uppercase tracking-[0.14em] text-inklet/55 mb-2">
              {mode === "new" && "Текст первоначальной мысли"}
              {mode === "continue" && `Текст страницы ${sourceBook ? sourceBook.pages.length + 1 : ""}`}
              {mode === "branch" && "Текст вашей первоначальной мысли (возражение)"}
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKeyDown}
              maxLength={limit}
              rows={mode === "continue" ? 10 : 13}
              placeholder={
                mode === "branch"
                  ? "С чем именно вы не согласны — и как по-вашему устроено на самом деле…"
                  : mode === "continue"
                  ? "Подхватите мысль и ведите её дальше — как следующую страницу, а не как реплику…"
                  : "Запишите мысль так, чтобы её захотелось продолжить…"
              }
              className={`${fieldCls} font-display text-[16px] leading-[1.8] resize-y min-h-[220px]`}
            />
            <div className="mt-3">
              <CharMeter value={text.length} limit={limit} unit={mode === "continue" ? "лимит продолжения" : "лимит первоначальной мысли"} />
            </div>
          </div>

          {err && (
            <p className="text-[13px] font-semibold text-coral-600 bg-coral-500/10 border border-coral-500/30 rounded-xl px-4 py-3">
              {err}
            </p>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
            <div>
              <button
                type="submit"
                disabled={busy}
                className={`press inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl font-bold text-[13.5px] transition-all duration-300 ${
                  mode === "branch"
                    ? "bg-coral-500 text-paper hover:bg-coral-400 hover:shadow-[var(--shadow-coral)]"
                    : "bg-inklet text-paper hover:bg-[#31402f] hover:shadow-[0_14px_30px_-10px_rgba(32,38,30,0.6)]"
                } disabled:opacity-60 disabled:pointer-events-none`}
              >
                {mode === "branch" ? <BranchIcon className="w-4.5 h-4.5" /> : <QuillIcon className="w-4.5 h-4.5" />}
                {busy
                  ? "Записываем…"
                  : mode === "new"
                  ? "Поставить книгу на полку"
                  : mode === "continue"
                  ? "Дописать страницу"
                  : "Открыть ветвь"}
              </button>
              <p className="text-[11px] text-inklet/50 font-semibold mt-2 inline-flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded-md border border-inklet/25 text-[10px] font-bold">Ctrl + Enter</span>
                — быстрая отправка
              </p>
            </div>
            <p className="text-[12px] text-inklet/60 leading-snug">
              Отправляя текст, вы действуете в рамках{" "}
              <button type="button" onClick={() => openAgreement()} className="link-under font-bold text-ember-700 inline-flex items-center gap-1">
                <ScaleIcon className="w-3.5 h-3.5" /> лицензии
              </button>{" "}
              — в том числе на использование текста администрацией и языковыми моделями.
            </p>
          </div>
        </form>
      </Reveal>
    </div>
  );
}
