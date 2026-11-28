export function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

/** Score band with a text label so colour is never the only signal. */
export function scoreBand(score) {
  if (score >= 80) return { label: 'Strong', tone: 'good' };
  if (score >= 60) return { label: 'Fair', tone: 'warn' };
  return { label: 'Needs work', tone: 'bad' };
}

export const SHORT_LABELS = {
  structure: 'Structure',
  summary: 'Summary',
  skills: 'Skills',
  experience: 'Experience',
  projects: 'Projects',
  education: 'Education',
  grammar: 'Grammar',
  ats: 'ATS format',
};

export const FIELD_LABELS = {
  fullName: 'Full name',
  email: 'Email',
  phone: 'Phone',
  summary: 'Professional summary',
  education: 'Education',
  experience: 'Work experience',
  skills: 'Skills',
  projects: 'Projects',
  certifications: 'Certifications',
  languages: 'Languages',
};

export function buildReport({ analysis, match, fileName }) {
  const out = [];
  const list = (title, items) => {
    if (items && items.length) out.push(`\n${title}`, ...items.map((i) => `- ${i}`));
  };
  out.push(`Resume analysis${fileName ? ` - ${fileName}` : ''}`);
  if (analysis) {
    out.push(`Overall score: ${analysis.overallScore}/100 (${scoreBand(analysis.overallScore).label})`);
    out.push('\nCategory scores');
    analysis.categories.forEach((c) => out.push(`- ${c.label}: ${c.score}/100 (weight ${c.weight}%)${c.comment ? ` - ${c.comment}` : ''}`));
    list('Strengths', analysis.strengths);
    list('Areas to improve', analysis.weaknesses);
    list('Missing sections', analysis.missingSections);
    list('Underdeveloped sections', analysis.underdevelopedSections);
    list('Recommendations', analysis.recommendations.map((r) => `[${r.priority}] ${r.title}: ${r.detail}`));
    list('Suggested professional summaries', analysis.summarySuggestions);
    list('Bullet point examples', analysis.bulletExamples.map((b) => `Before: ${b.original} | After: ${b.improved}`));
    list('Next steps', analysis.nextSteps);
    out.push(`\n${analysis.disclaimer}`);
  }
  if (match) {
    out.push(`\nJob match score: ${match.matchScore}/100`);
    if (match.summary) out.push(match.summary);
    list('Matching skills', match.matchingSkills.map((s) => `${s.skill}${s.explicit ? '' : ' (implied, not stated literally)'}`));
    list('Keywords only in the job description', match.missingKeywords.map((k) => `${k.keyword} (${k.importance})`));
    list('Tailoring suggestions', match.tailoringSuggestions);
  }
  return out.join('\n');
}
