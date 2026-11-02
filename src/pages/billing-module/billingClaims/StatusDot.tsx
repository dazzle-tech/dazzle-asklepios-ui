import React from 'react';

import { formatEnumString } from '@/utils';

type StatusDotProps = {
  status?: string | null;
  color: string;
};

/** A status label led by a dot in the status colour. */
const StatusDot: React.FC<StatusDotProps> = ({ status, color }) => {
  if (!status) return <>-</>;
  return (
    <span className="bc-status-dot">
      <span className="bc-status-dot__mark" style={{ backgroundColor: color }} aria-hidden />
      {formatEnumString(status) || status}
    </span>
  );
};

export default StatusDot;
