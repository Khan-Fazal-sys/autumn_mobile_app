-- Autumn Journal: profiles, journal entries, journal media, RLS and private photo storage.
--
-- Every table is protected by row level security: a signed-in user can only ever
-- read or change rows where they are the owner (auth.uid()). The app never sends
-- a trusted user id — ownership columns default to auth.uid() and are checked by policy.

-- ---------------------------------------------------------------------------
-- Shared helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Profiles are created by the signup trigger below and removed with the auth user,
-- so clients get no insert/delete rights. Only display_name is client-editable.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name) on table public.profiles to authenticated;

-- Create a profile for every new auth user, using the display name sent as
-- user metadata at signup. SECURITY DEFINER so it can write past RLS; the empty
-- search_path stops it from resolving objects in attacker-controlled schemas.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''), 80)
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- journal_entries
-- ---------------------------------------------------------------------------

create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  content text not null check (char_length(btrim(content)) between 1 and 20000),
  entry_date date not null default current_date,
  mood text check (mood in ('happy', 'calm', 'grateful', 'thoughtful', 'sad', 'stressed')),
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Newest-first listing per user, and the favourites filter.
create index journal_entries_user_date_idx
  on public.journal_entries (user_id, entry_date desc, created_at desc);
create index journal_entries_user_favorite_idx
  on public.journal_entries (user_id, entry_date desc)
  where is_favorite;

-- Keep id, owner and creation time immutable, and stamp updated_at.
create or replace function public.journal_entries_before_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id <> old.id or new.user_id <> old.user_id or new.created_at <> old.created_at then
    raise exception 'id, user_id and created_at cannot be changed'
      using errcode = '42501';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger journal_entries_before_update
  before update on public.journal_entries
  for each row execute function public.journal_entries_before_update();

alter table public.journal_entries enable row level security;

create policy "Users can view their own entries"
  on public.journal_entries for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own entries"
  on public.journal_entries for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own entries"
  on public.journal_entries for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own entries"
  on public.journal_entries for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on table public.journal_entries from anon, authenticated;
grant select, insert, update, delete on table public.journal_entries to authenticated;

-- ---------------------------------------------------------------------------
-- journal_media
-- ---------------------------------------------------------------------------

create table public.journal_media (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.journal_entries (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  storage_path text not null unique,
  created_at timestamptz not null default now(),
  -- The object must live in {user_id}/{entry_id}/ and be a single plain file name.
  constraint journal_media_path_matches_owner check (
    storage_path ~ ('^' || user_id::text || '/' || entry_id::text || '/[A-Za-z0-9._-]+$')
  )
);

create index journal_media_entry_idx on public.journal_media (entry_id);
create index journal_media_user_idx on public.journal_media (user_id);

-- At most three photos per entry. The entry row is locked so two concurrent
-- uploads can't both slip under the limit.
create or replace function public.journal_media_enforce_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  perform 1 from public.journal_entries where id = new.entry_id for update;
  if (select count(*) from public.journal_media where entry_id = new.entry_id) >= 3 then
    raise exception 'An entry can have at most 3 photos'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger journal_media_enforce_limit
  before insert on public.journal_media
  for each row execute function public.journal_media_enforce_limit();

alter table public.journal_media enable row level security;

create policy "Users can view their own media"
  on public.journal_media for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can attach media to their own entries"
  on public.journal_media for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.journal_entries e
      where e.id = entry_id and e.user_id = (select auth.uid())
    )
  );

create policy "Users can delete their own media"
  on public.journal_media for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Media rows are never edited, only added or removed.
revoke all on table public.journal_media from anon, authenticated;
grant select, insert, delete on table public.journal_media to authenticated;

-- ---------------------------------------------------------------------------
-- Dashboard statistics (runs with the caller's rights, so RLS still applies)
-- ---------------------------------------------------------------------------

create or replace function public.get_journal_stats()
returns json
language sql
stable
security invoker
set search_path = ''
as $$
  select json_build_object(
    'total_entries', count(*),
    'favorite_entries', count(*) filter (where e.is_favorite),
    'mood_counts', coalesce(
      (
        select json_object_agg(m.mood, m.total)
        from (
          select mood, count(*) as total
          from public.journal_entries
          where user_id = (select auth.uid()) and mood is not null
          group by mood
        ) m
      ),
      '{}'::json
    )
  )
  from public.journal_entries e
  where e.user_id = (select auth.uid());
$$;

revoke execute on function public.get_journal_stats() from public, anon;
grant execute on function public.get_journal_stats() to authenticated;

-- ---------------------------------------------------------------------------
-- Private photo storage
-- ---------------------------------------------------------------------------

-- Private bucket: no public URLs. Files are read through short-lived signed URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'journal-media',
  'journal-media',
  false,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Objects are stored as {user_id}/{entry_id}/{file}. A user can only touch
-- their own top-level folder, and can only upload into an entry they own.
create policy "journal_media: users read own files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'journal-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "journal_media: users upload into own entries"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'journal-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.journal_entries e
      where e.id::text = (storage.foldername(name))[2]
        and e.user_id = (select auth.uid())
    )
  );

create policy "journal_media: users delete own files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'journal-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
