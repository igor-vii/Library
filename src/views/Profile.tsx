import { useMemo } from "react";
import { useStore, excerpt, sectionOf } from "../store";
import { useT, type Lang } from "../lib/i18n";
import { useTone, type ToneMode } from "../lib/tone";
import { Reveal } from "../components/Chrome";
import { BranchIcon, QuillIcon, BookIcon, ArrowIcon, ScaleIcon, PageIcon } from "../components/Icons";

/* палитра точек-тоналов: узнаваемые цвета каждого суточного тона */
const TONE_DOT: Record<string, string> = {
  dawn: "linear-gradient(135deg,#e49d8f,#c9887f)",
  day: "linear-gradient(135deg,#93abdb,#7d97c4)",
  dusk: "linear-gradient(135deg,#f6c274,#e9a23f)",
  night: "linear-gradient(135deg,#8b87a8,#5a566e)",
};

const TONES: { id: Exclude<ToneMode, "auto">; key: string }[] = [
  { id: "dawn", key: "set.tone.dawn" },
  { id: "day", key: "set.tone.day" },
  { id: "dusk", key: "set.tone.dusk" },
  { id: "night", key: "set.tone.night" },
];

function AmbienceCard() {
  const { t, lang, setLang } = useT();
  const { mode, setMode, effective } = useTone();

  return (
    <div className="p-6 border-t border-edge space-y-5">
      <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-dim">{t("set.title")}</p>

      {/* язык интерфейса */}
      <div>
        <p className="text-[11.5px] font-bold text-sub mb-2">{t("set.lang")}</p>
        <div className="inline-flex rounded-xl border border-edge overflow-hidden">
          {(
            [
              ["en", "EN"],
              ["ru", "RU"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setLang(id as Lang)}
              aria-pressed={lang === id}
              className={`px-4 py-2 text-[12px] font-bold transition-colors duration-200 ${
                lang === id ? "bg-ember-500 text-void" : "text-dim hover:text-sub"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="text-[10.5px] text-dim mt-1.5">{t("set.lang.hint")}</p>
      </div>

      {/* тон суток */}
      <div>
        <p className="text-[11.5px] font-bold text-sub mb-2">{t("set.tone")}</p>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setMode("auto")}
            aria-pressed={mode === "auto"}
            className={`press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-all duration-200 ${
              mode === "auto" ? "border-ember-500/70 text-ember-300 bg-ember-500/10" : "border-edge text-dim hover:text-sub"
            }`}
          >
            <span className="w-3 h-3 rounded-full" style={{ background: "conic-gradient(#e49d8f 0 25%, #93abdb 0 50%, #f6c274 0 75%, #5a566e 0)" }} />
            {t("set.tone.auto")}
          </button>
          {TONES.map((tn) => (
            <button
              key={tn.id}
              onClick={() => setMode(tn.id)}
              aria-pressed={mode === tn.id}
              className={`press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-all duration-200 ${
                mode === tn.id ? "border-ember-500/70 text-ember-300 bg-ember-500/10" : "border-edge text-dim hover:text-sub"
              }`}
            >
              <span className="w-3 h-3 rounded-full" style={{ background: TONE_DOT[tn.id] }} />
              {t(tn.key)}
            </button>
          ))}
        </div>
        <p className="text-[10.5px] text-dim leading-relaxed mt-2">
          {t("set.tone.hint")} <span className="opacity-70">({t(TONES.find((x) => x.id === effective)?.key ?? "set.tone.day")})</span>
        </p>
      </div>
    </div>
  );
}

export function Profile() {
  const { mode, user, users, books, nav, logout, requireAuth, alternativesOf } = useStore();
  const { t, fd, fn } = useT();

  const myBooks = useMemo(() => (user ? books.filter((b) => b.authorId === user.id) : []), [books, user]);
  const myPages = useMemo(() => {
    if (!user) return [];
    return books
      .filter((b) => b.authorId !== user.id)
      .flatMap((b) => b.pages.filter((p) => p.authorId === user.id).map((p) => ({ book: b, page: p, num: b.pages.findIndex((x) => x.id === p.id) + 1 })));
  }, [books, user]);

  if (!user) {
    return (
      <div className="relative z-10 max-w-xl mx-auto px-4 py-24 text-center">
        <BookIcon className="w-10 h-10 text-dim mx-auto mb-4" />
        <h1 className="font-display font-bold text-2xl text-ivory tracking-tight">{t("pr.need.title")}</h1>
        <button
          onClick={() => nav({ name: "auth" })}
          className="press mt-6 px-6 py-3 rounded-xl bg-ember-500 text-void font-bold text-[13px] hover:bg-ember-400 transition-colors"
        >
          {t("pr.need.cta")}
        </button>
      </div>
    );
  }

  const totalChars =
    myBooks.reduce((s, b) => s + b.pages.reduce((x, p) => x + p.text.length, 0), 0) +
    myPages.reduce((s, x) => s + x.page.text.length, 0);

  const altsOfMine = myBooks.reduce((s, b) => s + alternativesOf(b.id).length, 0);

  return (
    <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-10">
      <div className="grid lg:grid-cols-[320px_1fr] gap-8 items-start">
        {/* формуляр читателя */}
        <Reveal>
          <div className="glass rounded-2xl overflow-hidden lg:sticky lg:top-24">
            <div className="p-6 pb-5" style={{ background: "linear-gradient(135deg, rgba(233,162,63,0.14), rgba(233,162,63,0.02))" }}>
              <span
                className="w-16 h-16 rounded-full grid place-items-center font-display font-black text-2xl text-void mb-4"
                style={{ background: "linear-gradient(135deg,#ffd9a0,#e9a23f)" }}
              >
                {user.name.trim()[0]?.toUpperCase()}
              </span>
              <h1 className="font-display font-black text-2xl text-ivory leading-tight tracking-tight">{user.name}</h1>
              <p className="text-[13px] text-sub font-medium mt-1 break-all">{user.email || t("pr.demoReader")}</p>
            </div>
            <div className="grid grid-cols-2 gap-px bg-edge">
              {[
                { label: t("pr.stat.books"), value: myBooks.length },
                { label: t("pr.stat.pages"), value: myPages.length },
                { label: t("pr.stat.branches"), value: altsOfMine },
                { label: t("pr.stat.chars"), value: totalChars },
              ].map((st) => (
                <div key={st.label} className="bg-panel p-4 text-center">
                  <p className="font-display font-black text-[22px] leading-none text-ivory">{fn(st.value)}</p>
                  <p className="text-[10.5px] text-dim font-semibold mt-1.5 uppercase tracking-wide">{st.label}</p>
                </div>
              ))}
            </div>
            <div className="p-6 space-y-2.5 text-[13px] border-t border-edge">
              <div className="flex justify-between gap-3">
                <span className="text-dim font-semibold">{t("pr.since")}</span>
                <span className="text-sub font-semibold">{fd(user.joinedAt)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-dim font-semibold">{t("pr.agreed")}</span>
                <span className="text-sub font-semibold">{fd(user.agreedAt)}</span>
              </div>
              <div className="pt-3 mt-2 border-t border-edge space-y-2">
                <button
                  onClick={() => requireAuth({ name: "compose", mode: "new" })}
                  className="press w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-ember-500 text-void font-bold text-[12.5px] hover:bg-ember-400 transition-colors"
                >
                  <QuillIcon className="w-4 h-4" /> {t("pr.newThought")}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => logout()}
                    className="press px-3 py-2.5 rounded-xl border border-edge text-[12px] font-bold text-sub hover:text-coral-400 hover:border-coral-500/50 transition-colors"
                  >
                    {t("pr.logout")}
                  </button>
                  <button
                    onClick={() => nav({ name: "catalog" })}
                    className="press px-3 py-2.5 rounded-xl border border-edge text-[12px] font-bold text-sub hover:text-ember-300 hover:border-ember-500/50 transition-colors"
                  >
                    {t("pr.toShelves")}
                  </button>
                </div>
              </div>
            </div>
            <AmbienceCard />
          </div>
        </Reveal>

        <div className="space-y-10">
          {/* мои книги */}
          <section>
            <Reveal>
              <div className="flex items-center gap-3 mb-5">
                <BookIcon className="w-5 h-5 text-ember-400" />
                <h2 className="font-display font-bold text-2xl sm:text-[26px] text-ivory tracking-tight">{t("pr.myBooks")}</h2>
                <span className="h-px flex-1 bg-edge" />
              </div>
            </Reveal>
            {myBooks.length === 0 ? (
              <Reveal>
                <div className="rounded-2xl border border-dashed border-edge-strong p-8 text-center">
                  <p className="font-display font-bold text-lg text-ivory">{t("pr.noBooks.title")}</p>
                  <p className="text-[13.5px] text-sub mt-1.5 mb-4">{t("pr.noBooks.sub")}</p>
                  <button
                    onClick={() => requireAuth({ name: "compose", mode: "new" })}
                    className="press px-5 py-3 rounded-xl bg-ember-500 text-void font-bold text-[12.5px] hover:bg-ember-400 transition-colors"
                  >
                    {t("pr.write")}
                  </button>
                </div>
              </Reveal>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {myBooks.map((b, i) => {
                  const sec = sectionOf(b.sectionId);
                  const alts = alternativesOf(b.id);
                  return (
                    <Reveal key={b.id} delay={(i % 2) * 90}>
                      <button
                        onClick={() => nav({ name: "book", bookId: b.id })}
                        className="glass rounded-2xl p-5 w-full text-left transition-all duration-300 hover:border-ember-500/40 hover:-translate-y-1 group press"
                      >
                        <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.14em]">
                          <span className="inline-flex items-center gap-1.5" style={{ color: sec.color }}>
                            <span className="w-2 h-2 rounded-[3px]" style={{ background: sec.color }} />
                            {t(sec.labelKey)}
                          </span>
                          {b.alternativeOf && (
                            <span className="inline-flex items-center gap-1 text-coral-400">
                              <BranchIcon className="w-3 h-3" /> {t("pr.branch")}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display font-bold text-[17px] text-ivory leading-snug mt-2 group-hover:text-ember-300 transition-colors tracking-tight">
                          «{b.title}»
                        </h3>
                        <p className="text-[12.5px] text-sub leading-relaxed mt-1.5 line-clamp-2">{excerpt(b.pages[0]?.text ?? "", 140)}</p>
                        <p className="text-[11.5px] text-dim font-semibold mt-3">
                          {fd(b.createdAt)} · {t("cmp.ctx.pages", b.pages.length)}
                          {alts.length > 0 && <> · {t("pr.branches", alts.length)}</>}
                        </p>
                      </button>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </section>

          {/* мои продолжения */}
          <section>
            <Reveal>
              <div className="flex items-center gap-3 mb-5">
                <PageIcon className="w-5 h-5 text-ember-400" />
                <h2 className="font-display font-bold text-2xl sm:text-[26px] text-ivory tracking-tight">{t("pr.myPages")}</h2>
                <span className="h-px flex-1 bg-edge" />
              </div>
            </Reveal>
            {myPages.length === 0 ? (
              <Reveal>
                <div className="rounded-2xl border border-dashed border-edge-strong p-8 text-center">
                  <p className="font-display font-bold text-lg text-ivory">{t("pr.noPages.title")}</p>
                  <p className="text-[13.5px] text-sub mt-1.5 mb-4">{t("pr.noPages.sub")}</p>
                  <button
                    onClick={() => nav({ name: "catalog" })}
                    className="press inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-edge text-sub font-bold text-[12.5px] hover:border-ember-500/50 hover:text-ember-300 transition-colors"
                  >
                    {t("pr.toRoom")} <ArrowIcon className="w-4 h-4" />
                  </button>
                </div>
              </Reveal>
            ) : (
              <div className="space-y-3">
                {myPages.map(({ book, page, num }, i) => {
                  const owner = users.find((u) => u.id === book.authorId);
                  const sec = sectionOf(book.sectionId);
                  return (
                    <Reveal key={page.id} delay={(i % 3) * 70}>
                      <button
                        onClick={() => nav({ name: "book", bookId: book.id, pageId: page.id })}
                        className="glass rounded-2xl px-5 py-4 w-full text-left transition-all duration-300 hover:border-ember-500/40 group press flex flex-col sm:flex-row sm:items-center gap-3"
                      >
                        <div className="flex-1">
                          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-dim">
                            <span style={{ color: sec.color }}>{t(sec.labelKey)}</span> · {t("pr.pageIn", num)}
                            <span className="text-ivory">«{book.title}»</span>
                            {t("pr.by", owner?.name ?? t("fb.archive"))}
                          </p>
                          <p className="text-[13.5px] text-sub leading-relaxed mt-1.5 line-clamp-2">{excerpt(page.text, 200)}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-[11.5px] text-dim font-semibold">{fd(page.createdAt)}</span>
                          <ArrowIcon className="w-4 h-4 text-ember-400 transition-transform duration-300 group-hover:translate-x-1" />
                        </div>
                      </button>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </section>

          <Reveal>
            <p className="text-[12px] text-dim leading-relaxed border-t border-edge pt-5 flex items-start gap-2.5">
              <ScaleIcon className="w-4 h-4 mt-0.5 shrink-0 text-sub" />
              {t("pr.note")}
              {mode === "demo" && t("pr.demoNote")}
            </p>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
