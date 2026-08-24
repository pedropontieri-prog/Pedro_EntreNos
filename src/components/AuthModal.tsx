import { useState } from 'react';
import { ArrowRight, Check, Heart, LockKeyhole, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '@/lib/auth';

type AuthModalProps = {
  onClose: () => void;
  onSuccess: () => void;
};

export function AuthModal({ onClose, onSuccess }: AuthModalProps) {
  const { signIn, signUpPatient, signUpProfessional } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup-patient' | 'signup-professional' | 'verify-email'>('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');

  // login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // patient signup fields
  const [pName, setPName] = useState('');
  const [pEmail, setPEmail] = useState('');
  const [pPassword, setPPassword] = useState('');
  const [pConfirm, setPConfirm] = useState('');
  const [pTerms, setPTerms] = useState(false);
  const [pPrivacy, setPPrivacy] = useState(false);

  // professional signup fields
  const [proName, setProName] = useState('');
  const [proEmail, setProEmail] = useState('');
  const [proPassword, setProPassword] = useState('');
  const [proCrp, setProCrp] = useState('');
  const [proCrpRegion, setProCrpRegion] = useState('');
  const [proCity, setProCity] = useState('');
  const [proSpecialties, setProSpecialties] = useState('');
  const [proApproaches, setProApproaches] = useState('');
  const [proModalities, setProModalities] = useState('');
  const [proBio, setProBio] = useState('');
  const [proEducation, setProEducation] = useState('');
  const [proTerms, setProTerms] = useState(false);
  const [proPrivacy, setProPrivacy] = useState(false);

  const handleLogin = async () => {
    setError('');
    setLoading(true);
    const { error } = await signIn(loginEmail, loginPassword);
    setLoading(false);
    if (error) {
      setError(error);
      return;
    }
    onSuccess();
  };

  const handlePatientSignup = async () => {
    setError('');
    if (pPassword !== pConfirm) {
      setError('As senhas não coincidem.');
      return;
    }
    if (!pTerms || !pPrivacy) {
      setError('Você precisa aceitar os Termos de Uso e a Política de Privacidade.');
      return;
    }
    setLoading(true);
    const { error } = await signUpPatient(pName, pEmail, pPassword);
    setLoading(false);
    if (error) {
      setError(error);
      return;
    }
    setPendingEmail(pEmail);
    setMode('verify-email');
  };

  const handleProfessionalSignup = async () => {
    setError('');
    if (!proTerms || !proPrivacy) {
      setError('Você precisa aceitar os Termos de Uso e a Política de Privacidade.');
      return;
    }
    setLoading(true);
    const { error } = await signUpProfessional({
      fullName: proName,
      email: proEmail,
      password: proPassword,
      crp: proCrp,
      crpRegion: proCrpRegion,
      specialties: proSpecialties.split(',').map((s) => s.trim()).filter(Boolean),
      approaches: proApproaches.split(',').map((s) => s.trim()).filter(Boolean),
      modalities: proModalities.split(',').map((s) => s.trim()).filter(Boolean),
      city: proCity,
      bio: proBio,
      education: proEducation,
    });
    setLoading(false);
    if (error) {
      setError(error);
      return;
    }
    setPendingEmail(proEmail);
    setMode('verify-email');
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" style={{ width: 'min(520px, 100%)' }} onMouseDown={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><X size={18} /></button>

        {mode === 'login' && (
          <>
            <div className="login-mark"><Heart size={19} fill="currentColor" /></div>
            <span className="section-kicker">seu espaço EntreNós</span>
            <h2>Que bom<br /><em>ver você.</em></h2>
            <p className="modal-intro">Entre para acompanhar suas consultas, conversas e seu diário pessoal.</p>
            {error && <div className="auth-error">{error}</div>}
            <label className="modal-label">Seu e-mail
              <input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="voce@email.com" />
            </label>
            <label className="modal-label">Senha
              <input type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="••••••••" onKeyDown={(e) => e.key === 'Enter' && handleLogin()} />
            </label>
            <button className="button button-dark modal-button" disabled={loading} onClick={handleLogin}>
              {loading ? 'Entrando...' : 'Entrar'} <ArrowRight size={16} />
            </button>
            <div className="auth-divider-row">
              <span>Não tem conta ainda?</span>
            </div>
            <div className="auth-mode-buttons">
              <button className="button button-outline" onClick={() => setMode('signup-patient')}>Criar conta de paciente</button>
              <button className="button button-outline" onClick={() => setMode('signup-professional')}>Sou psicólogo</button>
            </div>
            <p className="login-privacy"><LockKeyhole size={13} /> Seus dados são tratados com privacidade.</p>
          </>
        )}

        {mode === 'signup-patient' && (
          <>
            <span className="section-kicker">criar conta · paciente</span>
            <h2>Comece com<br /><em>calma e cuidado.</em></h2>
            <p className="modal-intro">Seu cadastro é simples. Pedimos apenas o necessário.</p>
            {error && <div className="auth-error">{error}</div>}
            <label className="modal-label">Nome ou nome de exibição
              <input value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Como gostaria de ser chamado(a)" />
            </label>
            <label className="modal-label">E-mail
              <input type="email" value={pEmail} onChange={(e) => setPEmail(e.target.value)} placeholder="voce@email.com" />
            </label>
            <div className="auth-two-col">
              <label className="modal-label">Senha
                <input type="password" value={pPassword} onChange={(e) => setPPassword(e.target.value)} placeholder="••••••••" />
              </label>
              <label className="modal-label">Confirmar senha
                <input type="password" value={pConfirm} onChange={(e) => setPConfirm(e.target.value)} placeholder="•••••••••" />
              </label>
            </div>
            <label className="auth-check">
              <input type="checkbox" checked={pTerms} onChange={(e) => setPTerms(e.target.checked)} />
              <span>Aceito os <strong>Termos de Uso</strong></span>
            </label>
            <label className="auth-check">
              <input type="checkbox" checked={pPrivacy} onChange={(e) => setPPrivacy(e.target.checked)} />
              <span>Aceito a <strong>Política de Privacidade</strong></span>
            </label>
            <button className="button button-dark modal-button" disabled={loading} onClick={handlePatientSignup}>
              {loading ? 'Criando conta...' : 'Criar conta'} <ArrowRight size={16} />
            </button>
            <button className="modal-secondary" onClick={() => setMode('login')}>Voltar para entrar</button>
          </>
        )}

        {mode === 'signup-professional' && (
          <>
            <span className="section-kicker">cadastro · profissional</span>
            <h2>Cadastre-se como<br /><em>psicólogo.</em></h2>
            <p className="modal-intro">Após a verificação do e-mail, seu cadastro passa por análise antes de ficar visível.</p>
            {error && <div className="auth-error">{error}</div>}
            <label className="modal-label">Nome completo
              <input value={proName} onChange={(e) => setProName(e.target.value)} placeholder="Seu nome completo" />
            </label>
            <div className="auth-two-col">
              <label className="modal-label">E-mail
                <input type="email" value={proEmail} onChange={(e) => setProEmail(e.target.value)} placeholder="voce@email.com" />
              </label>
              <label className="modal-label">Senha
                <input type="password" value={proPassword} onChange={(e) => setProPassword(e.target.value)} placeholder="••••••••" />
              </label>
            </div>
            <div className="auth-two-col">
              <label className="modal-label">CRP
                <input value={proCrp} onChange={(e) => setProCrp(e.target.value)} placeholder="00/000000" />
              </label>
              <label className="modal-label">Região do CRP
                <input value={proCrpRegion} onChange={(e) => setProCrpRegion(e.target.value)} placeholder="Ex: 06" />
              </label>
            </div>
            <label className="modal-label">Cidade / Região
              <input value={proCity} onChange={(e) => setProCity(e.target.value)} placeholder="São Paulo, SP" />
            </label>
            <label className="modal-label">Especialidades (separadas por vírgula)
              <input value={proSpecialties} onChange={(e) => setProSpecialties(e.target.value)} placeholder="Ansiedade, TCC, Autoestima" />
            </label>
            <label className="modal-label">Abordagens (separadas por vírgula)
              <input value={proApproaches} onChange={(e) => setProApproaches(e.target.value)} placeholder="TCC, Psicanálise" />
            </label>
            <label className="modal-label">Modalidades (separadas por vírgula: Online, Presencial)
              <input value={proModalities} onChange={(e) => setProModalities(e.target.value)} placeholder="Online, Presencial" />
            </label>
            <label className="modal-label">Formação
              <input value={proEducation} onChange={(e) => setProEducation(e.target.value)} placeholder="Graduação em Psicologia, especializações..." />
            </label>
            <label className="modal-label">Apresentação profissional
              <textarea value={proBio} onChange={(e) => setProBio(e.target.value)} placeholder="Como você descreveria sua prática?" className="journal-textarea" style={{ minHeight: '100px' }} />
            </label>
            <label className="auth-check">
              <input type="checkbox" checked={proTerms} onChange={(e) => setProTerms(e.target.checked)} />
              <span>Aceito os <strong>Termos de Uso</strong></span>
            </label>
            <label className="auth-check">
              <input type="checkbox" checked={proPrivacy} onChange={(e) => setProPrivacy(e.target.checked)} />
              <span>Aceito a <strong>Política de Privacidade</strong></span>
            </label>
            <button className="button button-dark modal-button" disabled={loading} onClick={handleProfessionalSignup}>
              {loading ? 'Criando conta...' : 'Enviar cadastro'} <ArrowRight size={16} />
            </button>
            <button className="modal-secondary" onClick={() => setMode('login')}>Voltar para entrar</button>
          </>
        )}

        {mode === 'verify-email' && (
          <>
            <div className="login-mark" style={{ background: '#e3f0e6', color: '#5f8e77' }}><ShieldCheck size={19} /></div>
            <span className="section-kicker">verifique seu e-mail</span>
            <h2>Quase lá.<br /><em>Confirme seu e-mail.</em></h2>
            <p className="modal-intro">
              Enviamos um link de confirmação para <strong>{pendingEmail}</strong>.
              Clique no link para ativar sua conta.
            </p>
            <div className="verify-steps">
              <div className="verify-step"><Check size={16} /> Conta criada com sucesso</div>
              <div className="verify-step"><span className="verify-pending" /> Aguardando confirmação do e-mail</div>
              <div className="verify-step disabled"><span className="verify-pending" /> Acesso liberado após verificação</div>
            </div>
            <button className="button button-outline modal-button" onClick={() => setMode('login')}>
              Já verifiquei — entrar
            </button>
            <button className="modal-secondary" onClick={() => setMode('login')}>Reenviar e-mail</button>
            <p className="login-privacy"><LockKeyhole size={13} /> Você só acessa sua conta após clicar no link enviado.</p>
          </>
        )}
      </div>
    </div>
  );
}
