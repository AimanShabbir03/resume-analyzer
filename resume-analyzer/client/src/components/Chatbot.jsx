import { useEffect, useRef, useState } from 'react';
import { Send, Trash2, Bot, User, AlertTriangle, Loader2 } from 'lucide-react';
import { sendChat } from '../services/api.js';

const SUGGESTIONS = [
  'How can I improve my professional summary?',
  'Which important resume sections are missing?',
  'Which skills should I highlight for this job?',
  'How can I improve my ATS keyword matching?',
  'How can I make my project descriptions stronger?',
];

export default function Chatbot({ resumeText, jobDescription, aiConfigured, providerName, compact = false }) {
  const [messages, setMessages] = useState([]); // { role, content, error? }
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;

    // Only real conversation turns go to the AI; error bubbles are display-only.
    const history = [...messages.filter((m) => !m.error), { role: 'user', content }];
    setMessages((m) => [...m, { role: 'user', content }]);
    setInput('');
    setLoading(true);
    try {
      const { reply } = await sendChat(history.map(({ role, content: c }) => ({ role, content: c })), resumeText || '', jobDescription || '');
      setMessages((m) => [...m, { role: 'assistant', content: reply }]);
    } catch (err) {
      setMessages((m) => [...m, { role: 'assistant', content: err.message || 'The AI assistant is unavailable right now.', error: true }]);
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <section className={`card chat ${compact ? 'compact' : ''}`} aria-labelledby="chat-title">
      <div className="card-head">
        <div>
          <h2 id="chat-title" className="with-icon"><Bot size={18} aria-hidden="true" /> AI Resume Assistant</h2>
          <p className="muted small">
            {resumeText ? 'Using your uploaded resume' : 'No resume uploaded - answers will be general'}
            {jobDescription.trim() ? ' and the job description you pasted.' : '.'} Messages are sent to {providerName || 'the AI provider'}.
          </p>
        </div>
        <button className="btn btn-ghost" onClick={() => setMessages([])} disabled={!messages.length || loading}>
          <Trash2 size={16} aria-hidden="true" /> Clear chat
        </button>
      </div>

      {!aiConfigured && (
        <p className="notice warn small"><AlertTriangle size={15} aria-hidden="true" /> The AI service is not configured on the server. Add AI_API_KEY to server/.env and restart to enable the assistant.</p>
      )}

      <div className="chat-log" role="log" aria-live="polite" aria-label="Conversation">
        {messages.length === 0 && (
          <div className="chat-empty">
            <Bot size={30} aria-hidden="true" />
            <p><strong>Ask anything about your resume.</strong></p>
            <div className="chips center">
              {SUGGESTIONS.map((s) => (
                <button key={s} className="chip action" onClick={() => send(s)} disabled={loading}>{s}</button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role} ${m.error ? 'error' : ''}`}>
            <span className="avatar" aria-hidden="true">{m.role === 'user' ? <User size={16} /> : m.error ? <AlertTriangle size={16} /> : <Bot size={16} />}</span>
            <div className="bubble">
              <span className="sr-only">{m.role === 'user' ? 'You: ' : 'Assistant: '}</span>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="msg assistant" role="status">
            <span className="avatar" aria-hidden="true"><Bot size={16} /></span>
            <div className="bubble typing"><Loader2 className="spin" size={16} aria-hidden="true" /> Thinking...</div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="chat-input">
        <label htmlFor="chat-text" className="sr-only">Your message</label>
        <textarea
          id="chat-text"
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask a question, or paste a bullet point to rewrite... (Enter to send, Shift+Enter for a new line)"
          maxLength={4000}
        />
        <button className="btn btn-primary" onClick={() => send()} disabled={!input.trim() || loading} aria-label="Send message">
          <Send size={16} aria-hidden="true" /> Send
        </button>
      </div>
    </section>
  );
}
