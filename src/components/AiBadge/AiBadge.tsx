import React from 'react';
import './styles.less';

type AiBadgeProps = {
  size?: 'sm' | 'md';
  // Distance from the parent's top and end corner, in px (negative sits outside)
  offset?: number;
  color?: string;
  className?: string;
};

// Small "AI" circle pinned to the corner of an AI feature; the parent must be position: relative
const AiBadge: React.FC<AiBadgeProps> = ({ size = 'sm', offset = -5, color, className }) => (
  <span
    className={['app-ai-badge', `app-ai-badge--${size}`, className].filter(Boolean).join(' ')}
    style={{ '--app-ai-badge-offset': `${offset}px`, ...(color ? { '--app-ai-badge-color': color } : {}) } as React.CSSProperties}
    aria-hidden="true"
  >
    AI
  </span>
);

export default AiBadge;
