export const LIMITS = {
  CLASS_NAME_MAX: 100,
  SLUG_MAX: 60,
  CHAPTER_NUMBER_MAX: 20,
  CHAPTER_NAME_MAX: 160,
  EXERCISE_NUMBER_MAX: 30,
  EXERCISE_NAME_MAX: 160,
  MATERIAL_TITLE_MAX: 200,
  MATERIAL_URL_MAX: 1000,
  COMMENT_NAME_MIN: 2,
  COMMENT_NAME_MAX: 80,
  COMMENT_BODY_MIN: 2,
  COMMENT_BODY_MAX: 2000,
  CONTACT_NAME_MIN: 2,
  CONTACT_NAME_MAX: 100,
  CONTACT_EMAIL_MAX: 160,
  CONTACT_SUBJECT_MAX: 160,
  CONTACT_MESSAGE_MIN: 10,
  CONTACT_MESSAGE_MAX: 2000,
  SMART_SECTION_TITLE_MAX: 120,
  SMART_SECTION_DESC_MAX: 300,
} as const;

export const SLUG_REGEX = /^[a-z0-9-]+$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isSafeExternalUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length < 8 || trimmed.length > LIMITS.MATERIAL_URL_MAX) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, LIMITS.SLUG_MAX);
}

// --- Supabase PostgreSQL Table Types ---
export interface MathClass {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

export interface Chapter {
  id: string;
  class_id: string;
  chapter_number: string;
  chapter_name: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

export interface Exercise {
  id: string;
  chapter_id: string;
  exercise_number: string;
  exercise_name: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

export type StudyMaterialType = 'pdf' | 'youtube';

export interface StudyMaterial {
  id: string;
  exercise_id: string;
  material_type: StudyMaterialType;
  title: string;
  url: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

export type CommentStatus = 'pending' | 'approved' | 'rejected';

export interface StudentComment {
  id: string;
  student_name: string;
  comment: string;
  status: CommentStatus;
  created_at: string;
}

export type SmartClassLabel = 'All' | 'Class 9' | 'Class 10';

export interface SmartSection {
  id: string;
  title: string;
  description: string | null;
  class_label: SmartClassLabel;
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

export interface SmartItem {
  id: string;
  section_id: string;
  material_type: StudyMaterialType;
  title: string;
  url: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

export const SITE_ASSETS = {
  heroStudent: '/src/assets/images/hero_math_student_1798270611420.jpg',
  class9Card: '/src/assets/images/class9_math_card_1798270612549.jpg',
  class10Card: '/src/assets/images/class10_math_card_1798270614116.jpg',
} as const;
