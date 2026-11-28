import { Menu, Sparkles, ShieldCheck, ShieldAlert } from 'lucide-react';

export default function Navbar({ onMenu, aiConfigured, healthKnown }) {
  return (
    <header className="topbar no-print">
      <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open navigation menu">
        <Menu size={20} />
      </button>
      <div className="brand">
        <span className="brand-mark" aria-hidden="true"><Sparkles size={18} /></span>
        <span className="brand-name">ResumeLens</span>
      </div>
      <div className="topbar-right">
        {healthKnown && (
          <span className={`status-pill ${aiConfigured ? 'ok' : 'off'}`} title={aiConfigured ? 'AI provider key is configured on the server' : 'Add AI_API_KEY to server/.env'}>
            {aiConfigured ? <ShieldCheck size={15} aria-hidden="true" /> : <ShieldAlert size={15} aria-hidden="true" />}
            {aiConfigured ? 'AI connected' : 'AI not configured'}
          </span>
        )}
      </div>
    </header>
  );
}
