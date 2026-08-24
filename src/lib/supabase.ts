import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type UserRole = 'patient' | 'professional' | 'admin';

export type Profile = {
  id: string;
  full_name: string;
  display_name: string | null;
  email: string;
  role: UserRole;
  avatar_color: string;
  avatar_url: string | null;
  email_verified_at: string | null;
  created_at: string;
};

export type Professional = {
  id: string;
  profile_id: string;
  crp: string;
  crp_region: string;
  specialties: string[];
  approaches: string[];
  modalities: string[];
  city: string;
  bio: string | null;
  education: string | null;
  presentation: string | null;
  status: 'pending' | 'under_review' | 'verified' | 'active' | 'rejected';
  photo_url: string | null;
  created_at: string;
  updated_at: string;
  profile?: Profile;
};

export type ProfessionalWithProfile = Professional & { profile: Profile };

export type Appointment = {
  id: string;
  patient_id: string;
  professional_id: string;
  scheduled_at: string;
  duration_minutes: number;
  modality: 'online' | 'presential';
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
  notes_patient: string | null;
  created_at: string;
  professional_profile?: Profile;
  patient_profile?: Profile;
};

export type Conversation = {
  id: string;
  patient_id: string;
  professional_id: string;
  created_at: string;
  last_message_at: string | null;
  professional_profile?: Profile;
  patient_profile?: Profile;
  last_message?: string;
};

export type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  read_at: string | null;
  created_at: string;
};

export type JournalEntry = {
  id: string;
  user_id: string;
  title: string | null;
  content: string;
  mood: string | null;
  created_at: string;
  updated_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string | null;
  read: boolean;
  link: string | null;
  created_at: string;
};

export type Specialty = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

export type Article = {
  id: string;
  title: string;
  category: string;
  content: string;
  author: string | null;
  published_at: string | null;
  created_at: string;
};

export type MedicalRecord = {
  id: string;
  professional_id: string;
  patient_id: string;
  evolution: string;
  session_date: string;
  created_at: string;
  updated_at: string;
  patient_profile?: Profile;
};

const AVATAR_COLORS = ['sage', 'blue', 'sand', 'lavender', 'coral'];

export function randomAvatarColor(): string {
  return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
