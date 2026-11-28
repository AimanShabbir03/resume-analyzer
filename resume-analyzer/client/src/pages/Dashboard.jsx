import { Sparkles, FlaskConical, MessageSquare, History, ArrowRight, AlertTriangle, FileSearch } from 'lucide-react';
import ResumeUploader from '../components/ResumeUploader.jsx';
import ParsedResume from '../components/ParsedResume.jsx';
import LoadingState from '../components/LoadingState.jsx';
import { scoreBand } from '../utils.js';

export default function Dashboard({ app }) {
  const { resume, analysis, match, health, isDemo, analyzing, analyzeError, history } = app;
  const skills = resume ? [...resume.structured.skills.technical, ...resume.structured.skills.soft] : [];
  const matchedSet = new Set((match?.matchingSkills || []).map((s) => s.skill.toLowerCase()));

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Welcome back</h1>
          <p className="muted">Upload your resume to get a score, a keyword match for a job, and tips you can act on today.</p>
        </div>
        {!resume && (
          <button className="btn btn-ghost" onClick={app.loadDemo}>
            <FlaskConical size={16} aria-hidden="true" /> Explore demo mode
          </button>
        )}
      </div>

      {isDemo && (
        <div className="notice demo" role="note">
          <FlaskConical size={16} aria-hidden="true" />
          <span><strong>Demo mode.</strong> You are looking at fictional sample data, not an analysis of your resume. Upload your own file to replace it.</span>
        </div>
      )}

      <div className="stat-row">
        <div className="stat"><span className="muted small">Resume</span><strong>{resume ? (isDemo ? 'Sample resume' : resume.fileName) : 'Not uploaded'}</strong></div>
        <div className="stat"><span className="muted small">Resume score</span><strong>{analysis ? `${analysis.overallScore}/100 - ${scoreBand(analysis.overallScore).label}` : 'Not analyzed'}</strong></div>
        <div className="stat"><span className="muted small">Job match</span><strong>{match ? `${match.matchScore}/100` : 'No job added'}</strong></div>
      </div>

      <ResumeUploader
        resume={resume}
        maxFileSizeMB={health?.maxFileSizeMB || 5}
        providerName={health?.provider}
        onParsed={app.handleParsed}
        onRemove={app.clearResume}
        disabled={analyzing}
      />

      {resume && (
        <>
          <ParsedResume resume={resume} />

          <section className="card cta">
            <div>
              <h2>Ready to analyze?</h2>
              <p className="muted small">
                {isDemo
                  ? 'Demo results are already loaded. Open the analysis to explore them.'
                  : `The extracted text will be sent to ${health?.provider || 'the AI provider'} to generate your score and feedback.`}
              </p>
            </div>
            {isDemo || analysis ? (
              <button className="btn btn-primary" onClick={() => app.navigate('analysis')}>
                View analysis <ArrowRight size={16} aria-hidden="true" />
              </button>
            ) : (
              <button className="btn btn-primary" onClick={app.handleAnalyze} disabled={analyzing || (health && !health.aiConfigured)}>
                <Sparkles size={16} aria-hidden="true" /> Analyze with AI
              </button>
            )}
          </section>
          {health && !health.aiConfigured && !isDemo && (
            <div className="notice warn"><AlertTriangle size={16} aria-hidden="true" /><span>The AI service is not configured. Add <code>AI_API_KEY</code> to <code>server/.env</code> and restart the server to enable analysis.</span></div>
          )}
          {analyzing && <LoadingState title="Analyzing your resume..." hint="The AI is reviewing structure, content and wording. This can take 15-40 seconds." />}
          {analyzeError && <div className="notice error" role="alert"><AlertTriangle size={16} aria-hidden="true" /><span>{analyzeError}</span></div>}
        </>
      )}

      {!resume && (
        <div className="empty">
          <FileSearch size={34} aria-hidden="true" />
          <h3>No resume yet</h3>
          <p className="muted">Drop a PDF or DOCX above, or try the demo to see what the results look like.</p>
        </div>
      )}

      {skills.length > 0 && (
        <section className="card">
          <h2>Skills and keyword insights</h2>
          <p className="muted small">{match ? 'Skills highlighted in green also match the job description you added.' : 'Skills found in your resume. Add a job description on the Analysis page to see how they match a role.'}</p>
          <div className="chips">
            {skills.map((s) => <span key={s} className={`chip ${matchedSet.has(s.toLowerCase()) ? 'tone-good' : ''}`}>{s}</span>)}
          </div>
        </section>
      )}

      <div className="grid-2">
        <section className="card">
          <h2 className="with-icon"><MessageSquare size={18} aria-hidden="true" /> AI Resume Assistant</h2>
          <p className="muted small">Ask for help rewriting your summary or bullet points, or which skills to highlight.</p>
          <button className="btn btn-primary" onClick={() => app.navigate('assistant')}>Open assistant <ArrowRight size={16} aria-hidden="true" /></button>
        </section>
        <section className="card">
          <h2 className="with-icon"><History size={18} aria-hidden="true" /> Recent analyses</h2>
          {history.length === 0 ? (
            <p className="muted small">Nothing yet. Analyses from this browser session appear here. They are kept in memory only and disappear when you close or reload the page.</p>
          ) : (
            <ul className="history">
              {history.map((h) => (
                <li key={h.id}>
                  <button className="link-btn" onClick={() => app.openHistory(h)}>
                    <strong>{h.resume.fileName}</strong>
                    <span className="muted small">{h.analysis.overallScore}/100 - {new Date(h.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
