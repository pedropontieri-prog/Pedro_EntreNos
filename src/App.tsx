import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Heart,
  LockKeyhole,
  Menu,
  Monitor,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';

import { AuthProvider, useAuth } from '@/lib/auth';
import { AuthModal } from '@/components/AuthModal';
import { TriageModal } from '@/components/TriageModal';
import { ChatModal } from '@/components/ChatModal';

import { DirectoryPage } from '@/pages/DirectoryPage';
import { PatientDashboard } from '@/pages/PatientDashboard';
import { ProfessionalDashboard } from '@/pages/ProfessionalDashboard';
import { AdminPanel } from '@/pages/AdminPanel';

import type {
  Conversation,
  ProfessionalWithProfile,
} from '@/lib/supabase';

type View =
  | 'home'
  | 'directory'
  | 'professional'
  | 'privacy'
  | 'dashboard';

type Modal = 'triage' | 'auth' | 'chat' | null;

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

function AppContent() {
  const {
    session,
    profile,
    signOut,
    loading,
  } = useAuth();

  const [view, setView] = useState<View>('home');
  const [modal, setModal] = useState<Modal>(null);

  const [selectedProfessional, setSelectedProfessional] =
    useState<ProfessionalWithProfile | null>(null);

  const [activeConversation, setActiveConversation] =
    useState<Conversation | null>(null);

  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState('');

  const navigate = (nextView: View) => {
    setView(nextView);
    setMobileMenu(false);

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const showToast = (message: string) => {
    setToast(message);

    window.setTimeout(() => {
      setToast('');
    }, 3200);
  };

  const openAuth = () => {
    setMobileMenu(false);
    setModal('auth');
  };

  const openTriage = () => {
    setMobileMenu(false);
    setModal('triage');
  };

  const handleSignOut = async () => {
    setMobileMenu(false);

    await signOut();

    navigate('home');

    showToast('Você saiu da sua conta.');
  };

  const openProfessional = (
    person: ProfessionalWithProfile,
  ) => {
    setSelectedProfessional(person);
    setView('professional');
    setMobileMenu(false);

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const openChat = (
    conversation: Conversation,
  ) => {
    setActiveConversation(conversation);
    setModal('chat');
  };

  const showDashboard = () => {
    setMobileMenu(false);

    if (!session) {
      setModal('auth');
      return;
    }

    navigate('dashboard');
  };

  const scrollToHomeSection = (id: string) => {
    setMobileMenu(false);

    if (view !== 'home') {
      setView('home');

      window.setTimeout(() => {
        document
          .getElementById(id)
          ?.scrollIntoView({
            behavior: 'smooth',
          });
      }, 50);

      return;
    }

    document
      .getElementById(id)
      ?.scrollIntoView({
        behavior: 'smooth',
      });
  };

  return (
    <div className="app-shell">

      {/* TOPBAR */}
      <div className="topbar">
        <ShieldCheck size={15} />

        <span>
          Privacidade pensada desde o primeiro acesso
        </span>

        <button
          type="button"
          onClick={() => navigate('privacy')}
        >
          Conheça nossos compromissos
        </button>

        <ArrowRight size={14} />
      </div>

      {/* HEADER */}
      <header className="site-header">

        {/* LOGO */}
        <button
          type="button"
          className="brand"
          onClick={() => navigate('home')}
          aria-label="Ir para o início"
        >
          <img
            src="/assets/images/imagem_grupo.png"
            alt="EntreNós"
          />
        </button>

        {/* MENU DESKTOP + MOBILE */}
        <nav
          className={
            mobileMenu
              ? 'main-nav open'
              : 'main-nav'
          }
        >
          <button
            type="button"
            onClick={() => navigate('home')}
          >
            Início
          </button>

          <button
            type="button"
            onClick={() => navigate('directory')}
          >
            Encontrar psicólogo
          </button>

          <button
            type="button"
            onClick={() => navigate('directory')}
          >
            Psicólogos online
          </button>

          <button
            type="button"
            onClick={() =>
              scrollToHomeSection('specialties')
            }
          >
            Especialidades
          </button>

          <button
            type="button"
            onClick={() =>
              scrollToHomeSection('how-it-works')
            }
          >
            Como funciona
          </button>

          <button
            type="button"
            onClick={() => navigate('privacy')}
          >
            Privacidade
          </button>

          {/* =====================================================
              AUTENTICAÇÃO DENTRO DO MENU MOBILE
             ===================================================== */}

          {!session && (
            <div className="mobile-auth-actions">

              <button
                type="button"
                className="mobile-login-button"
                onClick={openAuth}
              >
                Entrar
              </button>

              <button
                type="button"
                className="button button-dark mobile-signup-button"
                onClick={openAuth}
              >
                Criar conta
              </button>

            </div>
          )}

          {/* USUÁRIO LOGADO */}
          {session && profile && (
            <div className="mobile-user-actions">

              <div className="mobile-user-info">
                <span className="mobile-user-label">
                  Conta
                </span>

                <strong>
                  Olá,{' '}
                  {profile.display_name ||
                    profile.full_name.split(' ')[0]}
                </strong>
              </div>

              <button
                type="button"
                className="nav-highlight"
                onClick={showDashboard}
              >
                {profile.role === 'patient'
                  ? 'Minha área'
                  : profile.role === 'professional'
                    ? 'Painel'
                    : 'Administração'}
              </button>

              <button
                type="button"
                className="mobile-logout-button"
                onClick={handleSignOut}
              >
                Sair
              </button>

            </div>
          )}
        </nav>

        {/* AÇÕES DESKTOP */}
        <div className="header-actions">

          {session && profile ? (
            <>
              <span className="header-greeting">
                Olá,{' '}
                {profile.display_name ||
                  profile.full_name.split(' ')[0]}
              </span>

              <button
                type="button"
                className="text-button"
                onClick={handleSignOut}
              >
                Sair
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="text-button"
                onClick={openAuth}
              >
                Entrar
              </button>

              <button
                type="button"
                className="button button-dark small"
                onClick={openAuth}
              >
                Criar conta
              </button>
            </>
          )}

        </div>

        {/* BOTÃO MOBILE */}
        <button
          type="button"
          className="menu-button"
          onClick={() =>
            setMobileMenu((current) => !current)
          }
          aria-label={
            mobileMenu
              ? 'Fechar menu'
              : 'Abrir menu'
          }
          aria-expanded={mobileMenu}
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </header>

      {/* LOADING */}
      {loading && (
        <div className="loading-screen">
          <div className="loading-spinner" />
          <p>Carregando...</p>
        </div>
      )}

      {/* HOME */}
      {!loading && view === 'home' && (
        <HomePage
          navigate={navigate}
          openTriage={openTriage}
        />
      )}

      {/* DIRETÓRIO */}
      {!loading && view === 'directory' && (
        <DirectoryPage
          onOpenProfessional={openProfessional}
          onOpenTriage={openTriage}
        />
      )}

      {/* PROFISSIONAL */}
      {!loading &&
        view === 'professional' &&
        selectedProfessional && (
          <ProfessionalPage
            person={selectedProfessional}
            navigate={navigate}
            openAuth={openAuth}
            openChat={() => {
              if (!session) {
                openAuth();
                return;
              }

              showToast(
                'Conversa disponível após agendar uma consulta.',
              );
            }}
            session={session}
            showToast={showToast}
          />
        )}

      {/* PRIVACIDADE */}
      {!loading &&
        view === 'privacy' && (
          <PrivacyPage />
        )}

      {/* DASHBOARD */}
      {!loading &&
        view === 'dashboard' &&
        session &&
        profile && (
          <>
            {profile.role === 'patient' && (
              <PatientDashboard
                onOpenChat={openChat}
                onSignOut={handleSignOut}
              />
            )}

            {profile.role === 'professional' && (
              <ProfessionalDashboard
                onOpenChat={openChat}
                onSignOut={handleSignOut}
              />
            )}

            {profile.role === 'admin' && (
              <AdminPanel
                onSignOut={handleSignOut}
              />
            )}
          </>
        )}

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-grid">

          <div className="footer-brand">
            <div className="footer-mark">
              <Heart
                size={17}
                fill="currentColor"
              />
            </div>

            <strong>EntreNós</strong>

            <p>
              Um jeito mais humano de encontrar
              cuidado psicológico.
            </p>

            <span className="footer-note">
              <LockKeyhole size={14} />
              Seus dados não são vendidos.
            </span>
          </div>

          <div>
            <h4>Encontrar cuidado</h4>

            <button
              type="button"
              onClick={() =>
                navigate('directory')
              }
            >
              Encontrar psicólogo
            </button>

            <button
              type="button"
              onClick={() =>
                navigate('directory')
              }
            >
              Atendimento online
            </button>

            <button
              type="button"
              onClick={() =>
                scrollToHomeSection('specialties')
              }
            >
              Especialidades
            </button>
          </div>

          <div>
            <h4>Segurança e cuidado</h4>

            <button
              type="button"
              onClick={() =>
                navigate('privacy')
              }
            >
              Privacidade e segurança
            </button>

            <button
              type="button"
              onClick={() =>
                navigate('privacy')
              }
            >
              LGPD
            </button>

            <button
              type="button"
              onClick={() =>
                navigate('privacy')
              }
            >
              Termos de uso
            </button>
          </div>

          <div>
            <h4>Precisa de ajuda?</h4>

            <p className="footer-contact">
              Entre em contato com nossa equipe.
            </p>

            <button
              type="button"
              onClick={() =>
                showToast(
                  'O contato da equipe será configurado pelo administrador.',
                )
              }
            >
              Falar com a equipe
              <ArrowRight size={14} />
            </button>

            <p className="placeholder">
              Telefone e e-mail configuráveis pelo
              administrador.
            </p>
          </div>

        </div>

        <div className="footer-bottom">
          <span>
            © 2026 EntreNós · Cuidado, privacidade e
            transparência
          </span>

          <span>
            Plataforma sujeita à revisão jurídica e do
            Psicólogo Responsável Técnico.
          </span>
        </div>
      </footer>

      {/* TRIAGEM */}
      {modal === 'triage' && (
        <TriageModal
          onClose={() => setModal(null)}
          onGoToDirectory={() => {
            setModal(null);
            navigate('directory');
          }}
        />
      )}

      {/* AUTENTICAÇÃO */}
      {modal === 'auth' && (
        <AuthModal
          onClose={() => setModal(null)}
          onSuccess={() => {
            setModal(null);
            navigate('dashboard');
          }}
        />
      )}

      {/* CHAT */}
      {modal === 'chat' &&
        activeConversation && (
          <ChatModal
            conversation={activeConversation}
            onClose={() => setModal(null)}
          />
        )}

      {/* TOAST */}
      {toast && (
        <div className="toast">
          <ShieldCheck size={17} />
          {toast}
        </div>
      )}

    </div>
  );
}

/* ============================================================
   HOME
   ============================================================ */

function HomePage({
  navigate,
  openTriage,
}: {
  navigate: (view: View) => void;
  openTriage: () => void;
}) {
  return (
    <main>

      {/* HERO */}
      <section className="hero section-wrap">

        <div className="hero-copy">

          <div className="eyebrow">
            <span className="eyebrow-dot" />
            cuidado psicológico com mais presença
          </div>

          <h1>
            Encontre um profissional para{' '}
            <em>conversar.</em>
          </h1>

          <p>
            Psicólogos qualificados para atendimento
            online ou presencial, de forma simples,
            segura e respeitosa.
          </p>

          <div className="hero-actions">

            <button
              type="button"
              className="button button-coral"
              onClick={() =>
                navigate('directory')
              }
            >
              Encontrar psicólogo
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              className="quiet-link"
              onClick={openTriage}
            >
              Não sei por onde começar
              <span>→</span>
            </button>

          </div>

          <div className="trust-row">
            <div className="avatar-stack">
              <span>+</span>
            </div>

            <div>
              <strong>
                Profissionais verificados
              </strong>

              <small>
                CRP e informações revisados
              </small>
            </div>
          </div>

        </div>

        <div className="hero-visual">

          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />

          <div className="hero-card main-visual-card">

            <div className="card-label">
              <span className="status-dot" />
              disponível para conversar
            </div>

            <div className="visual-face">
              <Heart
                size={40}
                strokeWidth={1.5}
              />
            </div>

            <div className="visual-name">
              <strong>
                Encontre seu psicólogo
              </strong>

              <span>
                Profissionais verificados,
                no seu tempo
              </span>
            </div>

            <div className="visual-divider" />

            <div className="mini-stats">
              <span>
                <CalendarDays size={15} />
                agenda flexível
              </span>

              <span>
                <Monitor size={15} />
                online e presencial
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate('directory')
              }
              className="card-link"
            >
              Ver profissionais
              <ArrowRight size={15} />
            </button>

          </div>

          <div className="floating-note note-top">
            <Sparkles size={17} />

            <div>
              <strong>
                Seu tempo importa
              </strong>

              <span>
                Escolha no seu ritmo
              </span>
            </div>
          </div>

          <div className="floating-note note-bottom">
            <ShieldCheck size={17} />

            <div>
              <strong>
                Privacidade em primeiro lugar
              </strong>

              <span>
                Dados protegidos e acesso controlado
              </span>
            </div>
          </div>

        </div>
      </section>

      {/* BUSCA */}
      <section className="search-panel section-wrap">

        <div className="search-heading">

          <div>
            <span className="section-kicker">
              comece por aqui
            </span>

            <h2>
              O que você procura hoje?
            </h2>
          </div>

          <span className="search-safe">
            <LockKeyhole size={14} />
            você pode explorar sem criar uma conta
          </span>

        </div>

        <div className="search-fields">

          <label>
            <span>Especialidade</span>

            <select defaultValue="">
              <option value="">
                Qual tema te trouxe aqui?
              </option>
              <option>Ansiedade</option>
              <option>Relacionamentos</option>
              <option>Autoestima</option>
            </select>
          </label>

          <label>
            <span>Modalidade</span>

            <select defaultValue="">
              <option value="">
                Online ou presencial
              </option>
              <option>Online</option>
              <option>Presencial</option>
            </select>
          </label>

          <label>
            <span>Onde você está?</span>

            <input
              placeholder="Cidade ou região"
            />
          </label>

          <button
            type="button"
            className="button button-dark"
            onClick={() =>
              navigate('directory')
            }
          >
            Buscar profissionais
            <Search size={17} />
          </button>

        </div>

        <button
          type="button"
          className="advanced-search"
          onClick={openTriage}
        >
          Prefiro responder algumas perguntas
          <ArrowRight size={15} />
        </button>

      </section>

      {/* CAMINHOS */}
      <section className="path-section section-wrap">

        <div className="section-intro">
          <span className="section-kicker">
            do seu jeito
          </span>

          <h2>
            Diferentes formas de começar
          </h2>

          <p>
            Você não precisa ter todas as respostas
            agora. Encontre o formato que fizer mais
            sentido para este momento.
          </p>
        </div>

        <div className="path-grid">

          <button
            type="button"
            className="path-card path-online"
            onClick={() =>
              navigate('directory')
            }
          >
            <div className="path-icon">
              <Monitor />
            </div>

            <span className="path-arrow">
              <ArrowUpRight />
            </span>

            <h3>Terapia online</h3>

            <p>
              Converse com um profissional de onde
              estiver, em uma sala privada e segura.
            </p>

            <small>
              Explorar atendimento online
              <ArrowRight size={14} />
            </small>
          </button>

          <button
            type="button"
            className="path-card path-presential"
            onClick={() =>
              navigate('directory')
            }
          >
            <div className="path-icon">
              <Users />
            </div>

            <span className="path-arrow">
              <ArrowUpRight />
            </span>

            <h3>Terapia presencial</h3>

            <p>
              Encontre espaços de cuidado na sua
              cidade e escolha o ritmo dos encontros.
            </p>

            <small>
              Encontrar na minha região
              <ArrowRight size={14} />
            </small>
          </button>

          <button
            type="button"
            className="path-card path-triage"
            onClick={openTriage}
          >
            <div className="path-icon">
              <Sparkles />
            </div>

            <span className="path-arrow">
              <ArrowUpRight />
            </span>

            <h3>
              Não sei por onde começar
            </h3>

            <p>
              Uma triagem breve para ajudar você a
              conhecer possibilidades, sem diagnóstico.
            </p>

            <small>
              Fazer triagem privada
              <ArrowRight size={14} />
            </small>
          </button>

        </div>
      </section>

      {/* AVISO */}
      <section className="notice-wrap section-wrap">

        <div className="notice-card">

          <div className="notice-symbol">
            <Heart size={20} />
          </div>

          <div>
            <span className="section-kicker">
              um lembrete importante
            </span>

            <h3>
              Online ou presencial: a escolha é
              construída com o profissional
            </h3>

            <p>
              O atendimento psicológico online é uma
              modalidade de atendimento e não substitui
              automaticamente o atendimento presencial.
              A modalidade mais adequada deve ser definida
              em conjunto com o profissional, considerando
              as necessidades e condições de cada caso.
            </p>
          </div>

          <button
            type="button"
            className="text-arrow"
            onClick={() =>
              navigate('privacy')
            }
          >
            Entenda melhor
            <ArrowRight size={16} />
          </button>

        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section
        id="how-it-works"
        className="steps-section section-wrap"
      >

        <div className="section-intro center">

          <span className="section-kicker">
            com calma e clareza
          </span>

          <h2>Como funciona</h2>

          <p>
            Do primeiro olhar à sua consulta, cada
            etapa foi pensada para ser simples.
          </p>

        </div>

        <div className="steps-grid">

          {[
            [
              '01',
              'Encontre um profissional',
              'Explore perfis e filtre pelo que importa para você.',
            ],
            [
              '02',
              'Conheça o perfil',
              'Veja formação, abordagens, horários e modalidades.',
            ],
            [
              '03',
              'Agende seu atendimento',
              'Escolha um horário que combine com a sua rotina.',
            ],
            [
              '04',
              'Converse de forma segura',
              'Tenha uma sala privada para cuidar do seu processo.',
            ],
          ].map(
            ([number, title, text]) => (
              <div
                className="step"
                key={number}
              >
                <span>{number}</span>

                <div className="step-line" />

                <h3>{title}</h3>

                <p>{text}</p>
              </div>
            ),
          )}

        </div>
      </section>

      {/* ESPECIALIDADES */}
      <section
        id="specialties"
        className="specialties-section section-wrap"
      >

        <div className="section-heading-row">

          <div>
            <span className="section-kicker">
              encontre seu caminho
            </span>

            <h2>
              Temas que podem estar
              <br />
              <em>pedindo atenção.</em>
            </h2>
          </div>

          <button
            type="button"
            className="quiet-link"
            onClick={() =>
              navigate('directory')
            }
          >
            Ver todos os profissionais
            <ArrowRight size={16} />
          </button>

        </div>

        <div className="specialty-cloud">

          {[
            'Ansiedade',
            'Depressão',
            'Estresse',
            'Autoestima',
            'Relacionamentos',
            'Terapia de casal',
            'Psicologia infantil',
            'Adolescência',
            'Luto',
            'Orientação profissional',
            'TCC',
            'Psicanálise',
            'Fenomenologia',
            'Psicologia clínica',
          ].map(
            (specialty, index) => (
              <button
                type="button"
                key={specialty}
                onClick={() =>
                  navigate('directory')
                }
                className={
                  index < 4
                    ? 'specialty-pill featured'
                    : 'specialty-pill'
                }
              >
                {specialty}
                <ArrowUpRight size={13} />
              </button>
            ),
          )}

        </div>
      </section>

      {/* CTA */}
      <section className="closing-cta section-wrap">

        <div>

          <span className="section-kicker">
            um próximo passo possível
          </span>

          <h2>
            Você não precisa
            <br />
            <em>
              atravessar tudo sozinho.
            </em>
          </h2>

          <p>
            Comece conhecendo profissionais. Sem
            pressão, sem promessas, no seu tempo.
          </p>

          <button
            type="button"
            className="button button-dark"
            onClick={() =>
              navigate('directory')
            }
          >
            Encontrar meu psicólogo
            <ArrowRight size={17} />
          </button>

        </div>

        <div className="cta-shape">
          <Heart
            size={68}
            strokeWidth={1.2}
          />
        </div>

      </section>

    </main>
  );
}

/* ============================================================
   PÁGINA DO PROFISSIONAL
   ============================================================ */

function ProfessionalPage({
  person,
  navigate,
  openAuth,
  openChat,
  session,
  showToast,
}: {
  person: ProfessionalWithProfile;
  navigate: (view: View) => void;
  openAuth: () => void;
  openChat: () => void;
  session: import('@supabase/supabase-js').Session | null;
  showToast: (message: string) => void;
}) {
  const profile = person.profile;

  if (!profile) {
    return null;
  }

  const initials = profile.full_name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleBooking = () => {
    if (!session) {
      openAuth();
      return;
    }

    showToast(
      'Agendamento disponível em breve. Entre em contato pelo chat.',
    );
  };

  return (
    <main className="profile-page section-wrap">

      <button
        type="button"
        className="back-link"
        onClick={() =>
          navigate('directory')
        }
      >
        ← Voltar para profissionais
      </button>

      <div className="profile-hero">

        <div
          className={`profile-avatar huge ${profile.avatar_color}`}
        >
          {initials}
        </div>

        <div className="profile-heading">

          <div className="verified">
            <ShieldCheck size={15} />
            perfil verificado
          </div>

          <h1>
            {profile.full_name}
          </h1>

          <p className="crp">
            {person.crp} · CRP{' '}
            {person.crp_region} ·{' '}
            {person.city}
          </p>

          <div className="tag-list">

            {person.specialties?.map(
              (item) => (
                <span key={item}>
                  {item}
                </span>
              ),
            )}

            {person.approaches?.map(
              (item) => (
                <span
                  className="approach"
                  key={item}
                >
                  {item}
                </span>
              ),
            )}

          </div>
        </div>

        <div className="profile-hero-actions">

          <button
            type="button"
            className="button button-dark"
            onClick={handleBooking}
          >
            Agendar consulta
            <CalendarDays size={16} />
          </button>

          <button
            type="button"
            className="button button-outline"
            onClick={openChat}
          >
            Conversar
          </button>

        </div>

      </div>

      <div className="profile-columns">

        <div className="profile-main">

          <section className="content-card">

            <span className="section-kicker">
              sobre o atendimento
            </span>

            <h2>
              Um espaço para você ser ouvido.
            </h2>

            <p>
              {person.bio ||
                person.presentation ||
                'Profissional qualificado para atendimento psicológico.'}
            </p>

            <p>
              Modalidades:{' '}
              {person.modalities?.join(' · ')}.
              Atendimento presencial em{' '}
              {person.city} e online de onde
              estiver.
            </p>

          </section>

          {person.education && (
            <section className="content-card">

              <span className="section-kicker">
                formação e prática
              </span>

              <h2>
                Experiência profissional
              </h2>

              <div className="timeline-item">
                <span className="timeline-dot" />

                <div>
                  <strong>Formação</strong>
                  <p>
                    {person.education}
                  </p>
                </div>
              </div>

              <div className="timeline-item">
                <span className="timeline-dot" />

                <div>
                  <strong>Abordagens</strong>
                  <p>
                    {person.approaches?.join(
                      ' · ',
                    )}
                  </p>
                </div>
              </div>

            </section>
          )}

        </div>

        <aside className="profile-aside">

          <div className="schedule-card">

            <div className="schedule-header">

              <div>
                <span className="section-kicker">
                  agenda
                </span>

                <h3>
                  Próximos horários
                </h3>
              </div>

              <CalendarDays size={20} />

            </div>

            <div className="schedule-day">

              <span>
                Entre em contato
              </span>

              <div>
                <button
                  type="button"
                  onClick={handleBooking}
                >
                  Agendar
                </button>
              </div>

            </div>

            <button
              type="button"
              className="full-schedule"
              onClick={handleBooking}
            >
              Solicitar horário
              <ArrowRight size={15} />
            </button>

          </div>

          <div className="secure-card">

            <LockKeyhole size={19} />

            <h3>
              Seu espaço é privado
            </h3>

            <p>
              A conversa e os dados da sua consulta
              ficam protegidos e só são acessados por
              pessoas autorizadas.
            </p>

          </div>

        </aside>

      </div>

    </main>
  );
}

/* ============================================================
   PRIVACIDADE
   ============================================================ */

function PrivacyPage() {
  return (
    <main className="privacy-page section-wrap">

      <div className="privacy-hero">

        <span className="eyebrow">
          <span className="eyebrow-dot" />
          transparência para você escolher
        </span>

        <h1>
          Privacidade não é detalhe.
          <br />
          <em>É parte do cuidado.</em>
        </h1>

        <p>
          Explicamos de forma simples como
          protegemos seus dados e quais são os
          limites da plataforma.
        </p>

      </div>

      <div className="privacy-grid">

        {[
          [
            'O que coletamos',
            'Somente o necessário para criar sua conta, conectar você a profissionais e organizar seus atendimentos.',
          ],
          [
            'Quem pode acessar',
            'Você controla seus dados. Profissionais acessam apenas as informações necessárias ao vínculo e atendimento autorizado.',
          ],
          [
            'Como protegemos',
            'Usamos autenticação segura, conexões protegidas e controles de acesso para reduzir riscos de acesso indevido.',
          ],
          [
            'Seu diário é só seu',
            'As anotações do Meu Diário não são compartilhadas automaticamente com seu psicólogo e não são usadas para diagnóstico.',
          ],
          [
            'Consultas online',
            'As salas são privadas e vinculadas à consulta agendada. Não habilitamos gravação por padrão.',
          ],
          [
            'Seus direitos',
            'Você pode solicitar informações sobre seus dados, pedir correções e conhecer os prazos de retenção e exclusão.',
          ],
        ].map(
          ([title, text], index) => (
            <section
              className="privacy-item"
              key={title}
            >

              <div className="privacy-number">
                0{index + 1}
              </div>

              <div>
                <h2>{title}</h2>
                <p>{text}</p>
              </div>

            </section>
          ),
        )}

      </div>

      <div className="privacy-alert">

        <ShieldCheck size={22} />

        <div>

          <strong>
            Importante sobre atendimento online
          </strong>

          <p>
            O atendimento online é uma modalidade
            e não substitui automaticamente o
            presencial. A escolha deve ser avaliada
            com o profissional. A EntreNós também
            não substitui serviços de emergência ou
            atendimento médico quando necessários.
          </p>

        </div>

      </div>

      <div className="privacy-legal">

        <span className="section-kicker">
          compromisso contínuo
        </span>

        <h2>
          Construída com Privacy by Design.
        </h2>

        <p>
          Antes do lançamento, políticas, fluxos e
          responsabilidades devem ser revisados pelo
          advogado e pelo Psicólogo Responsável
          Técnico, considerando as normas vigentes
          no Brasil.
        </p>

      </div>

    </main>
  );
}

export default App;
