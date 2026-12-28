-- ==========================================
-- MATH GURU PK - SUPABASE DATABASE SCHEMA
-- Run this script in Supabase SQL Editor
-- ==========================================

create extension if not exists pgcrypto;

-- 1. ADMIN USERS
create table if not exists public.admin_users (
    user_id uuid primary key references auth.users(id) on delete cascade,
    created_at timestamptz not null default now()
);

-- 2. CLASSES
create table if not exists public.classes (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    slug text unique not null,
    sort_order integer not null default 0,
    is_published boolean not null default true,
    created_at timestamptz not null default now()
);

-- 3. CHAPTERS
create table if not exists public.chapters (
    id uuid primary key default gen_random_uuid(),
    class_id uuid not null references public.classes(id) on delete cascade,
    chapter_number text not null,
    chapter_name text not null,
    sort_order integer not null default 0,
    is_published boolean not null default true,
    created_at timestamptz not null default now(),
    unique(class_id, chapter_number)
);

-- 4. EXERCISES
create table if not exists public.exercises (
    id uuid primary key default gen_random_uuid(),
    chapter_id uuid not null references public.chapters(id) on delete cascade,
    exercise_number text not null,
    exercise_name text,
    sort_order integer not null default 0,
    is_published boolean not null default true,
    created_at timestamptz not null default now(),
    unique(chapter_id, exercise_number)
);

-- 5. STUDY MATERIALS
create table if not exists public.study_materials (
    id uuid primary key default gen_random_uuid(),
    exercise_id uuid not null references public.exercises(id) on delete cascade,
    material_type text not null
        check (material_type in ('pdf', 'youtube')),
    title text not null,
    url text not null
        check (url ~* '^https?://.+'),
    sort_order integer not null default 0,
    is_published boolean not null default true,
    created_at timestamptz not null default now()
);

-- 6. COMMENTS
create table if not exists public.comments (
    id uuid primary key default gen_random_uuid(),
    student_name text not null
        check (char_length(trim(student_name)) between 2 and 80),
    comment text not null
        check (char_length(trim(comment)) between 2 and 2000),
    status text not null default 'pending'
        check (status in ('pending', 'approved', 'rejected')),
    created_at timestamptz not null default now()
);

-- ==========================================
-- INDEXES
-- ==========================================

create index if not exists idx_chapters_class
on public.chapters(class_id, sort_order);

create index if not exists idx_exercises_chapter
on public.exercises(chapter_id, sort_order);

create index if not exists idx_materials_exercise
on public.study_materials(exercise_id, sort_order);

create index if not exists idx_comments_status
on public.comments(status, created_at desc);

-- ==========================================
-- ADMIN AUTHORIZATION FUNCTION
-- ==========================================

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
    select exists (
        select 1
        from public.admin_users
        where user_id = (select auth.uid())
    );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ==========================================
-- ENABLE ROW LEVEL SECURITY
-- ==========================================

alter table public.admin_users enable row level security;
alter table public.classes enable row level security;
alter table public.chapters enable row level security;
alter table public.exercises enable row level security;
alter table public.study_materials enable row level security;
alter table public.comments enable row level security;

-- ==========================================
-- ADMIN USERS POLICIES
-- (No public access, no client-side insert/update/delete)
-- ==========================================

drop policy if exists "Admin can view own authorization"
on public.admin_users;

create policy "Admin can view own authorization"
on public.admin_users
for select
to authenticated
using (user_id = (select auth.uid()));

-- ==========================================
-- CLASSES POLICIES
-- ==========================================

drop policy if exists "Public read published classes"
on public.classes;

create policy "Public read published classes"
on public.classes
for select
to anon, authenticated
using (is_published = true);

drop policy if exists "Admin manage classes"
on public.classes;

create policy "Admin manage classes"
on public.classes
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ==========================================
-- CHAPTERS POLICIES
-- ==========================================

drop policy if exists "Public read published chapters"
on public.chapters;

create policy "Public read published chapters"
on public.chapters
for select
to anon, authenticated
using (
    is_published = true
    and exists (
        select 1
        from public.classes c
        where c.id = chapters.class_id
        and c.is_published = true
    )
);

drop policy if exists "Admin manage chapters"
on public.chapters;

create policy "Admin manage chapters"
on public.chapters
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ==========================================
-- EXERCISES POLICIES
-- ==========================================

drop policy if exists "Public read published exercises"
on public.exercises;

create policy "Public read published exercises"
on public.exercises
for select
to anon, authenticated
using (
    is_published = true
    and exists (
        select 1
        from public.chapters ch
        join public.classes c on c.id = ch.class_id
        where ch.id = exercises.chapter_id
        and ch.is_published = true
        and c.is_published = true
    )
);

drop policy if exists "Admin manage exercises"
on public.exercises;

create policy "Admin manage exercises"
on public.exercises
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ==========================================
-- STUDY MATERIALS POLICIES
-- ==========================================

drop policy if exists "Public read published materials"
on public.study_materials;

create policy "Public read published materials"
on public.study_materials
for select
to anon, authenticated
using (
    is_published = true
    and exists (
        select 1
        from public.exercises e
        join public.chapters ch on ch.id = e.chapter_id
        join public.classes c on c.id = ch.class_id
        where e.id = study_materials.exercise_id
        and e.is_published = true
        and ch.is_published = true
        and c.is_published = true
    )
);

drop policy if exists "Admin manage materials"
on public.study_materials;

create policy "Admin manage materials"
on public.study_materials
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ==========================================
-- COMMENTS POLICIES
-- ==========================================

drop policy if exists "Public read approved comments"
on public.comments;

create policy "Public read approved comments"
on public.comments
for select
to anon, authenticated
using (status = 'approved');

drop policy if exists "Public submit pending comments"
on public.comments;

create policy "Public submit pending comments"
on public.comments
for insert
to anon, authenticated
with check (status = 'pending');

drop policy if exists "Admin manage comments"
on public.comments;

create policy "Admin manage comments"
on public.comments
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ==========================================
-- TABLE PERMISSIONS
-- ==========================================

grant usage on schema public to anon, authenticated;

revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;

grant select on public.classes,
public.chapters,
public.exercises,
public.study_materials
to anon, authenticated;

grant select, insert on public.comments
to anon, authenticated;

grant select, insert, update, delete
on public.classes,
public.chapters,
public.exercises,
public.study_materials,
public.comments
to authenticated;

-- ==========================================
-- SMART SYLLABUS (SEPARATE CUSTOM SECTIONS)
-- ==========================================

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

create index if not exists idx_smart_sections_order
on public.smart_sections(sort_order, created_at);

create index if not exists idx_smart_items_section
on public.smart_items(section_id, sort_order);

alter table public.smart_sections enable row level security;
alter table public.smart_items enable row level security;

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

grant select on public.smart_sections, public.smart_items to anon, authenticated;
grant insert, update, delete on public.smart_sections, public.smart_items to authenticated;

-- ==========================================
-- END OF DATABASE SETUP
-- ==========================================
