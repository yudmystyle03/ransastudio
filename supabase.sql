-- Jalankan sekali di Supabase: SQL Editor > New query > Run
create table public.alamat (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  label text not null default 'Rumah' check (length(label) <= 30),
  nama text not null check (length(nama) between 1 and 80),
  telepon text not null check (telepon ~ '^[0-9+ -]{9,18}$'),
  alamat text not null check (length(alamat) between 5 and 300),
  kecamatan text not null check (length(kecamatan) <= 60),
  kota text not null check (length(kota) <= 60),
  provinsi text not null check (length(provinsi) <= 60),
  kodepos text not null check (kodepos ~ '^[0-9]{5}$'),
  utama boolean not null default false,
  dibuat timestamptz not null default now()
);
create index alamat_user on public.alamat (user_id);

-- Akun yang boleh membuka halaman admin. Cara menambah admin ada di bagian paling bawah.
create table public.admin (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table public.pesanan (
  id uuid primary key default gen_random_uuid(),
  no text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  email text,
  items jsonb not null,
  alamat jsonb not null,
  kurir jsonb not null,
  subtotal integer not null,
  ongkir integer not null,
  total integer not null,
  status text not null default 'belum_bayar'
    check (status in ('belum_bayar','kedaluwarsa','batal','dibayar','diproses','dikirim','masalah','diterima','selesai')),
  bayar_url text,
  kedaluwarsa timestamptz not null,
  dibayar timestamptz,
  resi text,
  dibuat timestamptz not null default now()
);
create index pesanan_user on public.pesanan (user_id, dibuat desc);
create index pesanan_lunas on public.pesanan (dibayar desc) where dibayar is not null;

create schema if not exists private;
create function private.adalah_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.admin where user_id = (select auth.uid())) $$;
revoke all on function private.adalah_admin() from public;
grant usage on schema private to authenticated;
grant execute on function private.adalah_admin() to authenticated;

alter table public.alamat enable row level security;
alter table public.pesanan enable row level security;
alter table public.admin enable row level security;

create policy "alamat milik sendiri" on public.alamat for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "cek diri sendiri" on public.admin for select to authenticated
  using ((select auth.uid()) = user_id);
-- Pembeli membaca pesanannya sendiri. Admin membaca semua pesanan yang sudah dibayar.
-- Membuat dan mengubah pesanan hanya lewat server (folder api).
create policy "baca pesanan" on public.pesanan for select to authenticated
  using ((select auth.uid()) = user_id or (dibayar is not null and (select private.adalah_admin())));

revoke all on public.alamat, public.pesanan, public.admin from anon, authenticated;
grant select, insert, update, delete on public.alamat to authenticated;
grant select on public.pesanan, public.admin to authenticated;
grant all on public.alamat, public.pesanan, public.admin to service_role;

-- MENAMBAH ADMIN: daftar dulu di situs, lalu jalankan baris ini dengan email kamu.
-- insert into public.admin select id from auth.users where email = 'emailkamu@gmail.com';
