// DEMO MODE ONLY. This is fictional sample data shown so the dashboard can be explored
// without an API key. It is NOT generated from the user's resume.
export const DEMO_RESUME_TEXT = `Sara Malik
Lahore, Pakistan | sara.malik@example.com | +92 321 5550123

Professional Summary
Final-year Computer Science student with hands-on experience in React and Node.js through an internship and two personal projects.

Education
BS Computer Science, Example University, 2021 - 2025

Experience
Frontend Developer Intern, Sample Tech (Jun 2024 - Aug 2024)
- Worked on the company dashboard using React
- Fixed bugs reported by the QA team
- Helped the team with code reviews

Skills
Programming Languages: JavaScript, Python, SQL
Frameworks: React, Node.js, Express
Communication, Teamwork

Projects
Task Manager App - React, Node.js, MongoDB
- Built a task tracking app with login and drag and drop boards
`;

export const DEMO_RESUME = {
  fileName: 'sample-resume.docx',
  fileSize: 28400,
  fileType: 'docx',
  pages: null,
  truncated: false,
  charCount: DEMO_RESUME_TEXT.length,
  text: DEMO_RESUME_TEXT,
  structured: {
    fullName: 'Sara Malik',
    email: 'sara.malik@example.com',
    phone: '+92 321 5550123',
    summary: 'Final-year Computer Science student with hands-on experience in React and Node.js through an internship and two personal projects.',
    education: ['BS Computer Science, Example University, 2021 - 2025'],
    experience: [
      'Frontend Developer Intern, Sample Tech (Jun 2024 - Aug 2024)',
      'Worked on the company dashboard using React',
      'Fixed bugs reported by the QA team',
      'Helped the team with code reviews',
    ],
    skills: { technical: ['JavaScript', 'Python', 'SQL', 'React', 'Node.js', 'Express'], soft: ['Communication', 'Teamwork'] },
    projects: ['Task Manager App - React, Node.js, MongoDB', 'Built a task tracking app with login and drag and drop boards'],
    certifications: [],
    languages: [],
    missingFields: ['certifications', 'languages'],
  },
};

export const DEMO_ANALYSIS = {
  overallScore: 76,
  categories: [
    { key: 'structure', label: 'Structure & Readability', weight: 15, score: 82, comment: 'Clear section order and consistent headings.' },
    { key: 'summary', label: 'Professional Summary', weight: 10, score: 65, comment: 'Relevant but generic; no target role or standout strength.' },
    { key: 'skills', label: 'Skills Relevance', weight: 15, score: 78, comment: 'Good core web stack; tools like Git are not listed.' },
    { key: 'experience', label: 'Work Experience & Achievements', weight: 25, score: 70, comment: 'Bullets describe tasks, not results or impact.' },
    { key: 'projects', label: 'Projects', weight: 10, score: 74, comment: 'Stack is named, but the outcome and your role are unclear.' },
    { key: 'education', label: 'Education & Certifications', weight: 10, score: 80, comment: 'Degree is clear; no certifications listed.' },
    { key: 'grammar', label: 'Grammar & Clarity', weight: 10, score: 85, comment: 'Clean writing with consistent tense.' },
    { key: 'ats', label: 'ATS-Friendly Formatting', weight: 5, score: 72, comment: 'Standard headings; add a LinkedIn or GitHub link.' },
  ],
  strengths: [
    'Clean, standard section headings that are easy to scan.',
    'Relevant modern web stack (React, Node.js, Express, SQL).',
    'Internship experience plus a project that shows end-to-end skills.',
  ],
  weaknesses: [
    'Experience bullets list duties instead of measurable results.',
    'The summary does not name a target role.',
    'No links to GitHub, portfolio or LinkedIn.',
  ],
  missingSections: ['Certifications', 'Languages'],
  underdevelopedSections: ['Projects: only one project with a single bullet', 'Experience: bullets lack outcomes'],
  recommendations: [
    { priority: 'high', title: 'Add results to experience bullets', detail: 'For each bullet, state what changed because of your work. Use real numbers only; leave a bullet as is if you do not have a figure.' },
    { priority: 'high', title: 'Expand the project section', detail: 'Add your role, the problem it solves, and one concrete result for the Task Manager App.' },
    { priority: 'medium', title: 'Name a target role in the summary', detail: 'For example, state that you are seeking a frontend developer role.' },
    { priority: 'low', title: 'Add profile links', detail: 'Include GitHub and LinkedIn URLs in the header.' },
  ],
  summarySuggestions: [
    'Final-year Computer Science student with frontend internship experience building React dashboards and a full-stack task manager with Node.js and MongoDB. Seeking an entry-level frontend developer role.',
  ],
  bulletExamples: [
    {
      original: 'Worked on the company dashboard using React',
      improved: 'Built and maintained [number] React components for the company dashboard, used by [team/users]',
      note: 'Starts with a strong verb and leaves a placeholder for a real figure you can verify.',
    },
    {
      original: 'Fixed bugs reported by the QA team',
      improved: 'Resolved [number] QA-reported bugs in the React dashboard, improving [stability/usability]',
      note: 'Shows scale and the benefit of the work. Fill the brackets only with true values.',
    },
  ],
  nextSteps: [
    'Rewrite the three experience bullets with real outcomes.',
    'Add two more details to the Task Manager App entry.',
    'Add GitHub and LinkedIn links to the header.',
    'Tailor the summary to each role you apply for.',
  ],
  disclaimer: 'This score is an automated estimate based on the criteria shown above. It does not guarantee ATS success, an interview or a job offer.',
  model: 'demo-data',
  generatedAt: new Date().toISOString(),
};

export const DEMO_JOB_DESCRIPTION = `Junior Frontend Developer
We are looking for a developer with React, JavaScript and TypeScript experience. Familiarity with REST APIs, Git and unit testing is required. Experience with Tailwind CSS is a plus. Good communication and teamwork skills.`;

export const DEMO_MATCH = {
  matchScore: 64,
  summary: 'The resume covers React, JavaScript and teamwork well. TypeScript, Git and testing are not mentioned.',
  matchingSkills: [
    { skill: 'React', evidence: 'Frontend Developer Intern working on a React dashboard', explicit: true },
    { skill: 'JavaScript', evidence: 'Listed under Programming Languages', explicit: true },
    { skill: 'Teamwork', evidence: 'Listed in skills; code reviews at internship', explicit: true },
    { skill: 'REST APIs', evidence: 'Node.js and Express project suggests API work', explicit: false },
  ],
  missingKeywords: [
    { keyword: 'TypeScript', importance: 'high', note: 'Required by the job; not found in the resume.' },
    { keyword: 'Git', importance: 'high', note: 'Required by the job; not found in the resume.' },
    { keyword: 'Unit testing', importance: 'medium', note: 'Required by the job; not found in the resume.' },
    { keyword: 'Tailwind CSS', importance: 'low', note: 'Listed as a plus.' },
  ],
  resumeOnlySkills: ['Python', 'SQL', 'MongoDB'],
  relevantQualifications: [
    { item: 'Frontend internship experience', status: 'met' },
    { item: 'Computer Science degree', status: 'met' },
    { item: 'Testing experience', status: 'not_found' },
  ],
  experienceAlignment: { level: 'moderate', explanation: 'Internship is directly relevant, but the job asks for testing and TypeScript experience that is not shown.' },
  recommendedKeywords: [
    { keyword: 'Git', howToAdd: 'Add to Skills only if you use it, for example "Git and GitHub".' },
    { keyword: 'REST APIs', howToAdd: 'If you built or consumed APIs in the Task Manager App, say so in that project.' },
  ],
  tailoringSuggestions: [
    'Mention the REST API work in your project bullets if it is true.',
    'Move React and JavaScript to the start of the Skills list.',
    'Do not add TypeScript or testing unless you have actually used them.',
  ],
  model: 'demo-data',
  generatedAt: new Date().toISOString(),
};
