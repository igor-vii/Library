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
  const tone = left <= 0 ? "#b05f43" : left < limit * 0.08 ? "#c67b5e" : "#c29a3f";
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-inklet/55">{unit}</span>
        <span className="font-display font-bold text-[15px] tabular-nums" style={{ color: tone }}>
          {fmtNum(value)} <span className="text-inklet/45 text-[12px] font-semibold">/ {fmtNum(limit)}</span>
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-inklet/12 overflow-hidden">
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
            className={`rounded-sm border px-2.5 py-2.5 text-[11.5px] font-bold uppercase tracking-wide transition-all duration-300 text-left ${
              on ? "text-ink-950 border-transparent shadow-md scale-[1.02]" : "border-inklet/20 text-inklet/60 hover:border-inklet/45"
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

/* ================= общая оболочка поля ================= */

const fieldCls =
  "w-full rounded-sm bg-paper-deep/60 border border-inklet/20 focus:border-brass-600 text-[14.5px] text-inklet placeholder:text-inklet/40 px-4 py-3 transition-colors duration-300";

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
        <h1 className="font-display font-bold text-2xl text-mist">Писать могут только читатели фонда</h1>
        <p className="text-fog mt-2 text-[14px]">Войдите или зарегистрируйтесь по эмайлу — это занимает полминуты.</p>
        <button
          onClick={() => nav({ name: "auth" })}
          className="mt-6 px-6 py-3 rounded-sm bg-brass-500 text-ink-950 font-bold text-[13px] uppercase tracking-wide hover:bg-brass-300 transition-colors"
        >
          Войти в библиотеку
        </button>
      </div>
    );
  }

  if ((mode === "continue" || mode === "branch") && (!sourceBook || (mode === "branch" && !sourcePage))) {
    return (
      <div className="relative z-10 max-w-2xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display font-bold text-2xl text-mist">Исходная книга не найдена</h1>
        <button
          onClick={() => nav({ name: "catalog" })}
          className="mt-6 px-6 py-3 rounded-sm bg-brass-500 text-ink-950 font-bold text-[13px] uppercase tracking-wide hover:bg-brass-300 transition-colors"
        >
          К полкам
        </button>
      </div>
    );
  }

  const submit = () => {
    const t = text.trim();
    if (t.length < 40) {
      setErr(`Слишком коротко для библиотеки: нужно не меньше 40 знаков, у вас ${t.length}.`);
      return;
    }
    setErr(null);
    setBusy(true);
    window.setTimeout(() => {
      if (mode === "new") {
        if (title.trim().length < 4) {
          setErr("Дайте мысли название — хотя бы 4 знака.");
          setBusy(false);
          return;
        }
        const id = createBook({ title, sectionId, text: t, alternativeOf: null });
        toast("Мысль записана и поставлена на полку.");
        nav({ name: "book", bookId: id });
      } else if (mode === "continue" && sourceBook) {
        addPage(sourceBook.id, t);
        toast(`Страница ${sourceBook.pages.length + 1} дописана. Книга растёт.`);
        nav({ name: "book", bookId: sourceBook.id });
      } else if (mode === "branch" && sourceBook && sourcePage) {
        if (title.trim().length < 4) {
          setErr("Дайте ветви название — хотя бы 4 знака.");
          setBusy(false);
          return;
        }
        const id = createBook({
          title,
          sectionId,
          text: t,
          alternativeOf: { bookId: sourceBook.id, pageId: sourcePage.id },
        });
        toast("Ветвь несогласия открыта и записана отдельной книгой.");
        nav({ name: "book", bookId: id });
      }
      setBusy(false);
    }, 350);
  };

  return (
    <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-10">
      <button
        onClick={() => (sourceBook ? nav({ name: "book", bookId: sourceBook.id }) : nav({ name: "catalog" }))}
        className="inline-flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-wide text-fog hover:text-brass-300 transition-colors group"
      >
        <BackIcon className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
        {sourceBook ? "Назад к книге" : "В читальный зал"}
      </button>

      <Reveal>
        <header className="mt-6 mb-7">
          <p
            className={`inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] mb-3 ${
              mode === "branch" ? "text-clay-400" : "text-brass-400"
            }`}
          >
            {mode === "branch" ? <BranchIcon className="w-4 h-4" /> : <QuillIcon className="w-4 h-4" />}
            {head.tag}
          </p>
          <h1 className="font-display font-black text-mist text-4xl sm:text-[44px] leading-[1.03]">{head.title}</h1>
          <p className="text-[14px] text-fog leading-relaxed mt-3 max-w-xl">{head.note}</p>
        </header>
      </Reveal>

      {/* контекст */}
      {mode === "continue" && sourceBook && lastPage && (
        <Reveal delay={80}>
          <div className="rounded-sm border border-ink-700 bg-ink-800/60 p-5 mb-6">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-brass-400 flex items-center gap-2 mb-2">
              <PageIcon className="w-4 h-4" /> вы продолжаете книгу
            </p>
            <p className="font-display font-bold text-xl text-mist leading-snug">«{sourceBook.title}»</p>
            <p className="text-[12px] text-dim font-semibold mt-1">
              {sourceBook.pages.length} {plural(sourceBook.pages.length, "страница", "страницы", "страниц")} · последняя —{" "}
              {users.find((u) => u.id === lastPage.authorId)?.name} · {fmtDate(lastPage.createdAt)}
            </p>
            <blockquote className="mt-3 pl-4 border-l-2 border-brass-500/60 font-display italic text-[14.5px] leading-relaxed text-fog">
              «{excerpt(lastPage.text, 260)}»
            </blockquote>
          </div>
        </Reveal>
      )}

      {mode === "branch" && sourceBook && sourcePage && (
        <Reveal delay={80}>
          <div className="rounded-sm border border-clay-500/40 bg-clay-500/[0.07] p-5 mb-6">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-clay-400 flex items-center gap-2 mb-2">
              <LinkIcon className="w-4 h-4" /> точка расхождения — страница {sourcePageNum} книги «{sourceBook.title}»
            </p>
            <p className="text-[12px] text-dim font-semibold">
              автор страницы: {users.find((u) => u.id === sourcePage.authorId)?.name} · {fmtDate(sourcePage.createdAt)}
            </p>
            <blockquote className="mt-3 pl-4 border-l-2 border-clay-500/70 font-display italic text-[14.5px] leading-relaxed text-fog">
              «{excerpt(sourcePage.text, 300)}»
            </blockquote>
            <p className="text-[12.5px] text-fog/90 leading-relaxed mt-3">
              Ваша ветвь станет отдельной книгой: читатели увидят связь с этой страницей и смогут прочесть обе версии.
            </p>
          </div>
        </Reveal>
      )}

      {/* форма */}
      <Reveal delay={140}>
        <form
          className="paper-card rounded-sm p-6 sm:p-8 space-y-6"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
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
            <p className="text-[13px] font-semibold text-clay-500 bg-clay-500/10 border border-clay-500/30 rounded-sm px-4 py-3">
              {err}
            </p>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
            <button
              type="submit"
              disabled={busy}
              className={`inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-sm font-bold text-[13.5px] uppercase tracking-wide transition-all duration-300 active:scale-[0.98] ${
                mode === "branch"
                  ? "bg-clay-500 text-paper hover:bg-clay-400 hover:shadow-[0_14px_30px_-10px_rgba(176,95,67,0.55)]"
                  : "bg-inklet text-paper hover:bg-ink-700 hover:shadow-[0_14px_30px_-10px_rgba(34,48,31,0.6)]"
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
            <p className="text-[12px] text-inklet/60 leading-snug">
              Отправляя текст, вы действуете в рамках{" "}
              <button type="button" onClick={() => openAgreement()} className="link-under font-bold text-brass-600 inline-flex items-center gap-1">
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
