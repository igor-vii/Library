# Library of Thoughts — Launch & Growth Plan

**From zero to a self-sustaining library: first 100 users, product loops that carry growth, and the controlled "explosion".**

Companion file in Russian: [GROWTH.ru.md](GROWTH.ru.md).

---

## 0. Positioning (decide this first)

**One sentence.** *Library of Thoughts is where a thought is never finished: anyone continues it as a page, and disagreement opens a parallel branch.*

- **Category we play in:** collaborative writing / idea platforms (Notion-adjacent, Medium-adjacent) — but our wedge is **structured disagreement**. No one owns "branches of disagreement".
- **Primary audience (ICP #1):** writers of essays and longform in Russian-speaking intellectual internet — philosophy/tech/society readers, podcast listeners, Telegram-channel authors.
- **Secondary (ICP #2):** book clubs, seminar groups and editors who want a *structured* argument instead of a comment section.
- **Tone of the brand:** a serious, calm, well-lit library at night. Never cute, never loud. The design already carries this.

**Anti-goal:** don't fight social networks for "hot takes". Our moat is texts that grow over months.

---

## Phase 0 — Readiness (week −2 … 0)

Goal: no visitor ever sees an empty or broken product.

- [x] Design pass, ⌘K, share links, demo mode (done in this repo).
- [ ] Connect Supabase + run `schema.sql` and `seed.sql` (README, §2).
- [ ] Deploy on Vercel with a clean domain (e.g. `mysli.app` / `library-of-thoughts.vercel.app`).
- [ ] **Seed 10–15 real thoughts** (4 exist in `seed.sql`). Ask 5–10 smart friends to write the first ones *before* launch; quality of the first 20 books decides everything.
- [ ] Write 2 founding essays that demonstrate the mechanic: one book continued by 3 authors, one branch of disagreement.
- [ ] Analytics from day one: Plausible/Umami (privacy-friendly, matches brand) + Supabase query counts.
- [ ] OG-cards check: the "Поделиться" link must look good in Telegram and X.

**Exit criteria:** a stranger can open the link, read for 5 minutes, sign up and publish — without asking you anything.

---

## Phase 1 — First 100 users (weeks 1–4)

Goal: 100 registered readers, ≥20 contributors, first organic branch opened by a stranger. Not scale — *proof that the mechanic works*.

### Channels, in order of efficiency

1. **Personal circle, properly asked (15–25 users).**
   Don't post "check out my site". Instead: *"I started a thought about X — finish page 2, or open the branch where you disagree."* A concrete invitation to *participate* converts 5–10× better than a link.
2. **Telegram ecosystem (RU-language core, 30–50 users).**
   - 3–5 intellectual/essayist channels (philosophy, humanities, tech-commentary). Offer not "promo" but *content*: "the library opened a thought about X, the most interesting counter-branch gets published in your channel."
   - Post in 2–3 thematic chats you're already member of. Never spam — participate.
3. **Longform platforms (20–40 users).**
   - Habr / VC.ru: one article — *the story of the mechanic itself*: "Why disagreement needs a git-like format: we built a library where a thought is forked instead of argued in comments." Developers love git metaphors; this is your Trojan horse.
   - End the article with a live thought and an invitation to continue it.
4. **Reddit & HN (EN-text experiment, 10–30 users).**
   - r/philosophy, r/literature, r/writing: show the *format*, not the product ("We write essays that anyone can continue — here's what happened after 3 weeks").
   - Hacker News "Show HN" — save it for Phase 3, it's a one-shot bullet.
5. **Direct collaborations (5–15 users, but high quality).**
   - 5 micro-authors (1–5k subscribers each): offer a private "полка" (shelf) for their topic — they get a structured home for their ideas, you get content and their audience.

### Rules of Phase 1

- **Reply to every first contribution within an hour.** The first page a stranger writes must get a *continuation* (yours) — it teaches the loop.
- **Feature contributors.** A short weekly post "what grew in the library this week" (channel + site) makes authors famous, which is the only currency writers chase.
- Measure: signups, % who publish within 24h (activation), first stranger-branch.

---

## Phase 2 — Product loops (weeks 5–12)

Goal: growth stops depending on your hands. Two loops to build:

### Loop A — the Branch Invite (the core viral loop)

When a reader opens a branch, show a share card: *"Вера disagrees with page 2 of «Память — не хранилище»"* + button **"Read both versions"**. The recipient lands on a dramatic two-version page — the best possible landing — and one click from opening their own branch.

- Ship: OG-image per page (Vercel OG / satori, template: paper texture + quote + author).
- K-factor realistic target: **0.15–0.3** (every 10 readers bring 1.5–3 more). At this level loops compound with content marketing.

### Loop B — the Weekly Library

Auto-digest: 3 most-grown books + 1 hottest branch. Email/Telegram. It converts "readers" into "contributors" because every issue ends with: *"this thought stopped one page short of being interesting — finish it."*

### Supporting features (in priority order)

1. **"Continue" by URL** — anyone can open a branch with one click *without an account* (compose after auth, as now). Already works.
2. **Follow a book** — notify when a page you argued with gets a continuation. This is the retention hook: writers return for responses.
3. **Best-of shelf per department** — editor's selection; gives newcomers instant quality.
4. **Reading streaks** (profile: weeks in a row with a page). Adult version of Duolingo — a quiet ember counter, no cartoon owl.

### Metrics to watch weekly

| Metric | Phase-2 target |
|---|---|
| Activation (publish ≤24h after signup) | ≥ 25% |
| D7 retention of contributors | ≥ 20% |
| Branches per book (avg) | ≥ 0.4 |
| K-factor (Loop A) | ≥ 0.2 |
| Books with ≥3 authors | ≥ 30% |

---

## Phase 3 — The explosion (month 4+, one big shot)

A product like this doesn't "always grow" — it *ignites* once, when three things line up: enough content, a working loop, and a public stage.

### The trigger stack (execute in one week)

1. **Show HN** (Tuesday morning, EU-friendly): title = the mechanic, not the brand. *"Show HN: A library where a thought is forked when you disagree."* The git-of-ideas framing is HN-native. Prepare: 10+ deep books, EN interface string set (fast follow), instant replies to comments for 48h.
2. **Product Hunt** (same week, next day): assets ready, first-comment from maker, ask the Phase-1 contributors to support — they are the story.
3. **Telegram/VC wave**: publish "итоги месяца" — the most dramatic disagreement of the library, with the full two-version story.
4. **One challenge with a deadline:** *"24 часа: одна мысль — сто продолжений."* A famous essayist opens a thought in the morning; the library races to continue/branch it; the result becomes a permanent exhibition shelf. Deadlines + visible scoreboard = spike.
5. **2–3 podcast appearances** (гуманитарные подкасты): pitch = "спор, который не превращается в комментарий" — hosts love formats against comment-section decay.

### After the spike — convert or lose

- Pin "start here" shelf for the wave of newcomers.
- Ship the **EN version** right before/with the HN shot (UI strings + one seeded EN book) — half of HN traffic is non-RU.
- Keep the weekly library running forever; spikes decay, digests retain.

### Budget scenarios

| Scenario | Spend | Where |
|---|---|---|
| Zero-budget | $0 | everything above is effort, not money |
| Modest | $300–500 | OG/graphics assets, 2–3 channel collaborations, prizes for the challenge |
| Serious | $1.5–3k/mo | + micro-influencer retainer, EN-localization contractor, designer for weekly cards |

---

## Risks & anti-patterns (what kills libraries)

1. **Empty rooms.** Never advertise before there are 15+ quality books. A dated catalog is unrecoverable.
2. **Comments war.** If branches turn into snarky one-liners, the format dies. Guardrails: minimum length (already in DB), curator's picks, feature "ветвь недели" rewards *essays*.
3. **Spreading thin across channels.** Two channels done well > eight done poorly. RU-first: Telegram + one longform platform. EN only with the HN shot.
4. **Growth before retention.** If D7 of contributors < 15%, fix the follow/notify loop before any public push.
5. **Losing the calm.** The brand is a quiet night library. If growth tactics make it shout, you've won traffic and lost the product.

---

## 90-day calendar (compressed)

| Week | Action |
|---|---|
| −2…0 | Supabase + Vercel, seed 10–15 thoughts, analytics, OG-cards |
| 1 | Personal-circle invitations, fix onboarding friction |
| 2 | Telegram: 3–5 channel collabs, first "what grew this week" |
| 3 | Habr/VC article (git-of-ideas), 2 micro-author shelves |
| 4 | First stranger-branch target, digest loop launch |
| 5–6 | Ship Branch Invite card + page OG-images |
| 7–8 | Follow-a-book notifications, best-of shelves |
| 9–10 | EN strings + 1 EN book; rehearse HN/PH assets |
| 11 | **Show HN → Product Hunt → challenge week** |
| 12 | Convert wave: start-here shelf, digest scale-up, retro |

**North star:** *pages written by people who joined organically, per week.*
Everything above is instrumentation; the star is the star.
