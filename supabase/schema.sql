create table software_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  platform text not null default '',
  version text,
  source_url text not null,
  source_type text not null default 'link',
  install_notes text,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index software_entries_user_idx on software_entries (user_id);

alter table software_entries enable row level security;

create policy "select own entries"
  on software_entries for select
  using (auth.uid () = user_id);

create policy "insert own entries"
  on software_entries for insert
  with check (auth.uid () = user_id);

create policy "update own entries"
  on software_entries for update
  using (auth.uid () = user_id)
  with check (auth.uid () = user_id);

create policy "delete own entries"
  on software_entries for delete
  using (auth.uid () = user_id);
