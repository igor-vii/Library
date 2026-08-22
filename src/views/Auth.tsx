import { useState, type FormEvent } from "react";
import { useStore, fmtDate } from "../store";
import { Reveal } from "../components/Chrome";
import { MailIcon, LockIcon, UserIcon, CheckIcon, ScaleIcon, BookIcon, BranchIcon, QuillIcon } from "../components/Icons";

const inputCls =
  "w-full rounded-sm bg-ink-900/80 border border-ink-600 focus:border-brass-500/70 text-[14px] text-mist placeholder:text-dim pl-10 pr-4 py-3 transition-colors duration-300";

export function Auth() {
  const { users, register, login, loginAs, openAgreement, user, nav } = useStore();
  const [tab, setTab] = useState<"register" | "login">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (user) {
    return (
      <div className="relative z-10 max-w-xl mx-auto px-4 py-24 text-center">
        <CheckIcon className="w-10 h-10 text-brass-400 mx-auto mb-4" />
        <h1 className="font-display font-bold text-2xl text-mist">Вы уже в читальном зале, {user.name.split(" ")[0]}</h1>
        <button
          onClick={() => nav({ name: "profile" })}
          className="mt-6 px-6 py-3 rounded-sm bg-brass-500 text-ink-950 font-bold text-[13px] uppercase tracking-wide hover:bg-brass-300 transition-colors"
        >
          Открыть мой формуляр
        </button>
      </div>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (tab === "register") {
      if (name.trim().length < 2) return setErr("Укажите имя — его увидят читатели библиотеки.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setErr("Похоже, в эмайле опечатка.");
      if (password.length < 6) return setErr("Пароль — не меньше 6 знаков.");
      if (!agreed) return setErr("Без принятия лицензионного соглашения регистрация невозможна.");
      const e2 = register(name, email, password);
      if (e2) setErr(e2);
    } else {
      const e2 = login(email, password);
      if (e2) setErr(e2);
    }
  };

  return (
    <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-10">
      <div className="grid lg:grid-cols-[1fr_1.15fr] gap-10 items-start">
        {/* левая колонка — зачем это */}
        <Reveal>
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.3em] text-brass-400 mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-brass-500/60" /> абонемент
            </p>
            <h1 className="font-display font-black text-mist text-4xl sm:text-5xl leading-[1.02]">
              Читальный зал <span className="italic text-brass-400 font-bold">открыт каждому</span> — письменно — по эмайлу
            </h1>
            <p className="text-[14.5px] text-fog leading-relaxed mt-5 max-w-md">
              Читать можно без регистрации. Но чтобы записать мысль, дописать страницу или открыть ветвь несогласия,
              нужен читательский билет — простая регистрация по эмайлу.
            </p>
            <ul className="mt-7 space-y-3.5">
              <li className="flex items-start gap-3">
                <QuillIcon className="w-5 h-5 text-brass-400 mt-0.5 shrink-0" />
                <p className="text-[13.5px] text-fog leading-relaxed">
                  <strong className="text-mist">Первоначальные мысли</strong> до 10 000 знаков — в пяти отделах, от
                  теологии до технологии.
                </p>
              </li>
              <li className="flex items-start gap-3">
                <BookIcon className="w-5 h-5 text-brass-400 mt-0.5 shrink-0" />
                <p className="text-[13.5px] text-fog leading-relaxed">
                  <strong className="text-mist">Продолжения</strong> до 5 000 знаков — без ограничения по количеству,
                  для всех и для каждого.
                </p>
              </li>
              <li className="flex items-start gap-3">
                <BranchIcon className="w-5 h-5 text-clay-400 mt-0.5 shrink-0" />
                <p className="text-[13.5px] text-fog leading-relaxed">
                  <strong className="text-mist">Ветви несогласия</strong> — альтернативные книги со ссылкой на
                  первоисточник, с датой и автором каждой записи.
                </p>
              </li>
            </ul>
            <div className="mt-8 rounded-sm border border-ink-700 bg-ink-800/50 p-4">
              <p className="text-[12px] font-bold uppercase tracking-[0.15em] text-fog mb-2.5">Демо-вход для осмотра</p>
              <p className="text-[12.5px] text-dim leading-relaxed mb-3">
                Можно войти одним из авторов фонда и сразу попробовать дописать страницу:
              </p>
              <div className="flex flex-wrap gap-2">
                {users.slice(0, 3).map((u) => (
                  <button
                    key={u.id}
                    onClick={() => loginAs(u.id)}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-sm border border-ink-600 text-[12.5px] font-bold text-fog hover:border-brass-500/60 hover:text-brass-300 transition-all duration-300"
                  >
                    <span
                      className="w-5.5 h-5.5 rounded-full grid place-items-center font-display font-bold text-[10.5px] text-ink-950"
                      style={{ background: "linear-gradient(135deg,#e8c987,#c29a3f)" }}
                    >
                      {u.name[0]}
                    </span>
                    {u.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        {/* правая колонка — форма */}
        <Reveal delay={130}>
          <div className="rounded-sm border border-ink-700 bg-ink-800/60 overflow-hidden">
            <div className="grid grid-cols-2">
              {(
                [
                  ["register", "Регистрация"],
                  ["login", "Вход"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => {
                    setTab(val);
                    setErr(null);
                  }}
                  className={`py-4 text-[13px] font-bold uppercase tracking-[0.14em] transition-all duration-300 border-b-2 ${
                    tab === val
                      ? "bg-ink-800 text-brass-300 border-brass-500"
                      : "bg-ink-900/60 text-dim border-transparent hover:text-fog"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={submit} className="p-6 sm:p-8 space-y-4">
              {tab === "register" && (
                <div>
                  <label className="block text-[11.5px] font-bold uppercase tracking-[0.14em] text-fog mb-1.5">
                    Имя (видно читателям)
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4.5 h-4.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-dim" />
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Например: Анна Ветрова" className={inputCls} />
                  </div>
                </div>
              )}
              <div>
                <label className="block text-[11.5px] font-bold uppercase tracking-[0.14em] text-fog mb-1.5">Эмаил</label>
                <div className="relative">
                  <MailIcon className="w-4.5 h-4.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-dim" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.ru"
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11.5px] font-bold uppercase tracking-[0.14em] text-fog mb-1.5">Пароль</label>
                <div className="relative">
                  <LockIcon className="w-4.5 h-4.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-dim" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={tab === "register" ? "Не меньше 6 знаков" : "Ваш пароль"}
                    className={inputCls}
                  />
                </div>
              </div>

              {tab === "register" && (
                <label className="flex items-start gap-3 cursor-pointer group rounded-sm border border-ink-600 bg-ink-900/50 px-4 py-3.5 hover:border-brass-500/50 transition-colors">
                  <span
                    className={`w-5 h-5 mt-0.5 rounded-[3px] border grid place-items-center shrink-0 transition-all duration-200 ${
                      agreed ? "bg-brass-500 border-brass-500 text-ink-950" : "border-fog group-hover:border-brass-400"
                    }`}
                  >
                    {agreed && <CheckIcon className="w-3.5 h-3.5" />}
                  </span>
                  <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="sr-only" />
                  <span className="text-[12.5px] leading-relaxed text-fog">
                    Я прочитал(а) и принимаю{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        openAgreement(() => setAgreed(true));
                      }}
                      className="link-under font-bold text-brass-300 inline-flex items-center gap-1"
                    >
                      <ScaleIcon className="w-3.5 h-3.5" /> пользовательское соглашение
                    </button>
                    , включая лицензию на использование моих текстов администрацией сайта, в том числе для публикации и
                    предоставления языковым моделям (LLM) и их обучения.
                  </span>
                </label>
              )}

              {err && (
                <p className="text-[13px] font-semibold text-clay-400 bg-clay-500/10 border border-clay-500/30 rounded-sm px-4 py-3">
                  {err}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-sm bg-brass-500 text-ink-950 font-bold text-[13.5px] uppercase tracking-wide hover:bg-brass-300 hover:shadow-[0_14px_30px_-10px_rgba(194,154,63,0.5)] transition-all duration-300 active:scale-[0.99]"
              >
                {tab === "register" ? "Получить читательский билет" : "Войти в читальный зал"}
              </button>

              {tab === "register" && (
                <p className="text-[11.5px] text-dim leading-snug text-center">
                  Дата принятия лицензии фиксируется в вашем формуляре: {fmtDate(new Date().toISOString())}
                </p>
              )}
            </form>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
