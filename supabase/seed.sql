-- ==========================================
-- MATH GURU PK - INITIAL SEED DATA
-- Safe to run multiple times (idempotent)
-- ==========================================

insert into public.classes (name, slug, sort_order, is_published)
values
    ('Class 9', 'class-9', 1, true),
    ('Class 10', 'class-10', 2, true)
on conflict (slug) do nothing;
