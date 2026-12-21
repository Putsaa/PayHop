create extension if not exists "pgcrypto";

-- 1. Daftar Bank & E-Wallet
create table if not exists public.providers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('bank', 'digital_bank', 'ewallet', 'cash')),
  logo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Jalur & Tarif Transfer (Edge 1-Hop)
create table if not exists public.transfer_edges (
  id uuid primary key default gen_random_uuid(),
  from_provider_id uuid not null references public.providers(id) on delete cascade,
  to_provider_id uuid not null references public.providers(id) on delete cascade,
  method text not null,
  fee_amount integer not null check (fee_amount >= 0),
  min_amount integer not null default 0 check (min_amount >= 0),
  max_amount integer check (max_amount is null or max_amount >= min_amount),
  quota_note text,
  steps jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  last_verified_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 3. Vote Konfirmasi Komunitas ("Tarif masih sesuai")
create table if not exists public.route_votes (
  id uuid primary key default gen_random_uuid(),
  edge_id uuid not null references public.transfer_edges(id) on delete cascade,
  voter_hash text not null,
  vote_date date not null default current_date,
  created_at timestamptz not null default now(),
  unique (edge_id, voter_hash, vote_date)
);

-- 4. Laporan Perubahan Tarif ("Lapor perubahan")
create table if not exists public.fee_reports (
  id uuid primary key default gen_random_uuid(),
  edge_id uuid not null references public.transfer_edges(id) on delete cascade,
  suggested_fee integer not null check (suggested_fee >= 0),
  note text not null,
  reporter_hash text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- Index untuk performa query rute & limit harian
create index if not exists idx_edges_active_from_to
  on public.transfer_edges (from_provider_id, to_provider_id)
  where is_active = true;

create index if not exists idx_votes_edge_date
  on public.route_votes (edge_id, vote_date);

create index if not exists idx_reports_status_created
  on public.fee_reports (status, created_at desc);

create index if not exists idx_reports_hash_created
  on public.fee_reports (reporter_hash, created_at desc);

-- Aktifkan Row Level Security (RLS) di seluruh tabel
alter table public.providers enable row level security;
alter table public.transfer_edges enable row level security;
alter table public.route_votes enable row level security;
alter table public.fee_reports enable row level security;

-- Policy baca publik: hanya provider & edge aktif
drop policy if exists "Public read active providers" on public.providers;
create policy "Public read active providers"
  on public.providers for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Public read active transfer edges" on public.transfer_edges;
create policy "Public read active transfer edges"
  on public.transfer_edges for select
  to anon, authenticated
  using (is_active = true);

-- Catatan: route_votes & fee_reports sengaja tanpa policy anon.
-- Penulisan hanya lewat API Route server memakai SUPABASE_SERVICE_ROLE_KEY.