import { useMemo } from "react";
import { useStore, fmtDate, fmtNum, plural, excerpt, sectionOf } from "../store";
import { Reveal } from "../components/Chrome";
import { BranchIcon, QuillIcon, BookIcon, ArrowIcon, ScaleIcon, PageIcon } from "../components/Icons";

export function Profile() {
  const { user, users, books, nav, logout, requireAuth, alternativesOf } = useStore();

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
        <h1 className="font-display font-bold text-2xl text-mist">Формуляр доступен читателям фонда</h1>
        <button
          onClick={() => nav({ name: "auth" })}
          className="mt-6 px-6 py-3 rounded-sm bg-brass-500 text-ink-950 font-bold text-[13px] uppercase tracking-wide hover:bg-brass-300 transition-colors"
        >
          Войти по эмайлу
        </button>
      </div>
    );
  }

  const totalChars =
    myBooks.reduce((s, b) => s + b.pages.reduce((x, p) => x + p.text.length, 0), 0) +
    myPages.reduce((s, x) => s + x.page.text.length, 0);

  return (
    <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-10">
      <div className="grid lg:grid-cols-[320px_1fr] gap-8 items-start">
        {/* формуляр читателя */}
        <Reveal>
          <div className="rounded-sm border border-ink-700 bg-ink-800/60 overflow-hidden lg:sticky lg:top-24">
            <div className="p-6 pb-5" style={{ background: "linear-gradient(135deg, rgba(194,154,63,0.16), rgba(194,154,63,0.03))" }}>
              <span
                className="w-16 h-16 rounded-full grid place-items-center font-display font-black text-2xl text-ink-950 mb-4"
                style={{ background: "linear-gradient(135deg,#e8c987,#c29a3f)" }}
              >
                {user.name.trim()[0]?.toUpperCase()}
              </span>
              <h1 className="font-display font-black text-2xl text-mist leading-tight">{user.name}</h1>
              <p className="text-[13px] text-fog font-medium mt-1">{user.email}</p>
            </div>
            <div className="p-6 space-y-2.5 text-[13px]">
              <div className="flex justify-between gap-3">
                <span className="text-dim font-semibold">Читатель с</span>
                <span className="text-fog font-semibold">{fmtDate(user.joinedAt)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-dim font-semibold">Лицензия принята</span>
                <span className="text-fog font-semibold">{fmtDate(user.agreedAt)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-dim font-semibold">Своих книг</span>
                <span className="text-mist font-bold">{myBooks.length}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-dim font-semibold">Чужих страниц дописано</span>
                <span className="text-mist font-bold">{myPages.length}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-dim font-semibold">Знаков в фонде</span>
                <span className="text-mist font-bold">{fmtNum(totalChars)}</span>
              </div>
              <div className="pt-3 mt-2 border-t border-ink-700 space-y-2">
                <button
                  onClick={() => requireAuth({ name: "compose", mode: "new" })}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-sm bg-brass-500 text-ink-950 font-bold text-[12.5px] uppercase tracking-wide hover:bg-brass-300 transition-colors"
                >
                  <QuillIcon className="w-4 h-4" /> Новая мысль
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => logout()}
                    className="px-3 py-2.5 rounded-sm border border-ink-600 text-[12px] font-bold uppercase tracking-wide text-fog hover:text-clay-400 hover:border-clay-500/50 transition-colors"
                  >
                    Выйти
                  </button>
                  <button
                    onClick={() => nav({ name: "catalog" })}
                    className="px-3 py-2.5 rounded-sm border border-ink-600 text-[12px] font-bold uppercase tracking-wide text-fog hover:text-brass-300 hover:border-brass-500/50 transition-colors"
                  >
                    К полкам
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="space-y-10">
          {/* мои книги */}
          <section>
            <Reveal>
              <div className="flex items-center gap-3 mb-5">
                <BookIcon className="w-5 h-5 text-brass-400" />
                <h2 className="font-display font-bold text-2xl sm:text-[26px] text-mist">Мои книги в фонде</h2>
                <span className="h-px flex-1 bg-ink-700" />
              </div>
            </Reveal>
            {myBooks.length === 0 ? (
              <Reveal>
                <div className="rounded-sm border border-dashed border-ink-600 p-8 text-center">
                  <p className="font-display font-bold text-lg text-mist">Ваших книг пока нет</p>
                  <p className="text-[13.5px] text-fog mt-1.5 mb-4">Первая мысль — самая трудная. Дальше полка сама попросит продолжения.</p>
                  <button
                    onClick={() => requireAuth({ name: "compose", mode: "new" })}
                    className="px-5 py-3 rounded-sm bg-brass-500 text-ink-950 font-bold text-[12.5px] uppercase tracking-wide hover:bg-brass-300 transition-colors"
                  >
                    Записать мысль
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
                        className="w-full text-left rounded-sm border border-ink-700 bg-ink-800/60 p-5 hover:border-brass-500/50 hover:-translate-y-1 transition-all duration-300 group"
                      >
                        <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.14em]">
                          <span className="inline-flex items-center gap-1.5" style={{ color: sec.color }}>
                            <span className="w-2 h-2 rounded-[2px]" style={{ background: sec.color }} />
                            {sec.label}
                          </span>
                          {b.alternativeOf && (
                            <span className="inline-flex items-center gap-1 text-clay-400">
                              <BranchIcon className="w-3 h-3" /> ветвь
                            </span>
                          )}
                        </div>
                        <h3 className="font-display font-bold text-[17px] text-mist leading-snug mt-2 group-hover:text-brass-300 transition-colors">
                          «{b.title}»
                        </h3>
                        <p className="text-[12.5px] text-fog leading-relaxed mt-1.5 line-clamp-2">{excerpt(b.pages[0]?.text ?? "", 140)}</p>
                        <p className="text-[11.5px] text-dim font-semibold mt-3">
                          {fmtDate(b.createdAt)} · {b.pages.length} {plural(b.pages.length, "страница", "страницы", "страниц")}
                          {alts.length > 0 && <> · ветвей: {alts.length}</>}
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
                <PageIcon className="w-5 h-5 text-brass-400" />
                <h2 className="font-display font-bold text-2xl sm:text-[26px] text-mist">Мои страницы в чужих книгах</h2>
                <span className="h-px flex-1 bg-ink-700" />
              </div>
            </Reveal>
            {myPages.length === 0 ? (
              <Reveal>
                <div className="rounded-sm border border-dashed border-ink-600 p-8 text-center">
                  <p className="font-display font-bold text-lg text-mist">Вы ещё не дописывали чужих мыслей</p>
                  <p className="text-[13.5px] text-fog mt-1.5 mb-4">
                    Найдите на полке мысль, которую хочется продолжить, — каждая книга ждёт следующую страницу.
                  </p>
                  <button
                    onClick={() => nav({ name: "catalog" })}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-sm border border-ink-600 text-fog font-bold text-[12.5px] uppercase tracking-wide hover:border-brass-500/60 hover:text-brass-300 transition-colors"
                  >
                    В читальный зал <ArrowIcon className="w-4 h-4" />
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
                        className="w-full text-left rounded-sm border border-ink-700 bg-ink-800/50 px-5 py-4 hover:border-brass-500/50 hover:bg-ink-800 transition-all duration-300 group flex flex-col sm:flex-row sm:items-center gap-3"
                      >
                        <div className="flex-1">
                          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-fog">
                            <span style={{ color: sec.color }}>{sec.label}</span> · ваша страница {num} в книге{" "}
                            <span className="text-mist">«{book.title}»</span> (автор — {owner?.name ?? "—"})
                          </p>
                          <p className="text-[13.5px] text-fog leading-relaxed mt-1.5 line-clamp-2">{excerpt(page.text, 200)}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-[11.5px] text-dim font-semibold">{fmtDate(page.createdAt)}</span>
                          <ArrowIcon className="w-4 h-4 text-brass-400 transition-transform duration-300 group-hover:translate-x-1" />
                        </div>
                      </button>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </section>

          <Reveal>
            <p className="text-[12px] text-dim leading-relaxed border-t border-ink-700 pt-5 flex items-start gap-2.5">
              <ScaleIcon className="w-4 h-4 mt-0.5 shrink-0 text-fog" />
              Напоминаем: публикуясь в библиотеке, вы действуете в рамках принятой лицензии — администрация вправе
              использовать тексты по своему усмотрению, включая публикацию и предоставление языковым моделям, в том числе
              для их обучения.
            </p>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
