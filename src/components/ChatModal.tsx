import { useState } from 'react';
import { ArrowRight, LockKeyhole, X } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useMessages } from '@/hooks/useData';
import type { Conversation } from '@/lib/supabase';
import { getInitials } from '@/lib/supabase';

type ChatModalProps = {
  conversation: Conversation;
  onClose: () => void;
};

export function ChatModal({ conversation, onClose }: ChatModalProps) {
  const { profile } = useAuth();
  const { messages, loading, sendMessage } = useMessages(conversation.id);
  const [input, setInput] = useState('');

  if (!profile) return null;

  const otherProfile = profile.role === 'patient'
    ? conversation.professional_profile
    : conversation.patient_profile;

  const handleSend = async () => {
    if (!input.trim()) return;
    const { error } = await sendMessage(conversation.id, profile.id, input);
    if (!error) setInput('');
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal wide" onMouseDown={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><X size={18} /></button>
        <div className="chat-header">
          <div className={`profile-avatar mini-avatar ${otherProfile?.avatar_color || 'sage'}`}>
            {otherProfile ? getInitials(otherProfile.full_name) : '?'}
          </div>
          <div>
            <strong>{otherProfile?.full_name || 'Contato'}</strong>
            <span><span className="status-dot" /> conversa privada</span>
          </div>
        </div>
        <div className="chat-body">
          {loading && <p style={{ color: '#89938f', fontSize: '11px' }}>Carregando mensagens...</p>}
          {!loading && messages.length === 0 && (
            <p style={{ color: '#89938f', fontSize: '11px', textAlign: 'center' }}>Nenhuma mensagem ainda. Diga olá.</p>
          )}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={msg.sender_id === profile.id ? 'chat-bubble sent' : 'chat-bubble received'}
            >
              {msg.content}
              <small>
                {new Date(msg.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                {' · '}
                {msg.sender_id === profile.id ? (msg.read_at ? 'lida' : 'enviada') : 'recebida'}
              </small>
            </div>
          ))}
        </div>
        <div className="chat-compose">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escreva uma mensagem..."
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button disabled={!input.trim()} onClick={handleSend}><ArrowRight size={17} /></button>
        </div>
        <p className="chat-note"><LockKeyhole size={13} /> Conversa privada. Somente você e a outra pessoa podem ver estas mensagens.</p>
      </div>
    </div>
  );
}
