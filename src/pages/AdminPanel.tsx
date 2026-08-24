import { useState } from 'react';
import { Check, Clock3, FileText, Home, ShieldCheck, Users, X } from 'lucide-react';
import { useAllProfessionalsAdmin, useAllProfiles } from '@/hooks/useData';
import { getInitials } from '@/lib/supabase';

type AdminPanelProps = {
  onSignOut: () => void;
};

export function AdminPanel({ onSignOut }: AdminPanelProps) {
  const { professionals, loading, updateStatus } = useAllProfessionalsAdmin();
  const { profiles } = useAllProfiles();
  const [activeTab, setActiveTab] = useState<'professionals' | 'users' | 'content'>('professionals');

  const statusLabels: Record<string, string> = {
    pending: 'Pendente',
    under_review: 'Em análise',
    verified: 'Verificado',
    active: 'Ativo',
    rejected: 'Rejeitado',
  };

  const statusColors: Record<string, string> = {
    pending: 'status-pending',
    under_review: 'status-review',
    verified: 'status-verified',
    active: 'status-active',
    rejected: 'status-rejected',
  };

  return (
    <main className="patient-page section-wrap">
      <div className="patient-welcome">
        <div>
          <span className="section-kicker">painel administrativo</span>
          <h1>Administração</h1>
          <p>Gerencie profissionais, usuários e conteúdo da plataforma.</p>
        </div>
        <button className="notification-button" onClick={onSignOut} title="Sair"><ShieldCheck size={19} /></button>
      </div>

      <div className="patient-layout">
        <aside className="patient-nav">
          <div className="patient-nav-profile">
            <div className="profile-avatar small-avatar sage">AD</div>
            <div>
              <strong>Administrador</strong>
              <span>Painel</span>
            </div>
          </div>
          <nav>
            <button className={activeTab === 'professionals' ? 'selected' : ''} onClick={() => setActiveTab('professionals')}><ShieldCheck size={17} /> Profissionais</button>
            <button className={activeTab === 'users' ? 'selected' : ''} onClick={() => setActiveTab('users')}><Users size={17} /> Usuários</button>
            <button className={activeTab === 'content' ? 'selected' : ''} onClick={() => setActiveTab('content')}><FileText size={17} /> Conteúdo</button>
          </nav>
          <div className="patient-nav-bottom">
            <button><ShieldCheck size={16} /> Privacidade</button>
          </div>
        </aside>

        <div className="patient-content">
          {activeTab === 'professionals' && (
            <div className="appointments-section">
              <span className="section-kicker">verificação de profissionais</span>
              <h2>Profissionais cadastrados</h2>
              <p className="admin-subtitle">Revise CRPs e aprove profissionais para que fiquem visíveis publicamente.</p>

              {loading && <p>Carregando...</p>}
              {!loading && professionals.length === 0 && (
                <div className="empty-state"><ShieldCheck size={28} /><h3>Nenhum profissional cadastrado</h3><p>Quando psicólogos se cadastrarem, aparecerão aqui para análise.</p></div>
              )}

              {!loading && professionals.map((prof) => (
                <div key={prof.id} className="admin-prof-card">
                  <div className="admin-prof-info">
                    <div className={`profile-avatar mini-avatar ${prof.profile?.avatar_color || 'sage'}`}>
                      {prof.profile ? getInitials(prof.profile.full_name) : '?'}
                    </div>
                    <div className="admin-prof-details">
                      <strong>{prof.profile?.full_name || 'Sem nome'}</strong>
                      <span>{prof.crp} · CRP {prof.crp_region} · {prof.city}</span>
                      <div className="admin-prof-tags">
                        {prof.specialties?.map((s) => <span key={s}>{s}</span>)}
                      </div>
                    </div>
                  </div>
                  <div className="admin-prof-actions">
                    <span className={`admin-status ${statusColors[prof.status]}`}>{statusLabels[prof.status]}</span>
                    <div className="admin-action-buttons">
                      {prof.status !== 'active' && (
                        <button className="button button-coral small" onClick={() => updateStatus(prof.id, 'active')}>
                          <Check size={15} /> Aprovar
                        </button>
                      )}
                      {prof.status === 'pending' && (
                        <button className="button button-outline small" onClick={() => updateStatus(prof.id, 'under_review')}>
                          <Clock3 size={15} /> Em análise
                        </button>
                      )}
                      {prof.status !== 'rejected' && prof.status !== 'active' && (
                        <button className="button button-outline small" onClick={() => updateStatus(prof.id, 'rejected')}>
                          <X size={15} /> Rejeitar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'users' && (
            <div className="appointments-section">
              <span className="section-kicker">usuários cadastrados</span>
              <h2>Usuários</h2>
              {profiles.length === 0 && <p>Nenhum usuário cadastrado.</p>}
              <div className="admin-users-table">
                {profiles.map((p) => (
                  <div key={p.id} className="admin-user-row">
                    <div className={`profile-avatar mini-avatar ${p.avatar_color}`}>{getInitials(p.full_name)}</div>
                    <div>
                      <strong>{p.full_name}</strong>
                      <span>{p.email}</span>
                    </div>
                    <span className={`role-badge role-${p.role}`}>{p.role === 'patient' ? 'Paciente' : p.role === 'professional' ? 'Profissional' : 'Admin'}</span>
                    <span className="user-date">{new Date(p.created_at).toLocaleDateString('pt-BR')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'content' && (
            <div className="appointments-section">
              <span className="section-kicker">conteúdo e configurações</span>
              <h2>Conteúdo</h2>
              <p className="admin-subtitle">Gerencie artigos, especialidades e configurações da plataforma.</p>
              <div className="admin-content-grid">
                <div className="admin-content-card">
                  <FileText size={24} />
                  <h3>Artigos</h3>
                  <p>Criar e gerenciar artigos educativos.</p>
                </div>
                <div className="admin-content-card">
                  <ShieldCheck size={24} />
                  <h3>Especialidades</h3>
                  <p>Gerenciar catálogo de especialidades.</p>
                </div>
                <div className="admin-content-card">
                  <Users size={24} />
                  <h3>Configurações</h3>
                  <p>Telefone, e-mail e políticas de contato.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
