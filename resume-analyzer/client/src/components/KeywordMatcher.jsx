import { Target, AlertTriangle, Sparkles } from 'lucide-react';
import ScoreCard from './ScoreCard.jsx';
import LoadingState from './LoadingState.jsx';

const IMPORTANCE = { high: 'High importance', medium: 'Medium importance', low: 'Low importance' };
const QUAL = { met: ['Met', 'tone-good'], partial: ['Partly met', 'tone-warn'], not_found: ['Not found in resume', 'tone-bad'] };

export default function KeywordMatcher({ hasResume, jobDescription, onChange, onMatch, loading, error, match, isDemo }) {
  const tooShort = jobDescription.trim().length < 30;

  return (
    <section className="card" aria-labelledby="match-title">
      <h2 id="match-title" className="with-icon"><Target size={18} aria-hidden="true" /> Job description match</h2>
      <p className="muted small">Paste a job description to see which skills your resume already shows and which keywords appear only in the job post.</p>

      <label htmlFor="jd" className="sr-only">Job description</label>
      <textarea
        id="jd"
        className="textarea"
        rows={8}
        placeholder="Paste the full job description here..."
        value={jobDescription}
        onChange={(e) => onChange(e.target.value)}
        maxLength={10000}
      />
      <div className="btn-row between">
        <span className="muted small">{jobDescription.length.toLocaleString()} / 10,000 characters</span>
        <button className="btn btn-primary" onClick={onMatch} disabled={!hasResume || tooShort || loading || isDemo}>
          <Sparkles size={16} aria-hidden="true" /> {match ? 'Update match' : 'Match with my resume'}
        </button>
      </div>
      {!hasResume && <p className="notice info small">Upload a resume on the Dashboard first.</p>}
      {isDemo && <p className="notice info small">Demo mode shows sample match results. Upload your own resume to run a real match.</p>}
      {loading && <LoadingState title="Comparing your resume with the job..." hint="This usually takes 10-30 seconds." />}
      {error && <div className="notice error" role="alert"><AlertTriangle size={16} aria-hidden="true" /><span>{error}</span></div>}

      {match && !loading && (
        <div className="match-results">
          <div className="match-top">
            <ScoreCard score={match.matchScore} title="Job match score" size={130} />
            <div>
              <p>{match.summary}</p>
              <p className="small muted">Experience alignment: <strong>{match.experienceAlignment.level}</strong>. {match.experienceAlignment.explanation}</p>
            </div>
          </div>

          <div className="grid-2">
            <div>
              <h4>Skills your resume shows</h4>
              {match.matchingSkills.length ? (
                <ul className="skill-list">
                  {match.matchingSkills.map((s) => (
                    <li key={s.skill}>
                      <span className="chip tone-good">{s.skill}</span>
                      <span className={`tag ${s.explicit ? 'explicit' : 'implied'}`}>{s.explicit ? 'Stated in resume' : 'Implied, not stated'}</span>
                      {s.evidence && <small className="muted">{s.evidence}</small>}
                    </li>
                  ))}
                </ul>
              ) : <p className="muted small">No clear matches found.</p>}
            </div>
            <div>
              <h4>Only in the job description</h4>
              {match.missingKeywords.length ? (
                <ul className="skill-list">
                  {match.missingKeywords.map((k) => (
                    <li key={k.keyword}>
                      <span className="chip tone-bad">{k.keyword}</span>
                      <span className="tag">{IMPORTANCE[k.importance]}</span>
                      {k.note && <small className="muted">{k.note}</small>}
                    </li>
                  ))}
                </ul>
              ) : <p className="muted small">No missing keywords found.</p>}
            </div>
          </div>

          {match.relevantQualifications.length > 0 && (
            <div>
              <h4>Qualifications</h4>
              <ul className="skill-list">
                {match.relevantQualifications.map((q) => (
                  <li key={q.item}><span className={`badge ${QUAL[q.status][1]}`}>{QUAL[q.status][0]}</span> {q.item}</li>
                ))}
              </ul>
            </div>
          )}

          {match.resumeOnlySkills.length > 0 && (
            <div>
              <h4>In your resume but not in the job description</h4>
              <div className="chips">{match.resumeOnlySkills.map((s) => <span className="chip" key={s}>{s}</span>)}</div>
            </div>
          )}

          {match.recommendedKeywords.length > 0 && (
            <div>
              <h4>Keywords to add, only if they are true for you</h4>
              <ul className="plain-list">{match.recommendedKeywords.map((k) => <li key={k.keyword}><strong>{k.keyword}</strong>{k.howToAdd ? ` - ${k.howToAdd}` : ''}</li>)}</ul>
            </div>
          )}

          {match.tailoringSuggestions.length > 0 && (
            <div>
              <h4>Tailoring suggestions</h4>
              <ul className="plain-list">{match.tailoringSuggestions.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
