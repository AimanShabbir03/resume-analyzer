import { useState } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { ThumbsUp, TriangleAlert, ListChecks, ArrowRight, Copy, Check, Info, CheckCircle2, CircleAlert } from 'lucide-react';
import ScoreCard from './ScoreCard.jsx';
import { scoreBand, SHORT_LABELS, FIELD_LABELS } from '../utils.js';

const PRIORITY_LABEL = { high: 'High priority', medium: 'Medium priority', low: 'Low priority' };

function CopyButton({ text, label = 'Copy' }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 1800);
    } catch {
      window.prompt('Copy the text below:', text);
    }
  };
  return (
    <button className="btn btn-ghost small-btn" onClick={copy}>
      {done ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />} {done ? 'Copied' : label}
    </button>
  );
}

export { CopyButton };

export default function ResumeResults({ analysis, structured }) {
  const radarData = analysis.categories.map((c) => ({ subject: SHORT_LABELS[c.key] || c.label, score: c.score }));

  // Section completeness: from the extractor (what is in the document) ...
  const sectionFields = ['summary', 'education', 'experience', 'skills', 'projects', 'certifications', 'languages'];
  const missing = new Set(structured?.missingFields || []);

  return (
    <div className="results">
      <div className="grid-2">
        <section className="card">
          <ScoreCard score={analysis.overallScore} title="Overall resume score" caption="Weighted average of the eight categories below." size={170} />
          <p className="notice info small"><Info size={15} aria-hidden="true" /> {analysis.disclaimer}</p>
        </section>
        <section className="card" aria-label="Category radar chart">
          <h3>Score shape</h3>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fill: '#41506f' }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar dataKey="score" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="card">
        <h2>Category breakdown</h2>
        <p className="muted small">Each category is scored 0-100 by the AI using the criteria below; the overall score applies the weights shown.</p>
        <ul className="category-list">
          {analysis.categories.map((c) => {
            const band = scoreBand(c.score);
            return (
              <li key={c.key}>
                <div className="cat-head">
                  <strong>{c.label}</strong>
                  <span className="muted small">weight {c.weight}%</span>
                  <span className={`badge tone-${band.tone}`}>{band.label} - {c.score}</span>
                </div>
                <div className="progress" role="progressbar" aria-label={c.label} aria-valuenow={c.score} aria-valuemin={0} aria-valuemax={100}>
                  <div className={`progress-bar tone-${band.tone}`} style={{ width: `${c.score}%` }} />
                </div>
                {c.comment && <p className="small muted">{c.comment}</p>}
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid-2">
        <section className="card">
          <h2 className="with-icon tone-good-text"><ThumbsUp size={18} aria-hidden="true" /> Strengths</h2>
          <ul className="plain-list">{analysis.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </section>
        <section className="card">
          <h2 className="with-icon tone-warn-text"><TriangleAlert size={18} aria-hidden="true" /> Areas to improve</h2>
          <ul className="plain-list">{analysis.weaknesses.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </section>
      </div>

      <section className="card">
        <h2>Section completeness</h2>
        <div className="chips">
          {sectionFields.map((f) => (
            <span key={f} className={`chip status ${missing.has(f) ? 'tone-bad' : 'tone-good'}`}>
              {missing.has(f) ? <CircleAlert size={14} aria-hidden="true" /> : <CheckCircle2 size={14} aria-hidden="true" />}
              {FIELD_LABELS[f]}: {missing.has(f) ? 'not found' : 'found'}
            </span>
          ))}
        </div>
        {(analysis.missingSections.length > 0 || analysis.underdevelopedSections.length > 0) && (
          <div className="grid-2 tight">
            {analysis.missingSections.length > 0 && (
              <div><h4>Missing sections (AI review)</h4><ul className="plain-list">{analysis.missingSections.map((s, i) => <li key={i}>{s}</li>)}</ul></div>
            )}
            {analysis.underdevelopedSections.length > 0 && (
              <div><h4>Underdeveloped sections</h4><ul className="plain-list">{analysis.underdevelopedSections.map((s, i) => <li key={i}>{s}</li>)}</ul></div>
            )}
          </div>
        )}
      </section>

      <section className="card">
        <h2 className="with-icon"><ListChecks size={18} aria-hidden="true" /> Prioritized recommendations</h2>
        <ol className="reco-list">
          {analysis.recommendations.map((r, i) => (
            <li key={i}>
              <span className={`badge ${r.priority === 'high' ? 'tone-bad' : r.priority === 'medium' ? 'tone-warn' : 'tone-neutral'}`}>{PRIORITY_LABEL[r.priority]}</span>
              <strong>{r.title}</strong>
              <p>{r.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      {analysis.summarySuggestions.length > 0 && (
        <section className="card">
          <h2>Improved professional summary</h2>
          <p className="muted small">Based only on facts in your resume. Edit before using.</p>
          {analysis.summarySuggestions.map((s, i) => (
            <blockquote className="suggestion" key={i}>
              <p>{s}</p>
              <CopyButton text={s} />
            </blockquote>
          ))}
        </section>
      )}

      {analysis.bulletExamples.length > 0 && (
        <section className="card">
          <h2>Stronger bullet points: before and after</h2>
          <p className="muted small">Text in [brackets] is a placeholder. Fill it only with real, verifiable numbers.</p>
          {analysis.bulletExamples.map((b, i) => (
            <div className="before-after" key={i}>
              <div className="ba before"><span className="ba-label">Before</span><p>{b.original}</p></div>
              <ArrowRight className="ba-arrow" size={18} aria-hidden="true" />
              <div className="ba after"><span className="ba-label">After</span><p>{b.improved}</p>{b.note && <small className="muted">{b.note}</small>}</div>
            </div>
          ))}
        </section>
      )}

      {analysis.nextSteps.length > 0 && (
        <section className="card">
          <h2>Next steps</h2>
          <ul className="check-list">{analysis.nextSteps.map((s, i) => <li key={i}><CheckCircle2 size={16} aria-hidden="true" /> {s}</li>)}</ul>
        </section>
      )}

      <section className="card">
        <details>
          <summary>How the score is calculated</summary>
          <p className="small muted">Overall score = weighted average of the category scores. The AI rates each category; the weighting is done by the server so it is reproducible.</p>
          <table className="rubric">
            <thead><tr><th>Category</th><th>Weight</th></tr></thead>
            <tbody>{analysis.categories.map((c) => <tr key={c.key}><td>{c.label}</td><td>{c.weight}%</td></tr>)}</tbody>
          </table>
        </details>
      </section>
    </div>
  );
}
