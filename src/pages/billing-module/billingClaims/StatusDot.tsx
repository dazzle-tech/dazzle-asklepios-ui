import React from 'react';

import { formatEnumString } from '@/utils';

type StatusDotProps = {
  status?: string | null;
  /** Shown as is instead of the formatted status, e.g. a status label sent by the server. */
  label?: string | null;
  color: string;
};

/** A status label led by a dot in the status colour. */
const StatusDot: React.FC<StatusDotProps> = ({ status, label, color }) => {
  if (!status) return <>-</>;
  return (
    <span className="bc-status-dot">
      <span className="bc-status-dot__mark" style={{ backgroundColor: color }} aria-hidden />
      {label || formatEnumString(status) || status}
    </span>
  );
};

export default StatusDot;
