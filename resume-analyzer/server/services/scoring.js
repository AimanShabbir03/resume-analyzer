/**
 * Transparent scoring rubric + normalisation of AI output.
 * The AI rates each category from 0-100; the overall score is computed HERE
 * with the published weights so it is reproducible and not decided by the model.
 */
const RUBRIC = [
  { key: 'structure', label: 'Structure & Readability', weight: 15,
    criteria: 'Logical section order, consistent formatting, sensible length, easy to scan.' },
  { key: 'summary', label: 'Professional Summary', weight: 10,
    criteria: 'Present, specific to a target role, concise, and backed by evidence in the resume.' },
  { key: 'skills', label: 'Skills Relevance', weight: 15,
    criteria: 'Technical and soft skills are clearly listed, current, and supported by experience or projects.' },
  { key: 'experience', label: 'Work Experience & Achievements', weight: 25,
    criteria: 'Action verbs, measurable results, clear responsibilities, and relevance to the target career path.' },
  { key: 'projects', label: 'Projects', weight: 10,
    criteria: 'Projects describe the problem, technologies used, your role, and the outcome.' },
  { key: 'education', label: 'Education & Certifications', weight: 10,
    criteria: 'Degrees, institutions, dates and relevant certifications are present and clear.' },
  { key: 'grammar', label: 'Grammar & Clarity', weight: 10,
    criteria: 'Correct spelling and grammar, consistent tense, concise and unambiguous wording.' },
  { key: 'ats', label: 'ATS-Friendly Formatting', weight: 5,
    criteria: 'Standard headings, plain text-friendly layout, contact details present. Judged from extracted text only.' },
];

const clamp = (n) => {
  const x = Number(n);
  return Number.isFinite(x) ? Math.max(0, Math.min(100, Math.round(x))) : null;
};

const str = (v, max = 600) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const strList = (v, maxItems = 10, maxLen = 400) =>
  (Array.isArray(v) ? v : [])
    .map((x) => str(typeof x === 'string' ? x : x && (x.text || x.title || x.item), maxLen))
    .filter(Boolean)
    .slice(0, maxItems);

const oneOf = (v, allowed, fallback) => (allowed.includes(String(v).toLowerCase()) ? String(v).toLowerCase() : fallback);

const containsTerm = (text, term) => {
  const t = String(term || '').trim().toLowerCase();
  return t.length > 0 && String(text || '').toLowerCase().includes(t);
};

function computeOverall(categories) {
  const totalWeight = RUBRIC.reduce((s, c) => s + c.weight, 0);
  const sum = categories.reduce((s, c) => s + c.score * c.weight, 0);
  return Math.round(sum / totalWeight);
}

/** Returns null if the model response does not contain a usable score for every category. */
function normalizeAnalysis(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const cs = raw.categoryScores && typeof raw.categoryScores === 'object' ? raw.categoryScores : {};

  const categories = [];
  for (const c of RUBRIC) {
    const entry = cs[c.key];
    const score = clamp(entry && typeof entry === 'object' ? entry.score : entry);
    if (score === null) return null;
    categories.push({
      key: c.key,
      label: c.label,
      weight: c.weight,
      score,
      comment: str(entry && entry.comment, 320),
    });
  }

  const order = { high: 0, medium: 1, low: 2 };
  const recommendations = (Array.isArray(raw.recommendations) ? raw.recommendations : [])
    .map((r) => ({
      priority: oneOf(r && r.priority, ['high', 'medium', 'low'], 'medium'),
      title: str(r && r.title, 140),
      detail: str(r && r.detail, 500),
    }))
    .filter((r) => r.title || r.detail)
    .sort((a, b) => order[a.priority] - order[b.priority])
    .slice(0, 10);

  const bulletExamples = (Array.isArray(raw.bulletExamples) ? raw.bulletExamples : [])
    .map((b) => ({ original: str(b && b.original, 400), improved: str(b && b.improved, 500), note: str(b && b.note, 300) }))
    .filter((b) => b.original && b.improved)
    .slice(0, 5);

  return {
    overallScore: computeOverall(categories),
    categories,
    strengths: strList(raw.strengths, 8),
    weaknesses: strList(raw.weaknesses, 8),
    missingSections: strList(raw.missingSections, 10, 120),
    underdevelopedSections: strList(raw.underdevelopedSections, 10, 200),
    recommendations,
    summarySuggestions: strList(raw.summarySuggestions, 3, 700),
    bulletExamples,
    nextSteps: strList(raw.nextSteps, 8),
  };
}

/** Returns null if the model response has no usable match score. */
function normalizeMatch(raw, resumeText) {
  if (!raw || typeof raw !== 'object') return null;
  const matchScore = clamp(raw.matchScore);
  if (matchScore === null) return null;

  const matchingSkills = (Array.isArray(raw.matchingSkills) ? raw.matchingSkills : [])
    .map((s) => (typeof s === 'string' ? { skill: s, evidence: '' } : s || {}))
    .map((s) => ({
      skill: str(s.skill, 80),
      evidence: str(s.evidence, 250),
      // "explicit" = the term literally appears in the resume text (verified by code, not by the AI)
      explicit: containsTerm(resumeText, s.skill),
    }))
    .filter((s) => s.skill)
    .slice(0, 30);

  const missingKeywords = (Array.isArray(raw.missingKeywords) ? raw.missingKeywords : [])
    .map((k) => (typeof k === 'string' ? { keyword: k } : k || {}))
    .map((k) => ({
      keyword: str(k.keyword, 80),
      importance: oneOf(k.importance, ['high', 'medium', 'low'], 'medium'),
      note: str(k.note, 250),
    }))
    // Drop anything the model listed as missing that is literally in the resume.
    .filter((k) => k.keyword && !containsTerm(resumeText, k.keyword))
    .slice(0, 30);

  const relevantQualifications = (Array.isArray(raw.relevantQualifications) ? raw.relevantQualifications : [])
    .map((q) => (typeof q === 'string' ? { item: q } : q || {}))
    .map((q) => ({ item: str(q.item, 200), status: oneOf(q.status, ['met', 'partial', 'not_found'], 'partial') }))
    .filter((q) => q.item)
    .slice(0, 12);

  const ea = raw.experienceAlignment && typeof raw.experienceAlignment === 'object' ? raw.experienceAlignment : {};

  const recommendedKeywords = (Array.isArray(raw.recommendedKeywords) ? raw.recommendedKeywords : [])
    .map((k) => (typeof k === 'string' ? { keyword: k } : k || {}))
    .map((k) => ({ keyword: str(k.keyword, 80), howToAdd: str(k.howToAdd, 300) }))
    .filter((k) => k.keyword)
    .slice(0, 15);

  return {
    matchScore,
    summary: str(raw.summary, 500),
    matchingSkills,
    missingKeywords,
    resumeOnlySkills: strList(raw.resumeOnlySkills, 20, 80),
    relevantQualifications,
    experienceAlignment: {
      level: oneOf(ea.level, ['strong', 'moderate', 'weak'], 'moderate'),
      explanation: str(ea.explanation, 500),
    },
    recommendedKeywords,
    tailoringSuggestions: strList(raw.tailoringSuggestions, 8),
  };
}

module.exports = { RUBRIC, computeOverall, normalizeAnalysis, normalizeMatch, containsTerm };
