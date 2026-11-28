// All calls go to the Express backend. No API keys exist in the browser.
const BASE = import.meta.env.VITE_API_URL || '';

export class ApiError extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
  }
}

const NETWORK_MESSAGE = 'Cannot reach the server. Make sure the backend is running (npm run dev) and try again.';

function unwrap(payload, status) {
  if (payload && payload.success) return payload.data;
  const err = payload && payload.error;
  throw new ApiError(err?.message || `Request failed (${status}).`, err?.code || 'REQUEST_FAILED');
}

async function request(path, options) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, options);
  } catch {
    throw new ApiError(NETWORK_MESSAGE, 'NETWORK');
  }
  let payload = null;
  try {
    payload = await res.json();
  } catch {
    /* non-JSON response */
  }
  return unwrap(payload, res.status);
}

const postJson = (path, body) =>
  request(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export const getHealth = () => request('/api/health');
export const analyzeResume = (text) => postJson('/api/resume/analyze', { text });
export const matchJob = (resumeText, jobDescription) => postJson('/api/resume/match', { resumeText, jobDescription });
export const sendChat = (messages, resumeText, jobDescription) =>
  postJson('/api/chat', { messages, resumeText, jobDescription });

/** Upload with real progress. onProgress receives { stage: 'uploading' | 'parsing', percent }. */
export function uploadResume(file, onProgress) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append('resume', file);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${BASE}/api/resume/parse`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.({ stage: 'uploading', percent: Math.round((e.loaded / e.total) * 100) });
    };
    xhr.upload.onload = () => onProgress?.({ stage: 'parsing', percent: 100 });
    xhr.onerror = () => reject(new ApiError(NETWORK_MESSAGE, 'NETWORK'));
    xhr.onload = () => {
      let payload = null;
      try {
        payload = JSON.parse(xhr.responseText);
      } catch {
        /* ignore */
      }
      try {
        resolve(unwrap(payload, xhr.status));
      } catch (err) {
        reject(err);
      }
    };
    xhr.send(form);
  });
}
