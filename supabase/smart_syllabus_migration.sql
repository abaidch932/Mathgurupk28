-- ==========================================
-- MATH GURU PK - SMART SYLLABUS MIGRATION
-- Run this once in Supabase SQL Editor
-- Safe to run multiple times (idempotent)
-- ==========================================

-- 1. SMART SYLLABUS CUSTOM SECTIONS
-- (e.g. Smart Syllabus, Important Questions, Guess Papers, Pairing Scheme)
create table if not exists public.smart_sections (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    description text,
    class_label text not null default 'All'
        check (class_label in ('All', 'Class 9', 'Class 10')),
    sort_order integer not null default 0,
    is_published boolean not null default true,
    created_at timestamptz not null default now()
);

-- 2. SMART SYLLABUS ITEMS (PDFs & optional YouTube links inside custom sections)
create table if not exists public.smart_items (
    id uuid primary key default gen_random_uuid(),
    section_id uuid not null references public.smart_sections(id) on delete cascade,
    material_type text not null default 'pdf'
        check (material_type in ('pdf', 'youtube')),
    title text not null,
    url text not null
        check (url ~* '^https?://.+'),
    sort_order integer not null default 0,
    is_published boolean not null default true,
    created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_smart_sections_order
on public.smart_sections(sort_order, created_at);

create index if not exists idx_smart_items_section
on public.smart_items(section_id, sort_order);

-- Enable Row Level Security
alter table public.smart_sections enable row level security;
alter table public.smart_items enable row level security;

-- SMART SECTIONS POLICIES
drop policy if exists "Public read published smart sections"
on public.smart_sections;

create policy "Public read published smart sections"
on public.smart_sections
for select
to anon, authenticated
using (is_published = true);

drop policy if exists "Admin manage smart sections"
on public.smart_sections;

create policy "Admin manage smart sections"
on public.smart_sections
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- SMART ITEMS POLICIES
drop policy if exists "Public read published smart items"
on public.smart_items;

create policy "Public read published smart items"
on public.smart_items
for select
to anon, authenticated
using (
    is_published = true
    and exists (
        select 1
        from public.smart_sections s
        where s.id = smart_items.section_id
        and s.is_published = true
    )
);

drop policy if exists "Admin manage smart items"
on public.smart_items;

create policy "Admin manage smart items"
on public.smart_items
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Table Permissions
grant select on public.smart_sections, public.smart_items to anon, authenticated;
grant insert, update, delete on public.smart_sections, public.smart_items to authenticated;

-- ==========================================
-- END OF SMART SYLLABUS MIGRATION
-- ==========================================
