import { Copy, Check, Printer, FileSearch, FlaskConical } from 'lucide-react';
import { useState } from 'react';
import ResumeResults from '../components/ResumeResults.jsx';
import KeywordMatcher from '../components/KeywordMatcher.jsx';
import { buildReport } from '../utils.js';

export default function Analysis({ app }) {
  const { resume, analysis, match, isDemo } = app;
  const [copied, setCopied] = useState(false);

  if (!resume || !analysis) {
    return (
      <div className="page">
        <div className="page-head"><div><h1>Analysis</h1></div></div>
        <div className="empty">
          <FileSearch size={34} aria-hidden="true" />
          <h3>No analysis yet</h3>
          <p className="muted">Upload a resume and click "Analyze with AI" on the Dashboard to see your score and feedback here.</p>
          <button className="btn btn-primary" onClick={() => app.navigate('dashboard')}>Go to dashboard</button>
        </div>
      </div>
    );
  }

  const copyAll = async () => {
    const text = buildReport({ analysis, match, fileName: resume.fileName });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy the report below:', text);
    }
  };

  return (
    <div className="page">
      <div className="page-head no-print">
        <div>
          <h1>Analysis</h1>
          <p className="muted">{isDemo ? 'Sample resume' : resume.fileName}</p>
        </div>
        <div className="btn-row">
          <button className="btn btn-ghost" onClick={copyAll}>
            {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />} {copied ? 'Copied' : 'Copy feedback'}
          </button>
          <button className="btn btn-primary" onClick={() => window.print()} title="Opens your browser's print dialog. Choose 'Save as PDF'.">
            <Printer size={16} aria-hidden="true" /> Save as PDF
          </button>
        </div>
      </div>

      <div className="print-only"><h1>Resume analysis report</h1><p>{isDemo ? 'DEMO DATA - sample resume' : resume.fileName}</p></div>

      {isDemo && (
        <div className="notice demo" role="note">
          <FlaskConical size={16} aria-hidden="true" />
          <span><strong>Demo mode.</strong> This is fictional sample data, not an analysis of your resume.</span>
        </div>
      )}

      <ResumeResults analysis={analysis} structured={resume.structured} />

      <KeywordMatcher
        hasResume={Boolean(resume)}
        jobDescription={app.jobDescription}
        onChange={app.setJobDescription}
        onMatch={app.handleMatch}
        loading={app.matching}
        error={app.matchError}
        match={match}
        isDemo={isDemo}
      />
    </div>
  );
}
