import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type {
  ProfessionalWithProfile,
  Specialty,
  JournalEntry,
  Conversation,
  Message,
  Appointment,
  Notification,
  MedicalRecord,
  Profile,
} from '@/lib/supabase';
import { useAuth } from '@/lib/auth';

export function useSpecialties() {
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('specialties')
      .select('*')
      .order('name')
      .then(({ data, error }) => {
        if (!error && data) setSpecialties(data as Specialty[]);
        setLoading(false);
      });
  }, []);

  return { specialties, loading };
}

export function useProfessionals(filters?: { search?: string; mode?: string }) {
  const [professionals, setProfessionals] = useState<ProfessionalWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('professionals')
      .select(`
        *,
        profile:profiles!profile_id(*)
      `)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (filters?.mode && filters.mode !== 'Todos') {
      query = query.contains('modalities', [filters.mode]);
    }

    const { data, error } = await query;
    if (error || !data) {
      setProfessionals([]);
      setLoading(false);
      return;
    }

    let results = data as ProfessionalWithProfile[];

    if (filters?.search) {
      const search = filters.search.toLowerCase();
      results = results.filter(
        (p) =>
          p.profile?.full_name?.toLowerCase().includes(search) ||
          p.city?.toLowerCase().includes(search) ||
          p.specialties?.some((s) => s.toLowerCase().includes(search)) ||
          p.approaches?.some((s) => s.toLowerCase().includes(search))
      );
    }

    setProfessionals(results);
    setLoading(false);
  }, [filters?.search, filters?.mode]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { professionals, loading, refetch: fetch };
}

export function useJournalEntries() {
  const { session } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!session?.user?.id) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('journal_entries')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false });
    if (!error && data) setEntries(data as JournalEntry[]);
    setLoading(false);
  }, [session?.user?.id]);

  useEffect(() => { fetch(); }, [fetch]);

  const addEntry = useCallback(async (content: string, title?: string, mood?: string) => {
    if (!session?.user?.id) return { error: 'Não autenticado' };
    const { data, error } = await supabase
      .from('journal_entries')
      .insert({ user_id: session.user.id, content, title, mood })
      .select('*')
      .maybeSingle();
    if (!error && data) {
      setEntries((prev) => [data as JournalEntry, ...prev]);
      return { error: null };
    }
    return { error: error?.message || 'Erro ao salvar' };
  }, [session?.user?.id]);

  const deleteEntry = useCallback(async (id: string) => {
    const { error } = await supabase.from('journal_entries').delete().eq('id', id);
    if (!error) setEntries((prev) => prev.filter((e) => e.id !== id));
    return { error: error?.message || null };
  }, []);

  return { entries, loading, addEntry, deleteEntry, refetch: fetch };
}

export function useConversations() {
  const { session, profile } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id || !profile) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const filter = profile.role === 'patient'
      ? supabase.from('conversations').select(`
          *,
          professional_profile:profiles!professional_id(*),
          patient_profile:profiles!patient_id(*)
        `).eq('patient_id', session.user.id)
      : supabase.from('conversations').select(`
          *,
          professional_profile:profiles!professional_id(*),
          patient_profile:profiles!patient_id(*)
        `).eq('professional_id', session.user.id);

    filter.order('last_message_at', { ascending: false, nullsFirst: false })
      .then(({ data, error }) => {
        if (!error && data) setConversations(data as Conversation[]);
        setLoading(false);
      });
  }, [session?.user?.id, profile]);

  return { conversations, loading };
}

export function useMessages(conversationId: string | null) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .then(({ data, error }) => {
        if (!error && data) setMessages(data as Message[]);
        setLoading(false);
      });
  }, [conversationId]);

  const sendMessage = useCallback(async (conversationId: string, senderId: string, content: string) => {
    const { data, error } = await supabase
      .from('messages')
      .insert({ conversation_id: conversationId, sender_id: senderId, content })
      .select('*')
      .maybeSingle();
    if (!error && data) {
      setMessages((prev) => [...prev, data as Message]);
      await supabase
        .from('conversations')
        .update({ last_message_at: new Date().toISOString() })
        .eq('id', conversationId);
    }
    return { error: error?.message || null };
  }, []);

  return { messages, loading, sendMessage };
}

export function useAppointments() {
  const { session, profile } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id || !profile) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const filterCol = profile.role === 'patient' ? 'patient_id' : 'professional_id';
    supabase
      .from('appointments')
      .select(`
        *,
        professional_profile:profiles!professional_id(*),
        patient_profile:profiles!patient_id(*)
      `)
      .eq(filterCol, session.user.id)
      .order('scheduled_at', { ascending: true })
      .then(({ data, error }) => {
        if (!error && data) setAppointments(data as Appointment[]);
        setLoading(false);
      });
  }, [session?.user?.id, profile]);

  const createAppointment = useCallback(async (
    patientId: string,
    professionalId: string,
    scheduledAt: string,
    modality: 'online' | 'presential'
  ) => {
    const { data, error } = await supabase
      .from('appointments')
      .insert({
        patient_id: patientId,
        professional_id: professionalId,
        scheduled_at: scheduledAt,
        modality,
        status: 'scheduled',
      })
      .select('*')
      .maybeSingle();
    if (!error && data) {
      setAppointments((prev) => [...prev, data as Appointment]);
    }
    return { error: error?.message || null };
  }, []);

  return { appointments, loading, createAppointment };
}

export function useNotifications() {
  const { session } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!session?.user?.id) return;
    supabase
      .from('notifications')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) {
          const notifs = data as Notification[];
          setNotifications(notifs);
          setUnreadCount(notifs.filter((n) => !n.read).length);
        }
      });
  }, [session?.user?.id]);

  const markAsRead = useCallback(async (id: string) => {
    await supabase.from('notifications').update({ read: true }).eq('id', id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    setUnreadCount((prev) => Math.max(0, prev - 1));
  }, []);

  return { notifications, unreadCount, markAsRead };
}

export function useAllProfessionalsAdmin() {
  const [professionals, setProfessionals] = useState<ProfessionalWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('professionals')
      .select(`
        *,
        profile:profiles!profile_id(*)
      `)
      .order('created_at', { ascending: false });
    if (!error && data) setProfessionals(data as ProfessionalWithProfile[]);
    setLoading(false);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const updateStatus = useCallback(async (id: string, status: string) => {
    const { error } = await supabase
      .from('professionals')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (!error) {
      setProfessionals((prev) => prev.map((p) => (p.id === id ? { ...p, status: status as ProfessionalWithProfile['status'] } : p)));
    }
    return { error: error?.message || null };
  }, []);

  return { professionals, loading, refetch: fetch, updateStatus };
}

export function useAllProfiles() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) setProfiles(data as Profile[]);
        setLoading(false);
      });
  }, []);

  return { profiles, loading };
}

export function useMedicalRecords(patientId: string | null) {
  const { session } = useAuth();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!patientId || !session?.user?.id) {
      setRecords([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase
      .from('medical_records')
      .select(`
        *,
        patient_profile:profiles!patient_id(*)
      `)
      .eq('patient_id', patientId)
      .eq('professional_id', session.user.id)
      .order('session_date', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) setRecords(data as MedicalRecord[]);
        setLoading(false);
      });
  }, [patientId, session?.user?.id]);

  const addRecord = useCallback(async (patientId: string, professionalId: string, evolution: string, sessionDate: string) => {
    const { data, error } = await supabase
      .from('medical_records')
      .insert({
        patient_id: patientId,
        professional_id: professionalId,
        evolution,
        session_date: sessionDate,
      })
      .select('*')
      .maybeSingle();
    if (!error && data) {
      setRecords((prev) => [data as MedicalRecord, ...prev]);
    }
    return { error: error?.message || null };
  }, []);

  return { records, loading, addRecord };
}
