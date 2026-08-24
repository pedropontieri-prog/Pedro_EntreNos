/*
# EntreNós — Plataforma de Psicologia: esquema inicial

1. Visão geral
- Cria a estrutura completa de dados para a plataforma EntreNós.
- Suporta pacientes, profissionais (Pendente → Em análise → Verificado → Ativo),
  consultas, conversas/mensagens, diário pessoal, prontuários, notificações e administração.
- Atende à LGPD: minimização de dados, separação entre Diário Pessoal e Prontuário,
  controle de acesso por vínculo autorizado.

2. Novas tabelas
- `profiles` — perfil público de qualquer usuário, vinculado a auth.users.
- `professionals` — dados profissionais complementares (CRP, especialidades, status).
- `appointments` — consultas agendadas entre paciente e profissional.
- `conversations` — conversas privadas 1:1.
- `messages` — mensagens de uma conversa.
- `journal_entries` — Diário Pessoal do paciente (privado).
- `medical_records` — prontuário profissional (acesso restrito ao profissional).
- `notifications` — notificações in-app.
- `specialties` — catálogo de especialidades.
- `articles` — artigos educativos.

3. Segurança (RLS)
- Perfis: usuário lê/edita o próprio; profissionais ativos são públicos.
- Profissionais: leitura pública apenas de status = 'active'; profissional edita o próprio; admin gerencia.
- Consultas: paciente e profissional envolvidos leem/escrevem.
- Conversas/mensagens: somente participantes.
- Diário: somente o dono (privado, NÃO compartilhado).
- Prontuário: somente o profissional vinculado.
- Notificações: dono lê/marca.
- Especialidades/artigos: leitura pública, escrita admin.

4. Observações
- user_id em journal_entries e notifications tem DEFAULT auth.uid().
- Políticas separadas por verbo, sem FOR ALL.
- Função is_admin() verifica role no perfil.
- Ordem: tabelas criadas primeiro, depois políticas que referenciam outras tabelas.
*/

-- ===== PROFILES (tabela) =====
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  display_name text,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'patient' CHECK (role IN ('patient','professional','admin')),
  avatar_color text NOT NULL DEFAULT 'sage',
  avatar_url text,
  email_verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ===== PROFESSIONALS (tabela) =====
CREATE TABLE IF NOT EXISTS professionals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  crp text NOT NULL,
  crp_region text NOT NULL,
  specialties text[] NOT NULL DEFAULT '{}',
  approaches text[] NOT NULL DEFAULT '{}',
  modalities text[] NOT NULL DEFAULT '{}',
  city text NOT NULL,
  bio text,
  education text,
  presentation text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','under_review','verified','active','rejected')),
  photo_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ===== APPOINTMENTS =====
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  professional_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  scheduled_at timestamptz NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 50,
  modality text NOT NULL CHECK (modality IN ('online','presential')),
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','confirmed','completed','cancelled','no_show')),
  notes_patient text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ===== CONVERSATIONS =====
CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  professional_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_message_at timestamptz
);

-- ===== MESSAGES =====
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ===== JOURNAL ENTRIES (Diário Pessoal — privado) =====
CREATE TABLE IF NOT EXISTS journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text,
  content text NOT NULL,
  mood text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ===== MEDICAL RECORDS (Prontuário — acesso restrito ao profissional) =====
CREATE TABLE IF NOT EXISTS medical_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  evolution text NOT NULL,
  session_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ===== NOTIFICATIONS =====
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  read boolean NOT NULL DEFAULT false,
  link text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ===== SPECIALTIES (catálogo) =====
CREATE TABLE IF NOT EXISTS specialties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ===== ARTICLES =====
CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL,
  content text NOT NULL,
  author text,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ===== ENABLE RLS ON ALL TABLES =====
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE professionals ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE specialties ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

-- ===== IS_ADMIN FUNCTION =====
CREATE OR REPLACE FUNCTION public.is_admin() RETURNS boolean
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- ===== PROFILES POLICIES =====
DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "select_active_professional_profiles" ON profiles;
CREATE POLICY "select_active_professional_profiles" ON profiles FOR SELECT
  TO anon, authenticated USING (
    EXISTS (SELECT 1 FROM professionals WHERE professionals.profile_id = profiles.id AND professionals.status = 'active')
  );

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- ===== PROFESSIONALS POLICIES =====
DROP POLICY IF EXISTS "select_active_professionals" ON professionals;
CREATE POLICY "select_active_professionals" ON professionals FOR SELECT
  TO anon, authenticated USING (status = 'active');

DROP POLICY IF EXISTS "select_own_professional" ON professionals;
CREATE POLICY "select_own_professional" ON professionals FOR SELECT
  TO authenticated USING (profile_id = auth.uid());

DROP POLICY IF EXISTS "insert_own_professional" ON professionals;
CREATE POLICY "insert_own_professional" ON professionals FOR INSERT
  TO authenticated WITH CHECK (profile_id = auth.uid());

DROP POLICY IF EXISTS "update_own_professional" ON professionals;
CREATE POLICY "update_own_professional" ON professionals FOR UPDATE
  TO authenticated USING (profile_id = auth.uid()) WITH CHECK (profile_id = auth.uid());

DROP POLICY IF EXISTS "admin_select_professionals" ON professionals;
CREATE POLICY "admin_select_professionals" ON professionals FOR SELECT
  TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin_update_professional_status" ON professionals;
CREATE POLICY "admin_update_professional_status" ON professionals FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ===== APPOINTMENTS POLICIES =====
DROP POLICY IF EXISTS "select_participant_appointments" ON appointments;
CREATE POLICY "select_participant_appointments" ON appointments FOR SELECT
  TO authenticated USING (auth.uid() = patient_id OR auth.uid() = professional_id);

DROP POLICY IF EXISTS "insert_patient_appointments" ON appointments;
CREATE POLICY "insert_patient_appointments" ON appointments FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = patient_id);

DROP POLICY IF EXISTS "update_participant_appointments" ON appointments;
CREATE POLICY "update_participant_appointments" ON appointments FOR UPDATE
  TO authenticated USING (auth.uid() = patient_id OR auth.uid() = professional_id)
  WITH CHECK (auth.uid() = patient_id OR auth.uid() = professional_id);

DROP POLICY IF EXISTS "delete_participant_appointments" ON appointments;
CREATE POLICY "delete_participant_appointments" ON appointments FOR DELETE
  TO authenticated USING (auth.uid() = patient_id OR auth.uid() = professional_id);

-- ===== CONVERSATIONS POLICIES =====
DROP POLICY IF EXISTS "select_participant_conversations" ON conversations;
CREATE POLICY "select_participant_conversations" ON conversations FOR SELECT
  TO authenticated USING (auth.uid() = patient_id OR auth.uid() = professional_id);

DROP POLICY IF EXISTS "insert_participant_conversations" ON conversations;
CREATE POLICY "insert_participant_conversations" ON conversations FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = patient_id OR auth.uid() = professional_id);

DROP POLICY IF EXISTS "update_participant_conversations" ON conversations;
CREATE POLICY "update_participant_conversations" ON conversations FOR UPDATE
  TO authenticated USING (auth.uid() = patient_id OR auth.uid() = professional_id)
  WITH CHECK (auth.uid() = patient_id OR auth.uid() = professional_id);

-- ===== MESSAGES POLICIES =====
DROP POLICY IF EXISTS "select_participant_messages" ON messages;
CREATE POLICY "select_participant_messages" ON messages FOR SELECT
  TO authenticated USING (
    EXISTS (
      SELECT 1 FROM conversations c
      WHERE c.id = messages.conversation_id
      AND (c.patient_id = auth.uid() OR c.professional_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "insert_participant_messages" ON messages;
CREATE POLICY "insert_participant_messages" ON messages FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (
      SELECT 1 FROM conversations c
      WHERE c.id = messages.conversation_id
      AND (c.patient_id = auth.uid() OR c.professional_id = auth.uid())
    ) AND messages.sender_id = auth.uid()
  );

-- ===== JOURNAL POLICIES =====
DROP POLICY IF EXISTS "select_own_journal" ON journal_entries;
CREATE POLICY "select_own_journal" ON journal_entries FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_journal" ON journal_entries;
CREATE POLICY "insert_own_journal" ON journal_entries FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_journal" ON journal_entries;
CREATE POLICY "update_own_journal" ON journal_entries FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_journal" ON journal_entries;
CREATE POLICY "delete_own_journal" ON journal_entries FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ===== MEDICAL RECORDS POLICIES =====
DROP POLICY IF EXISTS "select_own_medical_records" ON medical_records;
CREATE POLICY "select_own_medical_records" ON medical_records FOR SELECT
  TO authenticated USING (auth.uid() = professional_id);

DROP POLICY IF EXISTS "insert_own_medical_records" ON medical_records;
CREATE POLICY "insert_own_medical_records" ON medical_records FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = professional_id);

DROP POLICY IF EXISTS "update_own_medical_records" ON medical_records;
CREATE POLICY "update_own_medical_records" ON medical_records FOR UPDATE
  TO authenticated USING (auth.uid() = professional_id) WITH CHECK (auth.uid() = professional_id);

DROP POLICY IF EXISTS "delete_own_medical_records" ON medical_records;
CREATE POLICY "delete_own_medical_records" ON medical_records FOR DELETE
  TO authenticated USING (auth.uid() = professional_id);

-- ===== NOTIFICATIONS POLICIES =====
DROP POLICY IF EXISTS "select_own_notifications" ON notifications;
CREATE POLICY "select_own_notifications" ON notifications FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_notifications" ON notifications;
CREATE POLICY "insert_own_notifications" ON notifications FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_notifications" ON notifications;
CREATE POLICY "update_own_notifications" ON notifications FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ===== SPECIALTIES POLICIES =====
DROP POLICY IF EXISTS "public_read_specialties" ON specialties;
CREATE POLICY "public_read_specialties" ON specialties FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_specialties" ON specialties;
CREATE POLICY "admin_insert_specialties" ON specialties FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_specialties" ON specialties;
CREATE POLICY "admin_update_specialties" ON specialties FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_specialties" ON specialties;
CREATE POLICY "admin_delete_specialties" ON specialties FOR DELETE
  TO authenticated USING (public.is_admin());

-- ===== ARTICLES POLICIES =====
DROP POLICY IF EXISTS "public_read_articles" ON articles;
CREATE POLICY "public_read_articles" ON articles FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_articles" ON articles;
CREATE POLICY "admin_insert_articles" ON articles FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_articles" ON articles;
CREATE POLICY "admin_update_articles" ON articles FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_articles" ON articles;
CREATE POLICY "admin_delete_articles" ON articles FOR DELETE
  TO authenticated USING (public.is_admin());

-- ===== INDEXES =====
CREATE INDEX IF NOT EXISTS idx_professionals_status ON professionals(status);
CREATE INDEX IF NOT EXISTS idx_professionals_city ON professionals(city);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_professional ON appointments(professional_id);
CREATE INDEX IF NOT EXISTS idx_appointments_scheduled ON appointments(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_journal_user ON journal_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);

-- ===== SEED SPECIALTIES =====
INSERT INTO specialties (name, slug, description) VALUES
  ('Ansiedade','ansiedade','Compreender e acolher momentos de preocupação e tensão.'),
  ('Depressão','depressao','Apoio para momentos de desânimo e perda de sentido.'),
  ('Estresse','estresse','Reconhecer sobrecargas e construir pausa e equilíbrio.'),
  ('Autoestima','autoestima','Fortalecer a relação consigo mesmo.'),
  ('Relacionamentos','relacionamentos','Cuidar dos vínculos e da comunicação.'),
  ('Terapia de casal','terapia-de-casal','Espaço de escuta para duas pessoas.'),
  ('Psicologia infantil','psicologia-infantil','Acompanhamento para crianças e famílias.'),
  ('Adolescência','adolescencia','Apoio para adolescentes e suas transições.'),
  ('Luto','luto','Acolher perdas e processos de despedida.'),
  ('Orientação profissional','orientacao-profissional','Reflexão sobre carreira e propósito.'),
  ('TCC','tcc','Terapia Cognitivo-Comportamental.'),
  ('Psicanálise','psicanalise','Abordagem psicanalítica.'),
  ('Fenomenologia','fenomenologia','Abordagem fenomenológica.'),
  ('Psicologia clínica','psicologia-clinica','Atendimento clínico geral.')
ON CONFLICT (slug) DO NOTHING;
