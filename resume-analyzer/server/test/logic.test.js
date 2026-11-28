const test = require('node:test');
const assert = require('node:assert');
const { extractStructured } = require('../services/resumeExtractor');
const { normalizeAnalysis, normalizeMatch, RUBRIC } = require('../services/scoring');

const SAMPLE = `Ayesha Khan
Islamabad, Pakistan | ayesha.khan@example.com | +92 300 1234567

Professional Summary
Computer science graduate with internship experience in web development.

Education
BS Computer Science, NUST, 2020 - 2024

Experience
Frontend Intern, Example Co (Jun 2023 - Sep 2023)
- Built reusable React components for an internal dashboard

Skills
Programming Languages: JavaScript, Python, SQL
Communication, Teamwork

Projects
Task Manager App - React and Node.js
`;

test('extractor finds contact details and sections', () => {
  const r = extractStructured(SAMPLE);
  assert.strictEqual(r.fullName, 'Ayesha Khan');
  assert.strictEqual(r.email, 'ayesha.khan@example.com');
  assert.ok(r.phone && r.phone.includes('300'));
  assert.ok(r.summary.includes('Computer science graduate'));
  assert.ok(r.education.length >= 1);
  assert.ok(r.experience.length >= 1);
  assert.ok(r.skills.technical.includes('Python'));
  assert.ok(r.skills.soft.includes('Teamwork'));
  assert.ok(r.projects.length === 1);
});

test('extractor does not invent missing fields', () => {
  const r = extractStructured('Some random text without structure at all.');
  assert.strictEqual(r.email, null);
  assert.strictEqual(r.phone, null);
  assert.ok(r.missingFields.includes('email'));
  assert.ok(r.missingFields.includes('certifications'));
  assert.ok(r.missingFields.includes('languages'));
});

test('date ranges are not mistaken for phone numbers', () => {
  const r = extractStructured('John Smith\nExperience\nDeveloper 2019 - 2023\n');
  assert.strictEqual(r.phone, null);
});

test('overall score is computed from the published weights', () => {
  assert.strictEqual(RUBRIC.reduce((s, c) => s + c.weight, 0), 100);
  const raw = { categoryScores: {} };
  RUBRIC.forEach((c) => { raw.categoryScores[c.key] = { score: 80, comment: 'x' }; });
  assert.strictEqual(normalizeAnalysis(raw).overallScore, 80);
});

test('incomplete AI analysis is rejected and scores are clamped', () => {
  assert.strictEqual(normalizeAnalysis({ categoryScores: { structure: { score: 50 } } }), null);
  const raw = { categoryScores: {} };
  RUBRIC.forEach((c) => { raw.categoryScores[c.key] = { score: 150 }; });
  assert.strictEqual(normalizeAnalysis(raw).overallScore, 100);
});

test('match: explicit vs inferred skills are verified in code, false "missing" items are dropped', () => {
  const resume = 'Experienced with React and Node.js';
  const m = normalizeMatch(
    {
      matchScore: 70,
      matchingSkills: [{ skill: 'React' }, { skill: 'Frontend development' }],
      missingKeywords: [{ keyword: 'node.js' }, { keyword: 'Docker' }],
    },
    resume
  );
  assert.strictEqual(m.matchingSkills[0].explicit, true);
  assert.strictEqual(m.matchingSkills[1].explicit, false);
  assert.deepStrictEqual(m.missingKeywords.map((k) => k.keyword), ['Docker']);
});
