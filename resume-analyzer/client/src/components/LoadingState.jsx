import { Loader2 } from 'lucide-react';

export default function LoadingState({ title, hint, percent }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <Loader2 className="spin" size={22} aria-hidden="true" />
      <div className="loading-text">
        <strong>{title}</strong>
        {hint && <span>{hint}</span>}
        {typeof percent === 'number' && (
          <div className="progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
            <div className="progress-bar" style={{ width: `${percent}%` }} />
          </div>
        )}
      </div>
    </div>
  );
}
