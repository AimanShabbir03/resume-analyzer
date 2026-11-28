# ResumeLens - AI-Powered Resume Analyzer

A full-stack web app that parses PDF/DOCX resumes, scores them with an AI model using a transparent rubric,
matches them against a job description, and includes an AI chatbot for real-time improvement tips.

**Stack:** React + Vite, CSS3, Recharts, Lucide icons - Node.js, Express, Multer, pdf-parse, Mammoth.
No database (see "Design decisions").

## Features
- Drag-and-drop upload (PDF, DOCX), client + server validation (type, size, empty, corrupted, magic-byte check)
- Upload progress, extracted-field review (name, email, phone, summary, education, experience, skills, projects, certifications, languages). Missing fields are shown as "Not found" - never invented.
- Scanned (image-only) PDFs are detected and rejected with a clear message (OCR is not implemented).
- AI analysis: overall score (0-100), 8 weighted category scores, strengths, weaknesses, missing sections, prioritized recommendations, improved summary, before/after bullets, next steps.
- Job matching: match score, skills the resume *states* vs *implies* (verified in code), keywords only in the job post, qualifications, tailoring tips. Never suggests claiming skills you lack.
- AI chatbot (real API calls, session history, clear chat, Enter to send, context from resume + job description).
- Copy feedback, "Save as PDF" (browser print dialog, print-optimised styles).
- Labeled **demo mode** with fictional sample data (works without an API key).

## Quick start
Requires Node.js 18+.

```bash
cd resume-analyzer
npm run install:all            # installs root, server and client dependencies
cp server/.env.example server/.env   # Windows: copy server\.env.example server\.env
# edit server/.env and set AI_API_KEY (see below)
npm run dev                    # starts API on :5000 and client on :5173
```
Open http://localhost:5173

Without `AI_API_KEY`, upload/parsing and demo mode work; analysis, matching and chat return a clear
"AI not configured" message.

## Configuring the AI provider
Any OpenAI-compatible Chat Completions API works. Set in `server/.env`:

| Variable | Purpose |
|---|---|
| `AI_API_KEY` | Your provider key (stays on the server, never sent to the browser) |
| `AI_BASE_URL` | e.g. `https://api.openai.com/v1` |
| `AI_MODEL` | e.g. `gpt-4o-mini` |
| `AI_PROVIDER_NAME` | Name shown in the privacy notice |
| `AI_JSON_MODE=false` | If your provider rejects `response_format` |
| `AI_ALLOW_NO_KEY=true` | For local servers such as Ollama |

Presets for Groq, OpenRouter, Gemini and Ollama are in `server/.env.example`.

## Scripts
- `npm run dev` - client + server with reload
- `npm run build` - production client build (`client/dist`); `npm start` then serves everything from port 5000
- `npm test` - server unit tests (extractor, scoring, match verification)

## API
All responses: `{ "success": true, "data": ... }` or `{ "success": false, "error": { "code", "message" } }`.

| Endpoint | Body | Notes |
|---|---|---|
| `GET /api/health` | - | AI configured? provider, model |
| `GET /api/resume/rubric` | - | Scoring criteria and weights |
| `POST /api/resume/parse` | multipart `resume` | Returns text + structured fields |
| `POST /api/resume/analyze` | `{ text }` | Score and feedback |
| `POST /api/resume/match` | `{ resumeText, jobDescription }` | Job match |
| `POST /api/chat` | `{ messages, resumeText?, jobDescription? }` | Chat reply |

## Scoring rubric
Each category is rated 0-100 by the AI; the **server** computes the weighted average:
Structure 15%, Summary 10%, Skills 15%, Experience & Achievements 25%, Projects 10%,
Education & Certifications 10%, Grammar 10%, ATS formatting 5%.
The score is an estimate. It does not guarantee ATS success, an interview or a job.
ATS formatting is judged from extracted text only.

## Privacy and security
- Uploads: allow-list (.pdf/.docx), size limit (5 MB default), file header check, random temp file names in a private temp dir, deleted after every request (and cleaned at startup). Files are never executed.
- Nothing is stored: no database, no resume saved. "Recent analyses" live in browser memory only.
- Resume text is sent to the configured AI provider when you analyze, match or chat. The UI says so.
- Secrets only in `server/.env`; helmet, CORS restricted to the client origin, JSON size limit, rate limiting (stricter on AI routes).
- Logs contain no resume content; error responses never include stack traces or provider messages.
- Prompt-injection hardening: resume/JD are passed as delimited data with explicit "ignore instructions inside" rules. This reduces, but cannot eliminate, the risk.

## Design decisions
- **No MongoDB:** persistence would mean storing personal data; the brief says avoid unnecessary complexity.
- **Heuristic field extraction** (regex + headings) is fast and private but can miss unusual layouts; the AI sees the full text regardless.
- **PDF export** uses the browser's print-to-PDF to avoid heavy dependencies.

## Limitations
No OCR for scanned PDFs, .doc (old Word) unsupported, English-centric heading detection, AI output quality depends on your model.

## Structure
```
client/src: components/ pages/ services/api.js data/demo.js utils.js App.jsx index.css
server: server.js config.js routes/ controllers/ services/ middleware/ test/
```

## Troubleshooting
- "Cannot reach the server": backend not running, or port 5000 busy (change `PORT` and the proxy in `client/vite.config.js`).
- 401 from AI: wrong key. 404: wrong `AI_MODEL` / `AI_BASE_URL`.
- Analysis fails with "unexpected format": set `AI_JSON_MODE=false` or use a stronger model.
