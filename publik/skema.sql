-- Jalankan sekali di Supabase: SQL Editor > New query > tempel semua > Run. Aman dijalankan ulang.

create table if not exists public.item (
  uid uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  c   text        not null check (c ~ '^[a-z]{1,20}$'),
  id  text        not null check (id ~ '^[A-Za-z0-9_-]{1,60}$'),
  v   jsonb       check (v is null or (jsonb_typeof(v) = 'object' and octet_length(v::text) <= 200000)), -- null = sudah dihapus
  u   timestamptz not null default clock_timestamp(),
  primary key (uid, c, id)
);
create index if not exists item_uid_u on public.item (uid, u);

-- Waktu ubah selalu dari server, dan tiap akun dibatasi 20.000 item.
create or replace function public.item_cap() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  new.u := clock_timestamp();
  if tg_op = 'INSERT' and (select count(*) from public.item where uid = new.uid) >= 20000
     and not exists (select 1 from public.item where uid = new.uid and c = new.c and id = new.id) then
    raise exception 'Batas 20.000 item per akun tercapai' using errcode = '54000';
  end if;
  return new;
end $$;
drop trigger if exists item_cap on public.item;
create trigger item_cap before insert or update on public.item for each row execute function public.item_cap();

-- Setiap orang hanya bisa membaca dan menulis datanya sendiri.
alter table public.item enable row level security;
drop policy if exists item_baca on public.item;
drop policy if exists item_tambah on public.item;
drop policy if exists item_ubah on public.item;
create policy item_baca   on public.item for select to authenticated using (uid = (select auth.uid()));
create policy item_tambah on public.item for insert to authenticated with check (uid = (select auth.uid()));
create policy item_ubah   on public.item for update to authenticated using (uid = (select auth.uid())) with check (uid = (select auth.uid()));
revoke all on public.item from anon, authenticated;
grant select, insert, update on public.item to authenticated;

-- Hapus akun sendiri beserta seluruh datanya.
create or replace function public.hapus_akun() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke all on function public.hapus_akun() from public, anon;
grant execute on function public.hapus_akun() to authenticated;
