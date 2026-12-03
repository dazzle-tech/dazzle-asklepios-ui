/**
 * Shared date helpers for the Dental Chart UI. Timestamps from the API (ISO instants) are shown in
 * the user's local timezone and are never rendered raw.
 */

export const UNKNOWN_DATE_LABEL = 'Unknown date';

/** Parses an ISO instant, epoch or Date; returns null when missing or invalid. */
export const parseChartDate = (value?: string | number | Date | null): Date | null => {
  if (value == null || value === '') return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * The moment a chart's visit happened: the chart's own timestamp, else the encounter's local
 * date (+ time). Used for both labels and sorting so they always agree.
 */
export const chartTimestamp = (chart: any): Date | null => {
  const created = parseChartDate(chart?.chartDate);
  if (created) return created;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(chart?.encounterDate ?? '');
  if (!m) return null;
  const t = /^(\d{2}):(\d{2})/.exec(chart?.encounterTime ?? '');
  return new Date(
    Number(m[1]),
    Number(m[2]) - 1,
    Number(m[3]),
    t ? Number(t[1]) : 0,
    t ? Number(t[2]) : 0
  );
};

/** "November 30, 2026" */
export const formatChartDate = (date: Date | null): string =>
  date
    ? date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : UNKNOWN_DATE_LABEL;

/** "November 30, 2026 | 10:17 AM" (date only when there is no usable time) */
export const formatChartDateTime = (date: Date | null): string => {
  if (!date) return UNKNOWN_DATE_LABEL;
  const time = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
  return `${formatChartDate(date)} | ${time}`;
};

/** Newest first, by real timestamp; undated charts last; id breaks ties. */
export const compareChartsNewestFirst = (a: any, b: any): number => {
  const ta = chartTimestamp(a)?.getTime();
  const tb = chartTimestamp(b)?.getTime();
  if (ta != null && tb != null && ta !== tb) return tb - ta;
  if (ta == null && tb != null) return 1;
  if (ta != null && tb == null) return -1;
  return Number(b?.id ?? b?.sourceChartId ?? 0) - Number(a?.id ?? a?.sourceChartId ?? 0);
};
