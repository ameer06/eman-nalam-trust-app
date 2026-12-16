import React, { useMemo, useState } from 'react';
import { Bot, Send, ShieldAlert, Sparkles, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAdmin } from '../context/AdminContext';
import {
  generateSimulatedAdminReply,
  getSuggestedQuestions,
} from '../services/aiAssistant';

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'admin';
  text: string;
  sourceLabel?: string;
  isGuardrailRefusal?: boolean;
}

export const AiAssistantPage: React.FC = () => {
  const { t } = useTranslation();
  const {
    language,
    members,
    subscriptions,
    funds,
    donations,
    welfare,
    events,
  } = useAdmin();

  const suggestions = useMemo(() => getSuggestedQuestions(language), [language]);

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text:
        language === 'ta'
          ? 'அஸ்ஸலாமு அலைக்கும். நான் EMAN NALAM சிமுலேட்டட் AI அறக்கட்டளை உதவியாளர். உறுப்பினர்கள், நன்கொடைகள், சந்தாக்கள், நலத்திட்ட விண்ணப்பங்கள் மற்றும் நிகழ்வுகள் பற்றிய படிக்க-மட்டும் கேள்விகளைக் கேளுங்கள்.'
          : 'Assalamu Alaikum. I am the simulated EMAN NALAM AI Trust Assistant. Ask read-only questions about prototype members, monthly donations, pending welfare cases, overdue subscriptions, or upcoming events.',
      sourceLabel:
        language === 'ta'
          ? 'மாதிரி தரவு • படிக்க-மட்டும்'
          : 'Simulated • Sample Data',
    },
  ]);

  const submitQuery = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `admin-${Date.now()}`,
      sender: 'admin',
      text: trimmed,
    };

    const reply = generateSimulatedAdminReply(
      trimmed,
      { members, subscriptions, funds, donations, welfare, events },
      language
    );

    const assistantMsg: ChatMessage = {
      id: reply.id,
      sender: 'assistant',
      text: reply.answer,
      sourceLabel: reply.sourceLabel,
      isGuardrailRefusal: reply.isGuardrailRefusal,
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitQuery(input);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Simulated AI & Read-Only Guardrail Banner */}
      <div
        className="card"
        style={{
          borderLeft: '4px solid var(--gold-500, #c89d28)',
          background: 'linear-gradient(135deg, #f8fcf9 0%, #fffdf5 100%)',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', maxWidth: 780 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: '#e6f4ec',
              color: '#0b6b3a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Sparkles size={20} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '1rem', color: '#0b4225' }}>
                {t('assistant.title')}
              </strong>
              <span className="badge badge-warning">{t('assistant.simulatedBadge')}</span>
              <span className="badge badge-info">{t('assistant.readOnlyBadge')}</span>
            </div>
            <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem', color: '#42594d', lineHeight: 1.45 }}>
              {t('assistant.disclaimer')}
            </p>
          </div>
        </div>
      </div>

      {/* Suggested Sample Queries */}
      <div className="card">
        <div className="section-header" style={{ marginBottom: '0.65rem' }}>
          <h3 style={{ margin: 0, fontSize: '0.95rem' }}>{t('assistant.suggestedTitle')}</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {suggestions.map((q) => {
            const isGuardrailPrompt =
              q.toLowerCase().includes('approve') || q.includes('அங்கீகரிக்க');
            return (
              <button
                key={q}
                type="button"
                className={isGuardrailPrompt ? 'btn' : 'btn btn-gold'}
                style={{
                  fontSize: '0.82rem',
                  padding: '0.45rem 0.75rem',
                  border: isGuardrailPrompt ? '1px dashed #b45309' : undefined,
                  color: isGuardrailPrompt ? '#92400e' : undefined,
                  background: isGuardrailPrompt ? '#fffbeb' : undefined,
                }}
                onClick={() => submitQuery(q)}
              >
                {q}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Transcript */}
      <div
        className="card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem',
          minHeight: 340,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            maxHeight: 420,
            overflowY: 'auto',
            paddingRight: '0.25rem',
          }}
        >
          {messages.map((msg) => {
            const isAdmin = msg.sender === 'admin';
            return (
              <div
                key={msg.id}
                style={{
                  alignSelf: isAdmin ? 'flex-end' : 'flex-start',
                  maxWidth: '82%',
                  background: isAdmin
                    ? '#0b6b3a'
                    : msg.isGuardrailRefusal
                    ? '#fff7ed'
                    : '#f4f8f5',
                  color: isAdmin ? '#ffffff' : '#163022',
                  border: isAdmin
                    ? 'none'
                    : msg.isGuardrailRefusal
                    ? '1px solid #fdba74'
                    : '1px solid #d9e7de',
                  borderRadius: 12,
                  padding: '0.75rem 0.95rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    marginBottom: '0.35rem',
                    fontSize: '0.76rem',
                    opacity: isAdmin ? 0.9 : 1,
                    flexWrap: 'wrap',
                  }}
                >
                  {isAdmin ? (
                    <User size={13} />
                  ) : msg.isGuardrailRefusal ? (
                    <ShieldAlert size={14} color="#c2410c" />
                  ) : (
                    <Bot size={14} color="#0b6b3a" />
                  )}
                  <strong style={{ color: isAdmin ? '#fff' : '#0b4225' }}>
                    {isAdmin ? t('assistant.adminSender') : t('assistant.assistantSender')}
                  </strong>
                  {msg.sourceLabel ? (
                    <span
                      className={
                        msg.isGuardrailRefusal ? 'badge badge-danger' : 'badge badge-success'
                      }
                      style={{ fontSize: '0.7rem' }}
                    >
                      {msg.sourceLabel}
                    </span>
                  ) : null}
                </div>
                <div style={{ fontSize: '0.9rem', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                  {msg.text}
                </div>
              </div>
            );
          })}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleFormSubmit}
          style={{
            display: 'flex',
            gap: '0.6rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid #e4ece6',
          }}
        >
          <input
            type="text"
            className="input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('assistant.inputPlaceholder')}
            aria-label={t('assistant.inputPlaceholder')}
            style={{ flex: 1 }}
          />
          <button type="submit" className="btn btn-primary" disabled={!input.trim()}>
            <Send size={15} />
            <span>{t('assistant.send')}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
