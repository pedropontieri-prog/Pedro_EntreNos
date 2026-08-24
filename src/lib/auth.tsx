import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { supabase } from './supabase';
import type { Profile, UserRole } from './supabase';
import { randomAvatarColor } from './supabase';

type AuthContextType = {
  session: import('@supabase/supabase-js').Session | null;
  profile: Profile | null;
  loading: boolean;
  signUpPatient: (fullName: string, email: string, password: string) => Promise<{ error: string | null }>;
  signUpProfessional: (data: ProfessionalSignUpData) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

type ProfessionalSignUpData = {
  fullName: string;
  email: string;
  password: string;
  crp: string;
  crpRegion: string;
  specialties: string[];
  approaches: string[];
  modalities: string[];
  city: string;
  bio: string;
  education: string;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthContextType['session']>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error loading profile:', error);
      return;
    }

    setProfile(data as Profile | null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (session?.user?.id) {
      await loadProfile(session.user.id);
    }
  }, [session, loadProfile]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);

      if (data.session?.user?.id) {
        loadProfile(data.session.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        setSession(newSession);

        if (event === 'SIGNED_OUT') {
          setProfile(null);
          setLoading(false);
          return;
        }

        if (newSession?.user?.id) {
          (async () => {
            await loadProfile(newSession.user.id);
            setLoading(false);
          })();
        } else {
          setLoading(false);
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signUpPatient = useCallback(
    async (fullName: string, email: string, password: string) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: 'patient' as UserRole,
          },
        },
      });

      if (error) return { error: error.message };

      if (data.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({
            full_name: fullName,
            display_name: fullName.split(' ')[0],
            email,
            role: 'patient',
            avatar_color: randomAvatarColor(),
          })
          .eq('id', data.user.id);

        if (profileError) {
          return { error: profileError.message };
        }
      }

      return { error: null };
    },
    []
  );

  const signUpProfessional = useCallback(
    async (profData: ProfessionalSignUpData) => {
      const { data, error } = await supabase.auth.signUp({
        email: profData.email,
        password: profData.password,
        options: {
          data: {
            full_name: profData.fullName,
            role: 'professional' as UserRole,
          },
        },
      });

      if (error) return { error: error.message };

      if (data.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({
            full_name: profData.fullName,
            display_name: profData.fullName,
            email: profData.email,
            role: 'professional',
            avatar_color: randomAvatarColor(),
          })
          .eq('id', data.user.id);

        if (profileError) {
          return { error: profileError.message };
        }

        const { error: profError } = await supabase
          .from('professionals')
          .insert({
            profile_id: data.user.id,
            crp: profData.crp,
            crp_region: profData.crpRegion,
            specialties: profData.specialties,
            approaches: profData.approaches,
            modalities: profData.modalities,
            city: profData.city,
            bio: profData.bio,
            education: profData.education,
            presentation: profData.bio,
            status: 'pending',
          });

        if (profError) {
          return { error: profError.message };
        }
      }

      return { error: null };
    },
    []
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) return { error: error.message };

      return { error: null };
    },
    []
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        profile,
        loading,
        signUpPatient,
        signUpProfessional,
        signIn,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return ctx;
}
