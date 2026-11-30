-- ============================================================
-- БИБЛИОТЕКА МЫСЛЕЙ · схема Supabase (Postgres)
-- ------------------------------------------------------------
-- Как применять: Supabase Dashboard → SQL Editor → New query →
-- вставить весь файл → Run. Можно запускать повторно: всё
-- идемпотентно (IF NOT EXISTS / DROP IF EXISTS).
-- ============================================================

-- ---------- 1. Профили читателей ----------
-- Профиль создаётся автоматически при регистрации (триггер ниже).
-- FK на auth.users намеренно нет: сид-авторы существуют без эмаила.
create table if not exists public.profiles (
  id         uuid primary key,
  name       text not null default 'Читатель',
  agreed_at  timestamptz,                    -- когда принят лицензионный договор
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'Читательские билеты: имя, дата регистрации, дата принятия лицензии';

-- ---------- 2. Книги (первоначальные мысли и ветви) ----------
create table if not exists public.books (
  id                  uuid primary key default gen_random_uuid(),
  title               text not null check (char_length(btrim(title)) between 4 and 120),
  section_id          text not null check (section_id in
                        ('theology','philosophy','sociology','politics','technology')),
  author_id           uuid references public.profiles(id) on delete set null,
  alternative_book_id uuid references public.books(id) on delete set null,
  alternative_page_id uuid,
  created_at          timestamptz not null default now()
);

comment on table public.books is 'Книга = первоначальная мысль; alternative_* связывает ветвь несогласия с первоисточником';

-- ---------- 3. Страницы (продолжения) ----------
create table if not exists public.pages (
  id         uuid primary key default gen_random_uuid(),
  book_id    uuid not null references public.books(id) on delete cascade,
  author_id  uuid references public.profiles(id) on delete set null,
  text       text not null check (char_length(btrim(text)) between 40 and 10000),
  created_at timestamptz not null default now()
);

comment on table public.pages is 'Страницы книги; порядок определяется created_at';

-- ---------- 4. Индексы ----------
create index if not exists pages_book_idx     on public.pages (book_id, created_at);
create index if not exists pages_author_idx   on public.pages (author_id);
create index if not exists books_section_idx  on public.books (section_id, created_at desc);
create index if not exists books_author_idx   on public.books (author_id);
create index if not exists books_alt_idx      on public.books (alternative_book_id);

-- ============================================================
-- 5. Безопасность: RLS — читать всем, писать только входящим
-- ============================================================

alter table public.profiles enable row level security;
alter table public.books    enable row level security;
alter table public.pages    enable row level security;

-- профили: публично видны (имена авторов), менять может только владелец
drop policy if exists "profiles are public" on public.profiles;
create policy "profiles are public" on public.profiles
  for select using (true);

drop policy if exists "own profile is editable" on public.profiles;
create policy "own profile is editable" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "own profile is insertable" on public.profiles;
create policy "own profile is insertable" on public.profiles
  for insert with check (auth.uid() = id);

-- книги: публично читаются, пишет только автор под своим id
drop policy if exists "books are public" on public.books;
create policy "books are public" on public.books
  for select using (true);

drop policy if exists "authors create books" on public.books;
create policy "authors create books" on public.books
  for insert with check (auth.uid() = author_id);

-- страницы: публично читаются, пишет только автор под своим id
drop policy if exists "pages are public" on public.pages;
create policy "pages are public" on public.pages
  for select using (true);

drop policy if exists "authors add pages" on public.pages;
create policy "authors add pages" on public.pages
  for insert with check (auth.uid() = author_id);

-- ============================================================
-- 6. Автосоздание профиля при регистрации
-- ============================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data->>'name'), ''), split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- 7. Realtime: живой читальный зал (новые страницы видны сразу)
-- ============================================================

do $$
begin
  alter publication supabase_realtime add table public.books;
exception
  when duplicate_object then null; -- уже добавлена
end $$;

do $$
begin
  alter publication supabase_realtime add table public.pages;
exception
  when duplicate_object then null;
end $$;

-- ============================================================
-- Готово. Дальше: supabase/seed.sql — посевные книги фонда.
-- ============================================================
