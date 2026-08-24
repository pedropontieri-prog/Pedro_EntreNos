import { useState } from 'react';
import { ArrowRight, BookOpen, CalendarDays, Check, Clock3, FileText, Home, MessageCircle, Monitor, Plus, ShieldCheck, Users, X } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useAppointments, useConversations, useMedicalRecords, useAllProfiles } from '@/hooks/useData';
import type { Conversation, Profile } from '@/lib/supabase';
import { getInitials } from '@/lib/supabase';

type ProfessionalDashboardProps = {
  onOpenChat: (conversation: Conversation) => void;
  onSignOut: () => void;
};

export function ProfessionalDashboard({ onOpenChat, onSignOut }: ProfessionalDashboardProps) {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'appointments' | 'patients' | 'records' | 'messages'>('overview');
  const { appointments, loading: apptLoading } = useAppointments();
  const { conversations, loading: convLoading } = useConversations();
  const { profiles } = useAllProfiles();
  const [selectedPatient, setSelectedPatient] = useState<Profile | null>(null);
  const { records, addRecord, loading: recordsLoading } = useMedicalRecords(selectedPatient?.id || null);
  const [evolution, setEvolution] = useState('');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);

  if (!profile) return null;

  const upcomingAppts = appointments.filter((a) => new Date(a.scheduled_at) > new Date() && a.status !== 'cancelled');
  const pastAppts = appointments.filter((a) => new Date(a.scheduled_at) <= new Date());

  const patientIds = new Set(appointments.map((a) => a.patient_id));
  const linkedPatients = profiles.filter((p) => patientIds.has(p.id));

  const initials = getInitials(profile.full_name);
  const professionalStatus = 'pending';

  const handleAddRecord = async () => {
    if (!selectedPatient || !evolution.trim()) return;
    const { error } = await addRecord(selectedPatient.id, profile.id, evolution, sessionDate);
    if (!error) {
      setEvolution('');
    }
  };

  return (
    <main className="patient-page section-wrap">
      <div className="patient-welcome">
        <div>
          <span className="section-kicker">{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          <h1>Olá, {profile.full_name.split(' ')[0]}.</h1>
          <p>Painel do profissional · {profile.role === 'professional' ? 'Psicólogo(a)' : profile.role}</p>
        </div>
        <button className="notification-button" onClick={onSignOut} title="Sair"><ShieldCheck size={19} /></button>
      </div>

      {professionalStatus === 'pending' && (
        <div className="status-banner">
          <ShieldCheck size={18} />
          <div>
            <strong>Seu cadastro está em análise</strong>
            <span>Seu perfil ficará visível publicamente após a verificação do CRP e aprovação da equipe.</span>
          </div>
        </div>
      )}

      <div className="patient-layout">
        <aside className="patient-nav">
          <div className="patient-nav-profile">
            <div className={`profile-avatar small-avatar ${profile.avatar_color}`}>{initials}</div>
            <div>
              <strong>{profile.full_name}</strong>
              <span>Profissional</span>
            </div>
          </div>
          <nav>
            <button className={activeTab === 'overview' ? 'selected' : ''} onClick={() => setActiveTab('overview')}><Home size={17} /> Visão geral</button>
            <button className={activeTab === 'appointments' ? 'selected' : ''} onClick={() => setActiveTab('appointments')}><CalendarDays size={17} /> Consultas</button>
            <button className={activeTab === 'patients' ? 'selected' : ''} onClick={() => setActiveTab('patients')}><Users size={17} /> Pacientes</button>
            <button className={activeTab === 'records' ? 'selected' : ''} onClick={() => setActiveTab('records')}><FileText size={17} /> Prontuário</button>
            <button className={activeTab === 'messages' ? 'selected' : ''} onClick={() => setActiveTab('messages')}><MessageCircle size={17} /> Conversas</button>
          </nav>
          <div className="patient-nav-bottom">
            <button><ShieldCheck size={16} /> Privacidade</button>
          </div>
        </aside>

        <div className="patient-content">
          {activeTab === 'overview' && (
            <>
              <div className="pro-stats-grid">
                <div className="pro-stat-card">
                  <CalendarDays size={20} />
                  <strong>{upcomingAppts.length}</strong>
                  <span>Próximas consultas</span>
                </div>
                <div className="pro-stat-card">
                  <Users size={20} />
                  <strong>{linkedPatients.length}</strong>
                  <span>Pacientes vinculados</span>
                </div>
                <div className="pro-stat-card">
                  <MessageCircle size={20} />
                  <strong>{conversations.length}</strong>
                  <span>Conversas ativas</span>
                </div>
              </div>

              {upcomingAppts.length > 0 && (
                <div className="pro-section">
                  <h3>Próxima consulta</h3>
                  <div className="appt-card">
                    <div className="appt-date">
                      <strong>{new Date(upcomingAppts[0].scheduled_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</strong>
                      <span>{new Date(upcomingAppts[0].scheduled_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className="appt-info">
                      <strong>{upcomingAppts[0].patient_profile?.full_name || 'Paciente'}</strong>
                      <span>{upcomingAppts[0].modality === 'online' ? 'Online' : 'Presencial'}</span>
                    </div>
                    <button className="button button-coral small">Iniciar <Monitor size={15} /></button>
                  </div>
                </div>
              )}

              <div className="pro-section">
                <h3>Conversas recentes</h3>
                {conversations.length > 0 ? (
                  conversations.slice(0, 3).map((conv) => {
                    const otherProfile = conv.patient_profile;
                    return (
                      <button key={conv.id} className="conv-item" onClick={() => onOpenChat(conv)}>
                        <div className={`profile-avatar mini-avatar ${otherProfile?.avatar_color || 'sage'}`}>
                          {otherProfile ? getInitials(otherProfile.full_name) : '?'}
                        </div>
                        <div>
                          <strong>{otherProfile?.full_name || 'Paciente'}</strong>
                          <span>Abrir conversa</span>
                        </div>
                        <ArrowRight size={16} />
                      </button>
                    );
                  })
                ) : (
                  <p className="empty-text">Nenhuma conversa ainda.</p>
                )}
              </div>
            </>
          )}

          {activeTab === 'appointments' && (
            <div className="appointments-section">
              <span className="section-kicker">consultas</span>
              <h2>Consultas</h2>
              {apptLoading && <p>Carregando...</p>}
              {!apptLoading && appointments.length === 0 && (
                <div className="empty-state"><CalendarDays size={28} /><h3>Sem consultas</h3><p>Quando pacientes agendarem, aparecerão aqui.</p></div>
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
                        <strong>{appt.patient_profile?.full_name || 'Paciente'}</strong>
                        <span>{appt.modality === 'online' ? 'Online' : 'Presencial'} · {appt.duration_minutes} min</span>
                      </div>
                      <span className={`appt-status ${appt.status}`}>{appt.status}</span>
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
                        <strong>{appt.patient_profile?.full_name || 'Paciente'}</strong>
                        <span>{appt.modality === 'online' ? 'Online' : 'Presencial'}</span>
                      </div>
                      <span className={`appt-status ${appt.status}`}>{appt.status === 'completed' ? 'Realizada' : appt.status}</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {activeTab === 'patients' && (
            <div className="appointments-section">
              <span className="section-kicker">pacientes vinculados</span>
              <h2>Pacientes</h2>
              {linkedPatients.length === 0 && (
                <div className="empty-state"><Users size={28} /><h3>Sem pacientes vinculados</h3><p>Quando você atender pacientes, eles aparecerão aqui.</p></div>
              )}
              {linkedPatients.map((patient) => (
                <button key={patient.id} className="conv-item" onClick={() => { setSelectedPatient(patient); setActiveTab('records'); }}>
                  <div className={`profile-avatar mini-avatar ${patient.avatar_color}`}>{getInitials(patient.full_name)}</div>
                  <div>
                    <strong>{patient.full_name}</strong>
                    <span>Ver prontuário</span>
                  </div>
                  <ArrowRight size={16} />
                </button>
              ))}
            </div>
          )}

          {activeTab === 'records' && (
            <div className="appointments-section">
              <span className="section-kicker">prontuário eletrônico</span>
              <h2>Prontuário</h2>
              {!selectedPatient && (
                <div className="empty-state"><FileText size={28} /><h3>Selecione um paciente</h3><p>Escolha um paciente em "Pacientes" para ver ou registrar evoluções.</p></div>
              )}
              {selectedPatient && (
                <>
                  <div className="selected-patient-bar">
                    <div className={`profile-avatar mini-avatar ${selectedPatient.avatar_color}`}>{getInitials(selectedPatient.full_name)}</div>
                    <div>
                      <strong>{selectedPatient.full_name}</strong>
                      <span>Paciente</span>
                    </div>
                    <button className="icon-button" onClick={() => setSelectedPatient(null)}><X size={16} /></button>
                  </div>

                  <div className="record-form">
                    <h3>Nova evolução</h3>
                    <label className="modal-label">Data da sessão
                      <input type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} />
                    </label>
                    <textarea
                      className="journal-textarea"
                      value={evolution}
                      onChange={(e) => setEvolution(e.target.value)}
                      placeholder="Registre a evolução da sessão..."
                    />
                    <button className="button button-dark small" disabled={!evolution.trim()} onClick={handleAddRecord}>
                      <Plus size={15} /> Adicionar evolução
                    </button>
                  </div>

                  <div className="records-list">
                    <h3>Evoluções registradas</h3>
                    {recordsLoading && <p>Carregando...</p>}
                    {!recordsLoading && records.length === 0 && <p className="empty-text">Nenhuma evolução registrada.</p>}
                    {records.map((record) => (
                      <div key={record.id} className="record-item">
                        <div className="record-header">
                          <strong>{new Date(record.session_date).toLocaleDateString('pt-BR')}</strong>
                          <span>{new Date(record.created_at).toLocaleDateString('pt-BR')}</span>
                        </div>
                        <p>{record.evolution}</p>
                      </div>
                    ))}
                  </div>

                  <div className="privacy-reminder">
                    <ShieldCheck size={18} />
                    <div>
                      <strong>Prontuário profissional.</strong>
                      <span>Este registro é separado do Diário Pessoal do paciente e só é acessível a você.</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'messages' && (
            <div className="conversations-section">
              <span className="section-kicker">conversas com pacientes</span>
              <h2>Conversas</h2>
              {convLoading && <p>Carregando...</p>}
              {!convLoading && conversations.length === 0 && (
                <div className="empty-state"><MessageCircle size={28} /><h3>Sem conversas</h3><p>Quando pacientes iniciarem conversas, aparecerão aqui.</p></div>
              )}
              {conversations.map((conv) => {
                const otherProfile = conv.patient_profile;
                return (
                  <button key={conv.id} className="conv-item" onClick={() => onOpenChat(conv)}>
                    <div className={`profile-avatar mini-avatar ${otherProfile?.avatar_color || 'sage'}`}>
                      {otherProfile ? getInitials(otherProfile.full_name) : '?'}
                    </div>
                    <div>
                      <strong>{otherProfile?.full_name || 'Paciente'}</strong>
                      <span>Abrir conversa</span>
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
