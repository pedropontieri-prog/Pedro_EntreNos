import { useState } from 'react';
import { ArrowRight, Monitor, ShieldCheck, Users, X } from 'lucide-react';

type TriageModalProps = {
  onClose: () => void;
  onGoToDirectory: () => void;
};

export function TriageModal({ onClose, onGoToDirectory }: TriageModalProps) {
  const [step, setStep] = useState(1);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><X size={18} /></button>
        <div className="modal-progress">
          <span className="active" />
          <span className={step > 1 ? 'active' : ''} />
          <span className={step > 2 ? 'active' : ''} />
        </div>

        {step === 1 && (
          <>
            <span className="section-kicker">triagem privada · 1 de 3</span>
            <h2>Vamos começar pelo<br /><em>que você sente.</em></h2>
            <p className="modal-intro">Você pode responder usando apenas um apelido. Não pedimos dados desnecessários.</p>
            <label className="modal-label">Como gostaria de ser chamado(a)?
              <input placeholder="Seu primeiro nome ou apelido" autoFocus />
            </label>
            <button className="button button-dark modal-button" onClick={() => setStep(2)}>Continuar <ArrowRight size={16} /></button>
          </>
        )}

        {step === 2 && (
          <>
            <span className="section-kicker">triagem privada · 2 de 3</span>
            <h2>O que trouxe você<br /><em>até aqui?</em></h2>
            <div className="choice-grid">
              {['Ansiedade ou preocupação', 'Humor ou desânimo', 'Relacionamentos', 'Autoconhecimento', 'Estresse e rotina', 'Outro motivo'].map((choice) => (
                <button key={choice} onClick={() => setStep(3)}>{choice}<ArrowRight size={15} /></button>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <span className="section-kicker">triagem privada · 3 de 3</span>
            <h2>Que tipo de encontro<br /><em>combina com você?</em></h2>
            <div className="choice-grid two">
              <button onClick={onGoToDirectory}><Monitor size={18} /><strong>Online</strong><span>De onde estiver</span></button>
              <button onClick={onGoToDirectory}><Users size={18} /><strong>Presencial</strong><span>Na minha região</span></button>
            </div>
            <p className="modal-disclaimer"><ShieldCheck size={15} /> A triagem não constitui diagnóstico psicológico ou médico e não substitui uma avaliação profissional.</p>
          </>
        )}
      </div>
    </div>
  );
}
