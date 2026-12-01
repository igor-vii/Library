import { useEffect, useState, type FormEvent } from "react";
import { useStore } from "../store";
import { useT } from "../lib/i18n";
import { Reveal } from "../components/Chrome";
import { MailIcon, LockIcon, UserIcon, CheckIcon, ScaleIcon, BookIcon, BranchIcon, QuillIcon, CloudIcon } from "../components/Icons";

const inputCls =
  "w-full rounded-xl bg-void/60 border border-edge focus:border-ember-500/60 text-[14px] text-ivory placeholder:text-dim pl-10 pr-4 py-3 transition-colors duration-200";

export function Auth() {
  const { mode, users, register, login, loginAs, openAgreement, user, nav } = useStore();
  const { t, fd } = useT();
  const [tab, setTab] = useState<"register" | "login">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // в облаке успех приходит асинхронно: снимаем busy, когда пользователь появился
  useEffect(() => {
    if (user) setBusy(false);
  }, [user]);

  if (user) {
    return (
      <div className="relative z-10 max-w-xl mx-auto px-4 py-24 text-center">
        <CheckIcon className="w-10 h-10 text-ember-400 mx-auto mb-4" />
        <h1 className="font-display font-bold text-2xl text-ivory tracking-tight">
          {t("au.already", user.name.split(" ")[0])}
        </h1>
        <button
          onClick={() => nav({ name: "profile" })}
          className="press mt-6 px-6 py-3 rounded-xl bg-ember-500 text-void font-bold text-[13px] hover:bg-ember-400 transition-colors"
        >
          {t("au.openLedger")}
        </button>
      </div>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (tab === "register") {
      if (name.trim().length < 2) return setErr(t("au.err.name"));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setErr(t("toast.badEmail"));
      if (password.length < 6) return setErr(t("toast.shortPassword"));
      if (!agreed) return setErr(t("au.err.agree"));
    }
    setBusy(true);
    const e2 =
      tab === "register"
        ? register(name, email, password)
        : login(email, password);
    if (e2) {
      setErr(e2);
      setBusy(false);
    } else if (mode === "cloud") {
      // облачные операции асинхронны; ошибки и успех придут тостами
      window.setTimeout(() => setBusy(false), 6000);
    } else {
      setBusy(false);
    }
  };

  return (
    <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-10">
      <div className="grid lg:grid-cols-[1fr_1.15fr] gap-10 items-start">
        {/* левая колонка — зачем это */}
        <Reveal>
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.3em] text-ember-400 mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-ember-500/60" /> {t("au.kicker")}
            </p>
            <h1 className="font-display font-black text-ivory text-4xl sm:text-5xl leading-[1.05] tracking-tight">
              {t("au.h1a")}
              <span className="italic text-ember-400 font-bold">{t("au.h1em")}</span>
              {t("au.h1b")}
            </h1>
            <p className="text-[14.5px] text-sub leading-relaxed mt-5 max-w-md">{t("au.lead")}</p>
            <ul className="mt-7 space-y-3.5">
              <li className="flex items-start gap-3">
                <QuillIcon className="w-5 h-5 text-ember-400 mt-0.5 shrink-0" />
                <p className="text-[13.5px] text-sub leading-relaxed">
                  <strong className="text-ivory">{t("au.f1t")}</strong> {t("au.f1p")}
                </p>
              </li>
              <li className="flex items-start gap-3">
                <BookIcon className="w-5 h-5 text-ember-400 mt-0.5 shrink-0" />
                <p className="text-[13.5px] text-sub leading-relaxed">
                  <strong className="text-ivory">{t("au.f2t")}</strong> {t("au.f2p")}
                </p>
              </li>
              <li className="flex items-start gap-3">
                <BranchIcon className="w-5 h-5 text-coral-400 mt-0.5 shrink-0" />
                <p className="text-[13.5px] text-sub leading-relaxed">
                  <strong className="text-ivory">{t("au.f3t")}</strong> {t("au.f3p")}
                </p>
              </li>
            </ul>

            {mode === "demo" && (
              <div className="mt-8 glass rounded-2xl p-4">
                <p className="text-[12px] font-bold uppercase tracking-[0.15em] text-sub mb-2.5">{t("au.demo.title")}</p>
                <p className="text-[12.5px] text-dim leading-relaxed mb-3">{t("au.demo.sub")}</p>
                <div className="flex flex-wrap gap-2">
                  {users.slice(0, 3).map((u) => (
                    <button
                      key={u.id}
                      onClick={() => loginAs?.(u.id)}
                      className="press inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-edge text-[12.5px] font-bold text-sub hover:border-ember-500/50 hover:text-ember-300 transition-all duration-200"
                    >
                      <span
                        className="w-5.5 h-5.5 rounded-full grid place-items-center font-display font-bold text-[10.5px] text-void"
                        style={{ background: "linear-gradient(135deg,#ffd9a0,#e9a23f)" }}
                      >
                        {u.name[0]}
                      </span>
                      {u.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === "cloud" && (
              <div className="mt-8 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl glass-2 text-[12px] font-semibold text-sub">
                <CloudIcon className="w-4 h-4 text-[#7fc7b5]" />
                {t("au.cloudNote")}
              </div>
            )}
          </div>
        </Reveal>

        {/* правая колонка — форма */}
        <Reveal delay={130}>
          <div className="glass rounded-2xl overflow-hidden shadow-[var(--shadow-lift)]">
            <div className="grid grid-cols-2">
              {(
                [
                  ["register", t("au.tab.reg")],
                  ["login", t("au.tab.login")],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => {
                    setTab(val);
                    setErr(null);
                  }}
                  className={`py-4 text-[13px] font-bold uppercase tracking-[0.14em] transition-all duration-200 border-b-2 ${
                    tab === val
                      ? "bg-ember-500/10 text-ember-300 border-ember-500"
                      : "text-dim border-transparent hover:text-sub bg-white/[0.02]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={submit} className="p-6 sm:p-8 space-y-4">
              {tab === "register" && (
                <div>
                  <label className="block text-[11.5px] font-bold uppercase tracking-[0.14em] text-sub mb-1.5">
                    {t("au.name")}
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4.5 h-4.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-dim" />
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("au.namePh")} className={inputCls} />
                  </div>
                </div>
              )}
              <div>
                <label className="block text-[11.5px] font-bold uppercase tracking-[0.14em] text-sub mb-1.5">{t("au.email")}</label>
                <div className="relative">
                  <MailIcon className="w-4.5 h-4.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-dim" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t("au.emailPh")}
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11.5px] font-bold uppercase tracking-[0.14em] text-sub mb-1.5">{t("au.password")}</label>
                <div className="relative">
                  <LockIcon className="w-4.5 h-4.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-dim" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={tab === "register" ? t("au.passPh.new") : t("au.passPh.old")}
                    className={inputCls}
                  />
                </div>
              </div>

              {tab === "register" && (
                <label className="flex items-start gap-3 cursor-pointer group rounded-xl border border-edge bg-void/40 px-4 py-3.5 hover:border-ember-500/40 transition-colors">
                  <span
                    className={`w-5 h-5 mt-0.5 rounded-md border grid place-items-center shrink-0 transition-all duration-200 ${
                      agreed ? "bg-ember-500 border-ember-500 text-void" : "border-edge-strong group-hover:border-ember-400"
                    }`}
                  >
                    {agreed && <CheckIcon className="w-3.5 h-3.5" />}
                  </span>
                  <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="sr-only" />
                  <span className="text-[12.5px] leading-relaxed text-sub">
                    {t("au.agree.a")}{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        openAgreement(() => setAgreed(true));
                      }}
                      className="link-under font-bold text-ember-300 inline-flex items-center gap-1"
                    >
                      <ScaleIcon className="w-3.5 h-3.5" /> {t("au.agree.link")}
                    </button>
                    {t("au.agree.b")}
                  </span>
                </label>
              )}

              {err && (
                <p className="text-[13px] font-semibold text-coral-400 bg-coral-500/10 border border-coral-500/30 rounded-xl px-4 py-3">
                  {err}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="press w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-ember-500 text-void font-bold text-[13.5px] transition-all duration-300 hover:bg-ember-400 hover:shadow-[var(--shadow-ember)] active:scale-[0.99] disabled:opacity-60 disabled:pointer-events-none"
              >
                {busy ? t("au.submit.busy") : tab === "register" ? t("au.submit.reg") : t("au.submit.login")}
              </button>

              {tab === "register" && (
                <p className="text-[11.5px] text-dim leading-snug text-center">{t("au.licenseDate", fd(new Date().toISOString()))}</p>
              )}
            </form>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
