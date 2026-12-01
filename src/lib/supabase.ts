import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Единая точка подключения к Supabase.
 *
 * Переменные окружения (Vite, файл .env.local в корне проекта):
 *   VITE_SUPABASE_URL      — Project URL из настроек Supabase
 *   VITE_SUPABASE_ANON_KEY — публичный anon-ключ (безопасен для фронтенда,
 *                            доступ ограничен RLS-политиками)
 *
 * Если переменные не заданы — приложение работает в демо-режиме
 * на localStorage: сайт живой, но данные не покидают браузер.
 */
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isCloud = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isCloud
  ? createClient(url as string, anonKey as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export type CloudBookRow = {
  id: string;
  title: string;
  section_id: string;
  author_id: string | null;
  alternative_book_id: string | null;
  alternative_page_id: string | null;
  created_at: string;
};

export type CloudPageRow = {
  id: string;
  book_id: string;
  author_id: string | null;
  text: string;
  created_at: string;
};

export type CloudProfileRow = {
  id: string;
  name: string;
  agreed_at: string | null;
  created_at: string;
};
