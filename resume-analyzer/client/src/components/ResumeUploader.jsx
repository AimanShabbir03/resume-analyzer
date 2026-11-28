import { useRef, useState } from 'react';
import { UploadCloud, FileText, X, RefreshCw, AlertTriangle, Lock } from 'lucide-react';
import { uploadResume } from '../services/api.js';
import { formatBytes } from '../utils.js';
import LoadingState from './LoadingState.jsx';

const ALLOWED_EXT = ['pdf', 'docx'];

export default function ResumeUploader({ resume, maxFileSizeMB = 5, providerName, onParsed, onRemove, disabled }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | working | error
  const [progress, setProgress] = useState({ stage: 'uploading', percent: 0 });
  const [error, setError] = useState('');
  const [pendingFile, setPendingFile] = useState(null);

  const validate = (file) => {
    const ext = file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) return 'Unsupported file type. Please upload a PDF or DOCX file.';
    if (file.size === 0) return 'This file is empty. Please choose a different file.';
    if (file.size > maxFileSizeMB * 1024 * 1024) return `This file is larger than ${maxFileSizeMB} MB. Please upload a smaller file.`;
    return '';
  };

  const handleFile = async (file) => {
    if (!file || disabled) return;
    setPendingFile({ name: file.name, size: file.size });
    const problem = validate(file);
    if (problem) {
      setError(problem);
      setStatus('error');
      return;
    }
    setError('');
    setStatus('working');
    setProgress({ stage: 'uploading', percent: 0 });
    try {
      const parsed = await uploadResume(file, setProgress);
      setStatus('idle');
      onParsed(parsed);
    } catch (err) {
      setError(err.message || 'Something went wrong while reading the file.');
      setStatus('error');
    }
  };

  const onInputChange = (e) => {
    handleFile(e.target.files && e.target.files[0]);
    e.target.value = ''; // allows choosing the same file again
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files && e.dataTransfer.files[0]);
  };

  const reset = () => {
    setStatus('idle');
    setError('');
    setPendingFile(null);
    onRemove();
  };

  const browse = () => inputRef.current && inputRef.current.click();
  const hiddenInput = (
    <input ref={inputRef} type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden onChange={onInputChange} />
  );

  if (status === 'working') {
    const parsing = progress.stage === 'parsing';
    return (
      <div className="card">
        <div className="file-chip"><FileText size={20} aria-hidden="true" /><div><strong>{pendingFile?.name}</strong><span className="muted small">{formatBytes(pendingFile?.size)}</span></div></div>
        <LoadingState
          title={parsing ? 'Extracting text from your resume...' : 'Uploading your resume...'}
          hint={parsing ? 'Reading the document and finding sections.' : `${progress.percent}% uploaded`}
          percent={parsing ? undefined : progress.percent}
        />
      </div>
    );
  }

  if (resume && status !== 'error') {
    return (
      <div className="card">
        {hiddenInput}
        <div className="file-row">
          <div className="file-chip">
            <FileText size={22} aria-hidden="true" />
            <div>
              <strong>{resume.fileName}</strong>
              <span className="muted small">
                {resume.fileType.toUpperCase()} - {formatBytes(resume.fileSize)} - {resume.charCount.toLocaleString()} characters extracted
              </span>
            </div>
          </div>
          <div className="btn-row">
            <button className="btn btn-ghost" onClick={browse} disabled={disabled}><RefreshCw size={16} aria-hidden="true" /> Replace file</button>
            <button className="btn btn-ghost danger" onClick={reset}><X size={16} aria-hidden="true" /> Remove</button>
          </div>
        </div>
        {resume.truncated && <p className="notice warn small"><AlertTriangle size={15} aria-hidden="true" /> The document was very long, so only the first part was read.</p>}
      </div>
    );
  }

  return (
    <div className="card">
      {hiddenInput}
      <div
        className={`dropzone ${dragging ? 'dragging' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
        aria-label="Upload resume. Drag a file here or press Enter to browse."
        onClick={browse}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); browse(); } }}
      >
        <UploadCloud size={36} aria-hidden="true" />
        <h3>Drop your resume here</h3>
        <p className="muted">PDF or DOCX, up to {maxFileSizeMB} MB</p>
        <button type="button" className="btn btn-primary" onClick={(e) => { e.stopPropagation(); browse(); }}>Browse files</button>
      </div>
      {status === 'error' && (
        <div className="notice error" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          <div>
            <strong>{pendingFile ? `Could not use "${pendingFile.name}"` : 'Upload failed'}</strong>
            <span>{error}</span>
          </div>
        </div>
      )}
      <p className="privacy small muted"><Lock size={14} aria-hidden="true" /> Files are read on the server and deleted right away. When you click Analyze, the extracted text is sent to {providerName || 'the configured AI provider'}.</p>
    </div>
  );
}
