import { scoreBand } from '../utils.js';

/** Circular score ring. The band is always written out ("Strong", "Fair", "Needs work"). */
export default function ScoreCard({ score, title, caption, size = 150 }) {
  const band = scoreBand(score);
  const stroke = 12;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - Math.max(0, Math.min(100, score)) / 100);

  return (
    <div className="score-card">
      <div className="ring" style={{ width: size, height: size }} role="img" aria-label={`${title}: ${score} out of 100, ${band.label}`}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle className="ring-track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" />
          <circle
            className={`ring-value tone-${band.tone}`}
            cx={size / 2}
            cy={size / 2}
            r={r}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        <div className="ring-center">
          <span className="ring-number">{score}</span>
          <span className="ring-max">/ 100</span>
        </div>
      </div>
      <div className="score-meta">
        <h3>{title}</h3>
        <span className={`badge tone-${band.tone}`}>{band.label}</span>
        {caption && <p className="muted small">{caption}</p>}
      </div>
    </div>
  );
}
