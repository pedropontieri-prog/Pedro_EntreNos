import { useState } from 'react';
import { ArrowRight, Bell, BookOpen, CalendarDays, Check, Clock3, Heart, Home, LockKeyhole, MessageCircle, Monitor, Plus, ShieldCheck, Sparkles, Trash2, Video, X } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useJournalEntries, useConversations, useMessages, useAppointments, useNotifications } from '@/hooks/useData';
import type { Conversation } from '@/lib/supabase';
import { getInitials } from '@/lib/supabase';

type PatientDashboardProps = {
  onOpenChat: (conversation: Conversation) => void;
  onSignOut: () => void;
};

export function PatientDashboard({ onOpenChat, onSignOut }: PatientDashboardProps) {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'journal' | 'appointments' | 'messages'>('overview');
  const { entries, addEntry, deleteEntry, loading: journalLoading } = useJournalEntries();
  const { conversations, loading: convLoading } = useConversations();
  const { appointments, loading: apptLoading } = useAppointments();
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const [showJournalForm, setShowJournalForm] = useState(false);
  const [journalContent, setJournalContent] = useState('');
  const [journalTitle, setJournalTitle] = useState('');
  const [showNotifs, setShowNotifs] = useState(false);

  if (!profile) return null;

  const upcomingAppts = appointments.filter((a) => new Date(a.scheduled_at) > new Date() && a.status !== 'cancelled');
  const nextAppt = upcomingAppts[0];
  const pastAppts = appointments.filter((a) => new Date(a.scheduled_at) <= new Date());

  const handleSaveEntry = async () => {
    if (!journalContent.trim()) return;
    const { error } = await addEntry(journalContent, journalTitle || undefined);
    if (!error) {
      setJournalContent('');
      setJournalTitle('');
      setShowJournalForm(false);
    }
  };

  const displayName = profile.display_name || profile.full_name.split(' ')[0];
  const initials = getInitials(profile.full_name);

  return (
    <main className="patient-page section-wrap">
      <div className="patient-welcome">
        <div>
          <span className="section-kicker">{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          <h1>Olá, {displayName}.</h1>
          <p>Que bom ter você por aqui. Este é o seu espaço.</p>
        </div>
        <div className="header-notif-group">
          <button className="notification-button" onClick={() => setShowNotifs(!showNotifs)}>
            <Bell size={19} />
            {unreadCount > 0 && <span>{unreadCount}</span>}
          </button>
          <button className="notification-button" onClick={onSignOut} title="Sair">
            <ShieldCheck size={19} />
          </button>
          {showNotifs && (
            <div className="notif-dropdown">
              <div className="notif-header">Notificações</div>
              {notifications.length === 0 && <div className="notif-empty">Sem notificações</div>}
              {notifications.map((n) => (
                <button key={n.id} className={`notif-item ${n.read ? '' : 'unread'}`} onClick={() => markAsRead(n.id)}>
                  <strong>{n.title}</strong>
                  {n.body && <span>{n.body}</span>}
                  <small>{new Date(n.created_at).toLocaleDateString('pt-BR')}</small>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="patient-layout">
        <aside className="patient-nav">
          <div className="patient-nav-profile">
            <div className={`profile-avatar small-avatar ${profile.avatar_color}`}>{initials}</div>
            <div>
              <strong>{profile.full_name}</strong>
              <span>Minha conta</span>
            </div>
          </div>
          <nav>
            <button className={activeTab === 'overview' ? 'selected' : ''} onClick={() => setActiveTab('overview')}><Home size={17} /> Visão geral</button>
            <button className={activeTab === 'journal' ? 'selected' : ''} onClick={() => setActiveTab('journal')}><BookOpen size={17} /> Meu Diário</button>
            <button className={activeTab === 'messages' ? 'selected' : ''} onClick={() => setActiveTab('messages')}><MessageCircle size={17} /> Conversas {conversations.length > 0 && <b>{conversations.length}</b>}</button>
            <button className={activeTab === 'appointments' ? 'selected' : ''} onClick={() => setActiveTab('appointments')}><CalendarDays size={17} /> Consultas</button>
          </nav>
          <div className="patient-nav-bottom">
            <button><ShieldCheck size={16} /> Privacidade</button>
            <button><Sparkles size={16} /> Configurações</button>
          </div>
        </aside>

        <div className="patient-content">
          {activeTab === 'overview' && (
            <>
              {nextAppt && (
                <div className="next-appointment">
                  <div>
                    <span className="section-kicker">sua próxima consulta</span>
                    <h2>{new Date(nextAppt.scheduled_at).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
                    <div className="appointment-meta">
                      <span><Clock3 size={15} /> {new Date(nextAppt.scheduled_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                      <span><Monitor size={15} /> {nextAppt.modality === 'online' ? 'Online' : 'Presencial'}</span>
                      <span><span className="status-dot" /> {nextAppt.status === 'scheduled' ? 'Agendada' : 'Confirmada'}</span>
                    </div>
                  </div>
                  <div className="appointment-person">
                    <div className={`profile-avatar mini-avatar ${nextAppt.professional_profile?.avatar_color || 'sage'}`}>
                      {nextAppt.professional_profile ? getInitials(nextAppt.professional_profile.full_name) : '?'}
                    </div>
                    <span>com <strong>{nextAppt.professional_profile?.full_name || 'Profissional'}</strong></span>
                  </div>
                  <button className="button button-coral" onClick={() => alert('A sala ficará disponível 10 minutos antes do horário.')}>
                    Entrar na consulta <Video size={16} />
                  </button>
                </div>
              )}

              {!nextAppt && !apptLoading && (
                <div className="patient-card empty-card">
                  <CalendarDays size={24} />
                  <h3>Sem consultas agendadas</h3>
                  <p>Encontre um profissional e agende seu primeiro atendimento.</p>
                </div>
              )}

              <div className="patient-cards-row">
                <div className="patient-card journal-preview">
                  <div className="patient-card-heading">
                    <div><span className="section-kicker">seu espaço privado</span><h3>Meu Diário</h3></div>
                    <BookOpen size={20} />
                  </div>
                  {entries.length > 0 ? (
                    <p>{entries[0].content}</p>
                  ) : (
                    <p className="journal-empty">Seu diário está esperando por você. Escreva quando quiser.</p>
                  )}
                  <div className="journal-footer">
                    <span>{entries.length > 0 ? `Última anotação · ${new Date(entries[0].created_at).toLocaleDateString('pt-BR')}` : 'Nenhuma anotação ainda'}</span>
                    <button onClick={() => setActiveTab('journal')}>Escrever <ArrowRight size={15} /></button>
                  </div>
                </div>

                <div className="patient-card messages-preview">
                  <div className="patient-card-heading">
                    <div><span className="section-kicker">conversas</span><h3>Conversas</h3></div>
                    <MessageCircle size={20} />
                  </div>
                  {conversations.length > 0 ? (
                    <>
                      <div className="message-line">
                        <div className={`profile-avatar mini-avatar ${conversations[0].professional_profile?.avatar_color || 'sage'}`}>
                          {conversations[0].professional_profile ? getInitials(conversations[0].professional_profile.full_name) : '?'}
                        </div>
                        <div>
                          <strong>{conversations[0].professional_profile?.full_name || 'Profissional'}</strong>
                          <p>Toque para abrir a conversa</p>
                        </div>
                      </div>
                      <button className="full-card-link" onClick={() => onOpenChat(conversations[0])}>Abrir conversa <ArrowRight size={15} /></button>
                    </>
                  ) : (
                    <p className="journal-empty">Nenhuma conversa ainda. Agende uma consulta para começar.</p>
                  )}
                </div>
              </div>

              <div className="privacy-reminder">
                <LockKeyhole size={18} />
                <div>
                  <strong>Seu diário é pessoal e privado.</strong>
                  <span>Suas anotações não são compartilhadas automaticamente com seu psicólogo e não se transformam em prontuário.</span>
                </div>
              </div>
            </>
          )}

          {activeTab === 'journal' && (
            <div className="journal-section">
              <div className="journal-header">
                <div>
                  <span className="section-kicker">seu espaço privado</span>
                  <h2>Meu Diário</h2>
                </div>
                <button className="button button-dark small" onClick={() => setShowJournalForm(!showJournalForm)}>
                  <Plus size={16} /> Nova entrada
                </button>
              </div>

              {showJournalForm && (
                <div className="journal-form">
                  <input
                    className="journal-title-input"
                    value={journalTitle}
                    onChange={(e) => setJournalTitle(e.target.value)}
                    placeholder="Título (opcional)"
                  />
                  <textarea
                    className="journal-textarea"
                    value={journalContent}
                    onChange={(e) => setJournalContent(e.target.value)}
                    placeholder="Como você está se sentindo hoje? Escreva livremente..."
                  />
                  <div className="journal-form-actions">
                    <button className="button button-outline small" onClick={() => setShowJournalForm(false)}>Cancelar</button>
                    <button className="button button-dark small" disabled={!journalContent.trim()} onClick={handleSaveEntry}>
                      <Check size={15} /> Salvar
                    </button>
                  </div>
                </div>
              )}

              <div className="journal-list">
                {journalLoading && <p>Carregando...</p>}
                {!journalLoading && entries.length === 0 && (
                  <div className="empty-state"><BookOpen size={28} /><h3>Seu diário está vazio</h3><p>Comece a escrever quando quiser. É só seu.</p></div>
                )}
                {entries.map((entry) => (
                  <div key={entry.id} className="journal-entry-item">
                    <div className="journal-entry-header">
                      <div>
                        {entry.title && <strong>{entry.title}</strong>}
                        <span>{new Date(entry.created_at).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })} às {new Date(entry.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <button className="icon-button" onClick={async () => { await deleteEntry(entry.id); }}><Trash2 size={16} /></button>
                    </div>
                    <p>{entry.content}</p>
                  </div>
                ))}
              </div>

              <div className="privacy-reminder">
                <LockKeyhole size={18} />
                <div>
                  <strong>Seu diário é pessoal e privado.</strong>
                  <span>Suas anotações não são compartilhadas automaticamente com seu psicólogo.</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="appointments-section">
              <span className="section-kicker">suas consultas</span>
              <h2>Consultas</h2>
              {apptLoading && <p>Carregando...</p>}
              {!apptLoading && appointments.length === 0 && (
                <div className="empty-state"><CalendarDays size={28} /><h3>Sem consultas</h3><p>Encontre um profissional para agendar.</p></div>
              )}
              {upcomingAppts.length > 0 && (
                <>
                  <h3 className="appt-subheading">Próximas</h3>
                  {upcomingAppts.map((appt) => (
                    <div key={appt.id} className="appt-card">
                      <div className="appt-date">
                        <strong>{new Date(appt.scheduled_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</strong>
                        <span>{new Date(appt.scheduled_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className="appt-info">
                        <strong>{appt.professional_profile?.full_name || 'Profissional'}</strong>
                        <span>{appt.modality === 'online' ? 'Online' : 'Presencial'} · {appt.duration_minutes} min</span>
                      </div>
                      <span className={`appt-status ${appt.status}`}>{appt.status === 'scheduled' ? 'Agendada' : appt.status === 'confirmed' ? 'Confirmada' : appt.status}</span>
                    </div>
                  ))}
                </>
              )}
              {pastAppts.length > 0 && (
                <>
                  <h3 className="appt-subheading">Anteriores</h3>
                  {pastAppts.map((appt) => (
                    <div key={appt.id} className="appt-card past">
                      <div className="appt-date">
                        <strong>{new Date(appt.scheduled_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</strong>
                        <span>{new Date(appt.scheduled_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className="appt-info">
                        <strong>{appt.professional_profile?.full_name || 'Profissional'}</strong>
                        <span>{appt.modality === 'online' ? 'Online' : 'Presencial'}</span>
                      </div>
                      <span className={`appt-status ${appt.status}`}>{appt.status === 'completed' ? 'Realizada' : appt.status}</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {activeTab === 'messages' && (
            <div className="conversations-section">
              <span className="section-kicker">conversas privadas</span>
              <h2>Conversas</h2>
              {convLoading && <p>Carregando...</p>}
              {!convLoading && conversations.length === 0 && (
                <div className="empty-state"><MessageCircle size={28} /><h3>Sem conversas</h3><p>Agende uma consulta para começar a conversar.</p></div>
              )}
              {conversations.map((conv) => {
                const otherProfile = conv.professional_profile;
                return (
                  <button key={conv.id} className="conv-item" onClick={() => onOpenChat(conv)}>
                    <div className={`profile-avatar mini-avatar ${otherProfile?.avatar_color || 'sage'}`}>
                      {otherProfile ? getInitials(otherProfile.full_name) : '?'}
                    </div>
                    <div>
                      <strong>{otherProfile?.full_name || 'Profissional'}</strong>
                      <span>Toque para abrir a conversa</span>
                    </div>
                    <ArrowRight size={16} />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
