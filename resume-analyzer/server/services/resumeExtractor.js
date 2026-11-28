/**
 * Heuristic, rule-based extraction of structured fields from plain resume text.
 * Anything that cannot be found stays null / empty and is listed in `missingFields`
 * - nothing is guessed or invented.
 */
const SECTION_ALIASES = {
  summary: ['summary', 'professional summary', 'profile', 'professional profile', 'objective', 'career objective', 'about me', 'about'],
  experience: ['experience', 'work experience', 'professional experience', 'employment history', 'work history', 'employment', 'internships', 'internship experience'],
  education: ['education', 'academic background', 'academic qualifications', 'education and training', 'qualifications'],
  skills: ['skills', 'technical skills', 'core competencies', 'key skills', 'skills and tools', 'technologies', 'soft skills', 'core skills', 'skills summary'],
  projects: ['projects', 'personal projects', 'academic projects', 'key projects', 'selected projects'],
  certifications: ['certifications', 'certificates', 'licenses and certifications', 'certifications and licenses', 'courses', 'training'],
  languages: ['languages', 'language skills'],
};

const SOFT_SKILLS = [
  'communication', 'leadership', 'teamwork', 'team work', 'problem solving', 'problem-solving', 'time management',
  'adaptability', 'collaboration', 'critical thinking', 'creativity', 'mentoring', 'presentation', 'negotiation',
  'decision making', 'decision-making', 'organization', 'organisation', 'attention to detail', 'work ethic',
  'emotional intelligence', 'conflict resolution', 'project management', 'interpersonal',
];

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_RE = /(\+?\d[\d\s().-]{7,}\d)/g;
const BULLET_RE = /^[\u2022\u25CF\u25AA\u25E6\u2023\-*\u2013\u00B7]\s*/;

const normalizeHeading = (line) =>
  line.toLowerCase().replace(/[^a-z& ]/g, ' ').replace(/&/g, 'and').replace(/\s+/g, ' ').trim();

function headingKey(label) {
  const n = normalizeHeading(label);
  for (const [key, aliases] of Object.entries(SECTION_ALIASES)) {
    if (aliases.includes(n)) return key;
  }
  return null;
}

function findPhone(lines) {
  for (const line of lines.slice(0, 20)) {
    const matches = line.match(PHONE_RE) || [];
    for (const m of matches) {
      const digits = m.replace(/\D/g, '');
      if (digits.length >= 9 && digits.length <= 15) return m.trim();
    }
  }
  return null;
}

function findName(lines, email) {
  for (const line of lines.slice(0, 6)) {
    const l = line.trim();
    if (!l || l.length > 40) continue;
    if (/[0-9@:/]/.test(l) || (email && l.includes(email))) continue;
    if (headingKey(l)) continue;
    if (!/^[\p{L}][\p{L}.'\- ]+$/u.test(l)) continue;
    const words = l.split(/\s+/);
    if (words.length >= 2 && words.length <= 4) return l;
  }
  return null;
}

function splitSections(lines) {
  const sections = {};
  let current = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    if (line.length <= 40 && !BULLET_RE.test(line)) {
      const key = headingKey(line.replace(/:$/, ''));
      if (key) {
        current = key;
        sections[key] = sections[key] || [];
        continue;
      }
    }
    // "Skills: Python, Java" style headings with inline content
    const inline = line.match(/^([A-Za-z &/]{3,35})\s*:\s*(.+)$/);
    if (inline) {
      const key = headingKey(inline[1]);
      if (key) {
        current = key;
        sections[key] = sections[key] || [];
        sections[key].push(inline[2].trim());
        continue;
      }
    }
    if (current) sections[current].push(line.replace(BULLET_RE, '').trim());
  }
  return sections;
}

function parseSkills(lines) {
  const items = [];
  for (const line of lines || []) {
    const content = line.includes(':') ? line.slice(line.indexOf(':') + 1) : line;
    for (const part of content.split(/[,;|\u2022\u00B7]/)) {
      const s = part.trim().replace(/\.$/, '');
      if (s && s.length <= 40) items.push(s);
    }
  }
  const seen = new Set();
  const technical = [];
  const soft = [];
  for (const s of items) {
    const k = s.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    (SOFT_SKILLS.includes(k) ? soft : technical).push(s);
  }
  return { technical: technical.slice(0, 60), soft: soft.slice(0, 30) };
}

function extractStructured(text) {
  const lines = String(text || '').split('\n').map((l) => l.trim());
  const emailMatch = String(text || '').match(EMAIL_RE);
  const email = emailMatch ? emailMatch[0] : null;
  const sections = splitSections(lines);

  const cap = (arr) => (arr && arr.length ? arr.slice(0, 40) : []);
  const skills = parseSkills(sections.skills);
  const languages = sections.languages
    ? sections.languages.flatMap((l) => l.split(/[,;|]/)).map((s) => s.trim()).filter(Boolean).slice(0, 15)
    : [];

  const data = {
    fullName: findName(lines, email),
    email,
    phone: findPhone(lines),
    summary: sections.summary && sections.summary.length ? sections.summary.join(' ').slice(0, 900) : null,
    education: cap(sections.education),
    experience: cap(sections.experience),
    skills,
    projects: cap(sections.projects),
    certifications: cap(sections.certifications),
    languages,
  };

  const missingFields = [];
  if (!data.fullName) missingFields.push('fullName');
  if (!data.email) missingFields.push('email');
  if (!data.phone) missingFields.push('phone');
  if (!data.summary) missingFields.push('summary');
  if (!data.education.length) missingFields.push('education');
  if (!data.experience.length) missingFields.push('experience');
  if (!skills.technical.length && !skills.soft.length) missingFields.push('skills');
  if (!data.projects.length) missingFields.push('projects');
  if (!data.certifications.length) missingFields.push('certifications');
  if (!data.languages.length) missingFields.push('languages');

  return { ...data, missingFields };
}

module.exports = { extractStructured };
