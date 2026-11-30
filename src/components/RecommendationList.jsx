import React from 'react';
import { Lightbulb } from 'lucide-react';

export default function RecommendationList({ recommendations }) {
  if (!recommendations || recommendations.length === 0) {
    return (
      <p className="text-muted" style={{ fontSize: '0.88rem' }}>
        No specific recommendations generated for this resume.
      </p>
    );
  }

  return (
    <div className="recommendation-list">
      {recommendations.map((rec, index) => (
        <div key={`${rec.title}-${index}`} className="recommendation-item">
          <div className="recommendation-top">
            <span className="recommendation-title">
              <Lightbulb
                size={15}
                style={{
                  verticalAlign: '-2px',
                  marginRight: '6px',
                  color: 'var(--accent-primary)',
                }}
                aria-hidden="true"
              />
              {rec.title}
            </span>
            <span
              className={`status-pill ${
                rec.priority === 'high' ? 'moderate' : 'neutral'
              }`}
            >
              {rec.priority === 'high' ? 'Priority' : 'Suggestion'}
            </span>
          </div>
          <p className="recommendation-detail">{rec.detail}</p>
        </div>
      ))}
    </div>
  );
}
