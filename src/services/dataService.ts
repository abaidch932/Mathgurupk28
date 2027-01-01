import { requireSupabase } from '../lib/supabase';
import {
  Chapter,
  CommentStatus,
  Exercise,
  isSafeExternalUrl,
  LIMITS,
  MathClass,
  SLUG_REGEX,
  slugify,
  SmartClassLabel,
  SmartItem,
  SmartSection,
  StudentComment,
  StudyMaterial,
  StudyMaterialType,
} from '../types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

function formatDbError(error: { code?: string; message?: string }, duplicateHint?: string): Error {
  const code = error.code || '';
  if (code === '23505') {
    return new Error(duplicateHint || 'A record with that identifier or number already exists.');
  }
  if (code === '42P01' || (error.message && error.message.includes('schema cache'))) {
    if (error.message && /smart_(sections|items)/i.test(error.message)) {
      return new Error(
        'Smart Syllabus tables are missing. Please run supabase/smart_syllabus_migration.sql in Supabase SQL Editor.'
      );
    }
    return new Error('Database tables are missing. Please run supabase/schema.sql in Supabase SQL Editor.');
  }
  if (code === '42501') {
    return new Error('Permission denied by database security rules (RLS). Verify your admin user is in public.admin_users.');
  }
  if (code === '23514') {
    return new Error('One of the fields failed validation (check URL format and text length).');
  }
  return new Error(error.message || 'Database request failed. Please try again.');
}

function clampText(value: string, max: number): string {
  return value.trim().slice(0, max);
}

function toSortOrder(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(100000, Math.round(value))) : 0;
}

// ---------- CLASSES ----------
export async function listClasses(options?: { includeUnpublished?: boolean }): Promise<MathClass[]> {
  const supabase = requireSupabase();
  let q = supabase.from('classes').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw formatDbError(error);
  return (data || []) as MathClass[];
}

export async function getClassBySlug(slug: string): Promise<MathClass | null> {
  const supabase = requireSupabase();
  const clean = slugify(slug);
  const { data, error } = await supabase
    .from('classes')
    .select('*')
    .eq('slug', clean)
    .eq('is_published', true)
    .maybeSingle();
  if (error) throw formatDbError(error);
  return (data as MathClass | null) || null;
}

export async function createClass(input: {
  name: string;
  slug?: string;
  sort_order: number;
  is_published: boolean;
}): Promise<MathClass> {
  const name = clampText(input.name, LIMITS.CLASS_NAME_MAX);
  const slug = slugify(input.slug || input.name);
  if (!name || !SLUG_REGEX.test(slug)) {
    throw new Error('Please provide a valid class name and URL slug.');
  }
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('classes')
    .insert({
      name,
      slug,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .select('*')
    .single();
  if (error) throw formatDbError(error, 'A class with that URL slug already exists.');
  return data as MathClass;
}

export async function updateClass(
  id: string,
  input: { name: string; slug: string; sort_order: number; is_published: boolean }
): Promise<void> {
  const name = clampText(input.name, LIMITS.CLASS_NAME_MAX);
  const slug = slugify(input.slug || input.name);
  if (!name || !SLUG_REGEX.test(slug)) {
    throw new Error('Please provide a valid class name and URL slug.');
  }
  const supabase = requireSupabase();
  const { error } = await supabase
    .from('classes')
    .update({
      name,
      slug,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .eq('id', id);
  if (error) throw formatDbError(error, 'Another class already uses that URL slug.');
}

export async function deleteClass(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('classes').delete().eq('id', id);
  if (error) throw formatDbError(error);
}

// ---------- CHAPTERS ----------
export async function listChaptersByClass(
  classId: string,
  options?: { includeUnpublished?: boolean }
): Promise<Chapter[]> {
  if (!isUuid(classId)) return [];
  const supabase = requireSupabase();
  let q = supabase
    .from('chapters')
    .select('*')
    .eq('class_id', classId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw formatDbError(error);
  return (data || []) as Chapter[];
}

export async function listAllChapters(options?: { includeUnpublished?: boolean }): Promise<Chapter[]> {
  const supabase = requireSupabase();
  let q = supabase
    .from('chapters')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw formatDbError(error);
  return (data || []) as Chapter[];
}

export async function getChapterById(chapterId: string): Promise<Chapter | null> {
  if (!isUuid(chapterId)) return null;
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('chapters')
    .select('*')
    .eq('id', chapterId)
    .eq('is_published', true)
    .maybeSingle();
  if (error) throw formatDbError(error);
  return (data as Chapter | null) || null;
}

export async function createChapter(input: {
  class_id: string;
  chapter_number: string;
  chapter_name: string;
  sort_order: number;
  is_published: boolean;
}): Promise<Chapter> {
  const chapter_number = clampText(input.chapter_number, LIMITS.CHAPTER_NUMBER_MAX);
  const chapter_name = clampText(input.chapter_name, LIMITS.CHAPTER_NAME_MAX);
  if (!input.class_id || !chapter_number || !chapter_name) {
    throw new Error('Class, chapter number, and chapter name are required.');
  }
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('chapters')
    .insert({
      class_id: input.class_id,
      chapter_number,
      chapter_name,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .select('*')
    .single();
  if (error) throw formatDbError(error, 'This chapter number already exists in the selected class.');
  return data as Chapter;
}

export async function updateChapter(
  id: string,
  input: { chapter_number: string; chapter_name: string; sort_order: number; is_published: boolean }
): Promise<void> {
  const chapter_number = clampText(input.chapter_number, LIMITS.CHAPTER_NUMBER_MAX);
  const chapter_name = clampText(input.chapter_name, LIMITS.CHAPTER_NAME_MAX);
  if (!chapter_number || !chapter_name) {
    throw new Error('Chapter number and chapter name are required.');
  }
  const supabase = requireSupabase();
  const { error } = await supabase
    .from('chapters')
    .update({
      chapter_number,
      chapter_name,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .eq('id', id);
  if (error) throw formatDbError(error, 'Another chapter in this class already uses that number.');
}

export async function deleteChapter(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('chapters').delete().eq('id', id);
  if (error) throw formatDbError(error);
}

// ---------- EXERCISES ----------
export async function listExercisesByChapter(
  chapterId: string,
  options?: { includeUnpublished?: boolean }
): Promise<Exercise[]> {
  if (!isUuid(chapterId)) return [];
  const supabase = requireSupabase();
  let q = supabase
    .from('exercises')
    .select('*')
    .eq('chapter_id', chapterId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw formatDbError(error);
  return (data || []) as Exercise[];
}

export async function listExercisesByChapterIds(
  chapterIds: string[],
  options?: { includeUnpublished?: boolean }
): Promise<Exercise[]> {
  const validIds = chapterIds.filter(isUuid);
  if (validIds.length === 0) return [];
  const supabase = requireSupabase();
  let q = supabase
    .from('exercises')
    .select('*')
    .in('chapter_id', validIds)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw formatDbError(error);
  return (data || []) as Exercise[];
}

export async function listAllExercises(options?: { includeUnpublished?: boolean }): Promise<Exercise[]> {
  const supabase = requireSupabase();
  let q = supabase
    .from('exercises')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw formatDbError(error);
  return (data || []) as Exercise[];
}

export async function getExerciseById(exerciseId: string): Promise<Exercise | null> {
  if (!isUuid(exerciseId)) return null;
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('exercises')
    .select('*')
    .eq('id', exerciseId)
    .eq('is_published', true)
    .maybeSingle();
  if (error) throw formatDbError(error);
  return (data as Exercise | null) || null;
}

export async function createExercise(input: {
  chapter_id: string;
  exercise_number: string;
  exercise_name?: string | null;
  sort_order: number;
  is_published: boolean;
}): Promise<Exercise> {
  const exercise_number = clampText(input.exercise_number, LIMITS.EXERCISE_NUMBER_MAX);
  const exercise_name = input.exercise_name ? clampText(input.exercise_name, LIMITS.EXERCISE_NAME_MAX) : null;
  if (!input.chapter_id || !exercise_number) {
    throw new Error('Chapter and exercise number are required.');
  }
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('exercises')
    .insert({
      chapter_id: input.chapter_id,
      exercise_number,
      exercise_name: exercise_name || null,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .select('*')
    .single();
  if (error) throw formatDbError(error, 'This exercise number already exists in the selected chapter.');
  return data as Exercise;
}

export async function updateExercise(
  id: string,
  input: {
    exercise_number: string;
    exercise_name?: string | null;
    sort_order: number;
    is_published: boolean;
  }
): Promise<void> {
  const exercise_number = clampText(input.exercise_number, LIMITS.EXERCISE_NUMBER_MAX);
  const exercise_name = input.exercise_name ? clampText(input.exercise_name, LIMITS.EXERCISE_NAME_MAX) : null;
  if (!exercise_number) {
    throw new Error('Exercise number is required.');
  }
  const supabase = requireSupabase();
  const { error } = await supabase
    .from('exercises')
    .update({
      exercise_number,
      exercise_name: exercise_name || null,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .eq('id', id);
  if (error) throw formatDbError(error, 'Another exercise in this chapter already uses that number.');
}

export async function deleteExercise(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('exercises').delete().eq('id', id);
  if (error) throw formatDbError(error);
}

// ---------- STUDY MATERIALS (PDF & YOUTUBE) ----------
function normalizeMaterial(row: StudyMaterial): StudyMaterial {
  const rawType = String(row.material_type || '').trim().toLowerCase();
  const normalizedType: StudyMaterialType = rawType === 'youtube' ? 'youtube' : 'pdf';
  return {
    ...row,
    material_type: normalizedType,
    title: typeof row.title === 'string' ? row.title.trim() : '',
    url: typeof row.url === 'string' ? row.url.trim() : '',
  };
}

export async function listAllStudyMaterials(options?: {
  includeUnpublished?: boolean;
}): Promise<StudyMaterial[]> {
  const supabase = requireSupabase();
  let q = supabase
    .from('study_materials')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw formatDbError(error);
  return ((data || []) as StudyMaterial[]).map(normalizeMaterial);
}

export async function listMaterialsByExercise(
  exerciseId: string,
  options?: { includeUnpublished?: boolean }
): Promise<StudyMaterial[]> {
  if (!isUuid(exerciseId)) return [];
  const supabase = requireSupabase();
  let q = supabase
    .from('study_materials')
    .select('*')
    .eq('exercise_id', exerciseId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw formatDbError(error);
  return ((data || []) as StudyMaterial[]).map(normalizeMaterial);
}

export async function listMaterialsByExerciseIds(
  exerciseIds: string[],
  options?: { includeUnpublished?: boolean }
): Promise<StudyMaterial[]> {
  const validIds = exerciseIds.filter(isUuid);
  if (validIds.length === 0) return [];
  const supabase = requireSupabase();
  let q = supabase
    .from('study_materials')
    .select('*')
    .in('exercise_id', validIds)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw formatDbError(error);
  return ((data || []) as StudyMaterial[]).map(normalizeMaterial);
}

export async function createStudyMaterial(input: {
  exercise_id: string;
  material_type: StudyMaterialType;
  title: string;
  url: string;
  sort_order: number;
  is_published: boolean;
}): Promise<StudyMaterial> {
  const exerciseId = (input.exercise_id || '').trim();
  const title = clampText(input.title, LIMITS.MATERIAL_TITLE_MAX);
  const url = clampText(input.url, LIMITS.MATERIAL_URL_MAX);
  if (!isUuid(exerciseId) || !title) {
    throw new Error('Please select a valid exercise and enter a material title.');
  }
  if (!isSafeExternalUrl(url)) {
    throw new Error('Please enter a valid http:// or https:// URL.');
  }
  const materialType: StudyMaterialType =
    String(input.material_type).trim().toLowerCase() === 'youtube' ? 'youtube' : 'pdf';
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('study_materials')
    .insert({
      exercise_id: exerciseId,
      material_type: materialType,
      title,
      url,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .select('*')
    .single();
  if (error) {
    throw formatDbError(
      error,
      'A unique constraint in Supabase blocked saving this material. Please check that study_materials does not have a UNIQUE constraint on exercise_id.'
    );
  }
  return normalizeMaterial(data as StudyMaterial);
}

export async function updateStudyMaterial(
  id: string,
  input: {
    exercise_id?: string;
    material_type: StudyMaterialType;
    title: string;
    url: string;
    sort_order: number;
    is_published: boolean;
  }
): Promise<void> {
  const title = clampText(input.title, LIMITS.MATERIAL_TITLE_MAX);
  const url = clampText(input.url, LIMITS.MATERIAL_URL_MAX);
  if (!title) {
    throw new Error('Material title is required.');
  }
  if (!isSafeExternalUrl(url)) {
    throw new Error('Please enter a valid http:// or https:// URL.');
  }
  const materialType: StudyMaterialType =
    String(input.material_type).trim().toLowerCase() === 'youtube' ? 'youtube' : 'pdf';
  const payload: {
    exercise_id?: string;
    material_type: StudyMaterialType;
    title: string;
    url: string;
    sort_order: number;
    is_published: boolean;
  } = {
    material_type: materialType,
    title,
    url,
    sort_order: toSortOrder(input.sort_order),
    is_published: Boolean(input.is_published),
  };
  if (input.exercise_id !== undefined) {
    const nextExerciseId = input.exercise_id.trim();
    if (!isUuid(nextExerciseId)) {
      throw new Error('Please select a valid target exercise.');
    }
    payload.exercise_id = nextExerciseId;
  }
  const supabase = requireSupabase();
  const { error } = await supabase
    .from('study_materials')
    .update(payload)
    .eq('id', id);
  if (error) {
    throw formatDbError(
      error,
      'A unique constraint in Supabase blocked moving this material. Please check that study_materials does not have a UNIQUE constraint on exercise_id.'
    );
  }
}

export async function deleteStudyMaterial(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('study_materials').delete().eq('id', id);
  if (error) throw formatDbError(error);
}

// ---------- COMMENTS ----------
export async function listApprovedComments(): Promise<StudentComment[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw formatDbError(error);
  return (data || []) as StudentComment[];
}

export async function submitStudentComment(input: {
  student_name: string;
  comment: string;
}): Promise<void> {
  const student_name = clampText(input.student_name, LIMITS.COMMENT_NAME_MAX);
  const comment = clampText(input.comment, LIMITS.COMMENT_BODY_MAX);

  if (student_name.length < LIMITS.COMMENT_NAME_MIN) {
    throw new Error('Please enter your name (at least 2 characters).');
  }
  if (comment.length < LIMITS.COMMENT_BODY_MIN) {
    throw new Error('Please write a comment (at least 2 characters).');
  }
  const supabase = requireSupabase();
  const { error } = await supabase.from('comments').insert({
    student_name,
    comment,
    status: 'pending',
  });
  if (error) throw formatDbError(error);
}

export async function listAllComments(): Promise<StudentComment[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw formatDbError(error);
  return (data || []) as StudentComment[];
}

export async function updateCommentStatus(id: string, status: CommentStatus): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('comments').update({ status }).eq('id', id);
  if (error) throw formatDbError(error);
}

export async function deleteComment(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('comments').delete().eq('id', id);
  if (error) throw formatDbError(error);
}

// ---------- SMART SYLLABUS (SEPARATE CUSTOM SECTIONS) ----------
export async function listSmartSections(options?: {
  includeUnpublished?: boolean;
}): Promise<SmartSection[]> {
  const supabase = requireSupabase();
  let q = supabase
    .from('smart_sections')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw formatDbError(error);
  return (data || []) as SmartSection[];
}

export async function createSmartSection(input: {
  title: string;
  description?: string | null;
  class_label: SmartClassLabel;
  sort_order: number;
  is_published: boolean;
}): Promise<SmartSection> {
  const title = clampText(input.title, LIMITS.SMART_SECTION_TITLE_MAX);
  const description = input.description
    ? clampText(input.description, LIMITS.SMART_SECTION_DESC_MAX)
    : null;
  if (!title) {
    throw new Error('Section title is required.');
  }
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('smart_sections')
    .insert({
      title,
      description: description || null,
      class_label: input.class_label,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .select('*')
    .single();
  if (error) throw formatDbError(error);
  return data as SmartSection;
}

export async function updateSmartSection(
  id: string,
  input: {
    title: string;
    description?: string | null;
    class_label: SmartClassLabel;
    sort_order: number;
    is_published: boolean;
  }
): Promise<void> {
  const title = clampText(input.title, LIMITS.SMART_SECTION_TITLE_MAX);
  const description = input.description
    ? clampText(input.description, LIMITS.SMART_SECTION_DESC_MAX)
    : null;
  if (!title) {
    throw new Error('Section title is required.');
  }
  const supabase = requireSupabase();
  const { error } = await supabase
    .from('smart_sections')
    .update({
      title,
      description: description || null,
      class_label: input.class_label,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .eq('id', id);
  if (error) throw formatDbError(error);
}

export async function deleteSmartSection(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('smart_sections').delete().eq('id', id);
  if (error) throw formatDbError(error);
}

export async function listSmartItemsBySection(
  sectionId: string,
  options?: { includeUnpublished?: boolean }
): Promise<SmartItem[]> {
  if (!isUuid(sectionId)) return [];
  const supabase = requireSupabase();
  let q = supabase
    .from('smart_items')
    .select('*')
    .eq('section_id', sectionId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw formatDbError(error);
  return (data || []) as SmartItem[];
}

export async function listAllSmartItems(options?: {
  includeUnpublished?: boolean;
}): Promise<SmartItem[]> {
  const supabase = requireSupabase();
  let q = supabase
    .from('smart_items')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw formatDbError(error);
  return (data || []) as SmartItem[];
}

export async function createSmartItem(input: {
  section_id: string;
  material_type: StudyMaterialType;
  title: string;
  url: string;
  sort_order: number;
  is_published: boolean;
}): Promise<SmartItem> {
  const title = clampText(input.title, LIMITS.MATERIAL_TITLE_MAX);
  const url = clampText(input.url, LIMITS.MATERIAL_URL_MAX);
  if (!input.section_id || !title) {
    throw new Error('Section and item title are required.');
  }
  if (!isSafeExternalUrl(url)) {
    throw new Error('Please enter a valid http:// or https:// URL.');
  }
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('smart_items')
    .insert({
      section_id: input.section_id,
      material_type: input.material_type,
      title,
      url,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .select('*')
    .single();
  if (error) throw formatDbError(error);
  return data as SmartItem;
}

export async function updateSmartItem(
  id: string,
  input: {
    material_type: StudyMaterialType;
    title: string;
    url: string;
    sort_order: number;
    is_published: boolean;
  }
): Promise<void> {
  const title = clampText(input.title, LIMITS.MATERIAL_TITLE_MAX);
  const url = clampText(input.url, LIMITS.MATERIAL_URL_MAX);
  if (!title) {
    throw new Error('Item title is required.');
  }
  if (!isSafeExternalUrl(url)) {
    throw new Error('Please enter a valid http:// or https:// URL.');
  }
  const supabase = requireSupabase();
  const { error } = await supabase
    .from('smart_items')
    .update({
      material_type: input.material_type,
      title,
      url,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .eq('id', id);
  if (error) throw formatDbError(error);
}

export async function deleteSmartItem(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('smart_items').delete().eq('id', id);
  if (error) throw formatDbError(error);
}

// ---------- ADMIN AUTHORIZATION CHECK ----------
export async function checkIsAuthorizedAdmin(userId: string): Promise<boolean> {
  if (!isUuid(userId)) return false;
  try {
    const supabase = requireSupabase();
    const { data, error } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) return false;
    return Boolean(data?.user_id);
  } catch {
    return false;
  }
}
