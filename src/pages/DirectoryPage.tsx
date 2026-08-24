import { useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, LockKeyhole, Monitor, Search, ShieldCheck, Users } from 'lucide-react';
import { useProfessionals, useSpecialties } from '@/hooks/useData';
import type { ProfessionalWithProfile } from '@/lib/supabase';
import { getInitials } from '@/lib/supabase';

type DirectoryPageProps = {
  onOpenProfessional: (person: ProfessionalWithProfile) => void;
  onOpenTriage: () => void;
};

export function DirectoryPage({ onOpenProfessional, onOpenTriage }: DirectoryPageProps) {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('Todos');
  const { professionals, loading } = useProfessionals({ search, mode: filterMode });
  const { specialties } = useSpecialties();

  return (
    <main className="directory-page section-wrap">
      <div className="breadcrumb">Início <span>/</span> Encontrar psicólogo</div>
      <div className="directory-header">
        <div>
          <span className="section-kicker">um encontro possível</span>
          <h1>Encontre seu<br /><em>psicólogo.</em></h1>
          <p>Conheça profissionais verificados e escolha com calma quem pode acompanhar você.</p>
        </div>
        <div className="directory-side-note">
          <LockKeyhole size={18} />
          <span>Você pode conhecer os perfis sem criar uma conta.</span>
        </div>
      </div>

      <div className="directory-toolbar">
        <div className="directory-search">
          <Search size={18} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Busque por nome, cidade ou especialidade" />
        </div>
        <div className="filter-buttons">
          <button className={filterMode === 'Todos' ? 'active' : ''} onClick={() => setFilterMode('Todos')}>Todos</button>
          <button className={filterMode === 'Online' ? 'active' : ''} onClick={() => setFilterMode('Online')}><Monitor size={15} /> Online</button>
          <button className={filterMode === 'Presencial' ? 'active' : ''} onClick={() => setFilterMode('Presencial')}><Users size={15} /> Presencial</button>
        </div>
        <button className="filter-more"><ChevronDown size={16} /> Filtros</button>
      </div>

      <div className="directory-meta">
        <span><strong>{professionals.length}</strong> profissionais encontrados</span>
        <span>Ordenar por <button>disponibilidade <ChevronDown size={14} /></button></span>
      </div>

      {loading && <div className="empty-state"><p>Carregando profissionais...</p></div>}

      {!loading && professionals.length > 0 && (
        <div className="professional-grid">
          {professionals.map((person) => (
            <ProfessionalCard key={person.id} person={person} onOpen={() => onOpenProfessional(person)} />
          ))}
        </div>
      )}

      {!loading && professionals.length === 0 && (
        <div className="empty-state">
          <Search size={30} />
          <h3>Ainda não encontramos profissionais nesta região.</h3>
          <p>Tente buscar por outro nome, cidade ou especialidade, ou ajuste os filtros.</p>
          <button className="button button-outline" onClick={() => { setSearch(''); setFilterMode('Todos'); }}>
            Alterar filtros <ArrowRight size={15} />
          </button>
        </div>
      )}

      <div className="directory-disclaimer">
        <ShieldCheck size={19} />
        <span>As informações profissionais são apresentadas de forma transparente. A escolha do profissional e da modalidade deve considerar as necessidades de cada pessoa.</span>
      </div>

      {specialties.length > 0 && (
        <div className="specialty-section-directory">
          <span className="section-kicker">explore por tema</span>
          <h2>Especialidades</h2>
          <div className="specialty-cloud">
            {specialties.map((spec) => (
              <button key={spec.id} className="specialty-pill" onClick={() => setSearch(spec.name)}>
                {spec.name} <ArrowUpRight size={13} />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="directory-cta-triage">
        <div>
          <span className="section-kicker">ainda em dúvida?</span>
          <h3>Faça uma triagem privada</h3>
          <p>Responda algumas perguntas e encontre profissionais compatíveis, sem diagnóstico.</p>
        </div>
        <button className="button button-coral" onClick={onOpenTriage}>Iniciar triagem <ArrowRight size={16} /></button>
      </div>
    </main>
  );
}

function ProfessionalCard({ person, onOpen }: { person: ProfessionalWithProfile; onOpen: () => void }) {
  const profile = person.profile;
  if (!profile) return null;
  const initials = getInitials(profile.full_name);

  return (
    <article className="professional-card">
      <div className="professional-card-top">
        <div className={`profile-avatar ${profile.avatar_color}`}>{initials}</div>
        <button className="icon-button"><Heart /></button>
      </div>
      <div className="professional-info">
        <h3>{profile.full_name}</h3>
        <p className="crp">{person.crp} · CRP {person.crp_region}</p>
        <p className="bio">{person.bio || person.presentation || 'Profissional qualificado para atendimento psicológico.'}</p>
        <div className="tag-list">
          {person.specialties?.map((item) => <span key={item}>{item}</span>)}
        </div>
        <div className="profile-details">
          <span><span className="pin-icon">⌖</span> {person.city}</span>
          <span><Monitor size={14} /> {person.modalities?.join(' · ')}</span>
        </div>
      </div>
      <div className="card-actions">
        <button className="button button-outline" onClick={onOpen}>Ver perfil</button>
        <button className="button button-dark" onClick={onOpen}>Agendar</button>
      </div>
    </article>
  );
}

import { Heart } from 'lucide-react';
