-- Table et espace photo de « Ma vie ». Chaque compte ne voit que ses propres données.
create table if not exists public.vie_docs (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (owner, id)
);
alter table public.vie_docs enable row level security;
revoke all on public.vie_docs from anon;
grant select, insert, update, delete on public.vie_docs to authenticated;
create policy "ma vie" on public.vie_docs for all to authenticated
  using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('vie-photos', 'vie-photos', false, 10485760, array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
create policy "ma vie photos" on storage.objects for all to authenticated
  using (bucket_id = 'vie-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'vie-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
