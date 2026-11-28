import { LayoutDashboard, BarChart3, MessageSquare, X, Sparkles } from 'lucide-react';

const ITEMS = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'analysis', label: 'Analysis', Icon: BarChart3 },
  { id: 'assistant', label: 'AI Assistant', Icon: MessageSquare },
];

export default function Sidebar({ page, onNavigate, open, onClose }) {
  return (
    <>
      {open && <div className="scrim no-print" onClick={onClose} aria-hidden="true" />}
      <aside className={`sidebar no-print ${open ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-head">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true"><Sparkles size={18} /></span>
            <span className="brand-name">ResumeLens</span>
          </div>
          <button className="icon-btn close-btn" onClick={onClose} aria-label="Close navigation menu">
            <X size={20} />
          </button>
        </div>
        <nav>
          {ITEMS.map(({ id, label, Icon }) => (
            <button
              key={id}
              className={`nav-item ${page === id ? 'active' : ''}`}
              aria-current={page === id ? 'page' : undefined}
              onClick={() => onNavigate(id)}
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>
        <p className="sidebar-note small muted">
          Your resume is processed in memory and is not saved. Text you analyze is sent to the configured AI provider.
        </p>
      </aside>
    </>
  );
}
