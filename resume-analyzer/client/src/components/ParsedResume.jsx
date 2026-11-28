import { useState } from 'react';
import { CheckCircle2, CircleOff, Eye, EyeOff } from 'lucide-react';
import { FIELD_LABELS } from '../utils.js';

const NOT_FOUND = <span className="not-found"><CircleOff size={14} aria-hidden="true" /> Not found in the document</span>;

function List({ items }) {
  return items && items.length ? (
    <ul className="plain-list">{items.slice(0, 8).map((x, i) => <li key={i}>{x}</li>)}{items.length > 8 && <li className="muted">+ {items.length - 8} more lines</li>}</ul>
  ) : NOT_FOUND;
}

export default function ParsedResume({ resume }) {
  const [showText, setShowText] = useState(false);
  const s = resume.structured;
  const skills = [...s.skills.technical, ...s.skills.soft];

  return (
    <section className="card" aria-labelledby="parsed-title">
      <div className="card-head">
        <div>
          <h2 id="parsed-title">Extracted resume information</h2>
          <p className="muted small">Review what was found. Fields shown as "Not found" were not detected, and nothing has been guessed.</p>
        </div>
        <button className="btn btn-ghost" onClick={() => setShowText((v) => !v)} aria-expanded={showText}>
          {showText ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />} {showText ? 'Hide' : 'View'} raw text
        </button>
      </div>

      <div className="field-grid">
        <div className="field"><h4>{FIELD_LABELS.fullName}</h4>{s.fullName || NOT_FOUND}</div>
        <div className="field"><h4>{FIELD_LABELS.email}</h4>{s.email || NOT_FOUND}</div>
        <div className="field"><h4>{FIELD_LABELS.phone}</h4>{s.phone || NOT_FOUND}</div>
        <div className="field wide"><h4>{FIELD_LABELS.summary}</h4>{s.summary || NOT_FOUND}</div>
        <div className="field"><h4>{FIELD_LABELS.education}</h4><List items={s.education} /></div>
        <div className="field"><h4>{FIELD_LABELS.experience}</h4><List items={s.experience} /></div>
        <div className="field"><h4>{FIELD_LABELS.projects}</h4><List items={s.projects} /></div>
        <div className="field"><h4>{FIELD_LABELS.certifications}</h4><List items={s.certifications} /></div>
        <div className="field"><h4>{FIELD_LABELS.languages}</h4>{s.languages.length ? <div className="chips">{s.languages.map((l) => <span className="chip" key={l}>{l}</span>)}</div> : NOT_FOUND}</div>
        <div className="field wide">
          <h4>{FIELD_LABELS.skills}</h4>
          {skills.length ? (
            <div className="chips">
              {s.skills.technical.map((k) => <span className="chip" key={`t-${k}`}>{k}</span>)}
              {s.skills.soft.map((k) => <span className="chip soft" key={`s-${k}`}>{k} <small>(soft)</small></span>)}
            </div>
          ) : NOT_FOUND}
        </div>
      </div>

      {s.missingFields.length > 0 ? (
        <p className="notice warn small">Not detected: {s.missingFields.map((f) => FIELD_LABELS[f]).join(', ')}. This can mean the section is missing or uses an unusual heading.</p>
      ) : (
        <p className="notice ok small"><CheckCircle2 size={15} aria-hidden="true" /> All standard fields were detected.</p>
      )}

      {showText && <pre className="raw-text" tabIndex={0}>{resume.text}</pre>}
    </section>
  );
}
