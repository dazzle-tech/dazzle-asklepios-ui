import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ButtonGroup, Button } from 'rsuite';
import { LuSparkles, LuClock3 } from 'react-icons/lu';
import MyModal from '@/components/MyModal/MyModal';
import MyButton from '@/components/MyButton/MyButton';
import Translate from '@/components/Translate';
import { useAppDispatch } from '@/hooks';
import { notify } from '@/utils/uiReducerActions';
import { useLazyGetPatientTimelineQuery } from '@/services/patients/patientTimelineService';
import type { TimelineEvent } from '@/types/model-types-new';
import './styles.less';

interface PatientTimelineModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  patientId: number | null;
  patientLabel?: string;
}

type Category = 'clinical' | 'labs' | 'meds';
type Range = '24h' | '7d' | '30d' | '1y' | 'all';
type StoryEvent = TimelineEvent & { id: string; time: number };

const DAY_MS = 864e5;
const RANGES: Range[] = ['24h', '7d', '30d', '1y', 'all'];
const RANGE_MS: Record<Range, number | null> = { '24h': DAY_MS, '7d': 7 * DAY_MS, '30d': 30 * DAY_MS, '1y': 365 * DAY_MS, all: null };
const CATEGORIES: Array<{ id: 'all' | Category; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'clinical', label: 'Clinical' },
  { id: 'labs', label: 'Labs & Vitals' },
  { id: 'meds', label: 'Meds' }
];

// Event types from the timeline service and their card category, as in the prototype
const TYPE_META: Record<string, { label: string; cat: Category }> = {
  vital: { label: 'Vital', cat: 'labs' },
  lab: { label: 'Lab', cat: 'labs' },
  admission: { label: 'Admission', cat: 'clinical' },
  procedure: { label: 'Procedure', cat: 'clinical' },
  diagnosis: { label: 'Diagnosis', cat: 'clinical' },
  allergy: { label: 'Allergy', cat: 'clinical' },
  medication: { label: 'Medication', cat: 'meds' },
  symptom: { label: 'Symptom', cat: 'clinical' }
};
const CATEGORY_LABEL: Record<Category, string> = { clinical: 'Clinical', labs: 'Labs & Vitals', meds: 'Meds' };

// Optional chaining keeps a broken event from crashing the whole timeline
const metaOf = (event?: TimelineEvent) =>
  TYPE_META[String(event?.event_type || '').toLowerCase()] ?? {
    label: event?.event_type || 'Event',
    cat: 'clinical' as Category
  };
const isHigh = (event?: TimelineEvent) => String(event?.clinical_importance).toLowerCase() === 'high';
const importanceRank = (event?: TimelineEvent) => {
  const value = String(event?.clinical_importance).toLowerCase();
  return value === 'high' ? 0 : value === 'medium' ? 1 : 2;
};
const dayKey = (time: number) => new Date(time).toISOString().slice(0, 10);
const formatDate = (time: number) =>
  new Date(time).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

// The value of a vital or lab, read from its title or description
const extractValue = (event: TimelineEvent) => {
  const type = String(event.event_type).toLowerCase();
  if (type !== 'vital' && type !== 'lab') return '';
  const match = (event.title || event.description || '').match(
    /(\d+(?:[./]\d+)*)(?:\s*(ng\/mL|mg\/dL|g\/dL|bpm|°C|%|10\^9\/L))?/i
  );
  return match ? match[1] + (match[2] ? ` ${match[2]}` : '') : '';
};

const PatientTimelineModal: React.FC<PatientTimelineModalProps> = ({ open, setOpen, patientId, patientLabel }) => {
  const dispatch = useAppDispatch();
  const [getPatientTimeline, { data, isFetching, isUninitialized, isError }] = useLazyGetPatientTimelineQuery();
  const [range, setRange] = useState<Range>('30d');
  const [category, setCategory] = useState<'all' | Category>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set());
  const scrollRef = useRef<HTMLDivElement>(null);

  const load = () => {
    if (patientId) getPatientTimeline(patientId);
  };

  useEffect(() => {
    if (!open) return;
    setRange('30d');
    setCategory('all');
    setSelectedId(null);
    setExpandedDays(new Set());
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, patientId]);

  // Events with a valid date, each with a stable id
  const events = useMemo<StoryEvent[]>(
    () =>
      (data?.timeline ?? [])
        // The AI service can return empty entries; they are dropped here
        .filter((event): event is TimelineEvent => !!event && typeof event === 'object')
        .map((event, index) => ({ ...event, id: `${index}-${event.event_type}-${event.date}`, time: Date.parse(event.date) }))
        .filter(event => !Number.isNaN(event.time)),
    [data]
  );

  // The range counts back from the latest event, not from today
  const view = useMemo(() => {
    if (!events.length) return null;
    const times = events.map(event => event.time);
    const max = Math.max(...times);
    const min = Math.min(...times);
    const span = RANGE_MS[range];
    return { min: span ? Math.max(min, max - span) : min, max };
  }, [events, range]);

  const filtered = useMemo(() => {
    if (!view) return [];
    return events
      .filter(event => event.time >= view.min && event.time <= view.max)
      .filter(event => category === 'all' || metaOf(event).cat === category)
      .sort((a, b) => b.time - a.time);
  }, [events, view, category]);

  const days = useMemo(() => {
    const map = new Map<string, { key: string; time: number; events: StoryEvent[] }>();
    filtered.forEach(event => {
      const key = dayKey(event.time);
      const day = map.get(key) ?? { key, time: event.time, events: [] };
      day.events.push(event);
      map.set(key, day);
    });
    // Array.from, not [...map.values()]: the loose build turns that spread into [iterator]
    return Array.from(map.values()).sort((a, b) => b.time - a.time);
  }, [filtered]);

  const highlights = useMemo(
    () => events.filter(isHigh).sort((a, b) => b.time - a.time).slice(0, 3),
    [events]
  );

  const selected = events.find(event => event.id === selectedId) ?? null;
  const nearby = selected
    ? events.filter(event => event.id !== selected.id && Math.abs(event.time - selected.time) <= 3 * DAY_MS).slice(0, 4)
    : [];

  const scrollToEvent = (id: string) => {
    setTimeout(() => {
      scrollRef.current
        ?.querySelector(`[data-event-id="${CSS.escape(id)}"]`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 40);
  };

  const selectEvent = (id: string) => {
    const target = events.find(event => event.id === id);
    if (!target) return;
    setSelectedId(id);
    // Opens the day so the selected card is visible
    setExpandedDays(prev => new Set(prev).add(dayKey(target.time)));
    scrollToEvent(id);
  };

  const copyEvent = async (event: StoryEvent) => {
    try {
      await navigator.clipboard.writeText(`${event.title}\n${event.description}\n${event.date} · ${event.source}`);
      dispatch(notify({ msg: 'Copied', sev: 'success' }));
    } catch {
      dispatch(notify({ msg: 'Copy failed', sev: 'warning' }));
    }
  };

  // High importance first; a day with many events shows the high ones (at least 2) until expanded
  const visibleForDay = (day: { key: string; events: StoryEvent[] }) => {
    const sorted = [...day.events].sort((a, b) => importanceRank(a) - importanceRank(b));
    const expanded = expandedDays.has(day.key) || sorted.length <= 3 || sorted.some(event => event.id === selectedId);
    if (expanded) return { shown: sorted, hidden: 0 };
    const high = sorted.filter(isHigh);
    const others = sorted.filter(event => !isHigh(event));
    const fill = Math.max(0, 2 - high.length);
    return { shown: [...high, ...others.slice(0, fill)], hidden: Math.max(0, others.length - fill) };
  };

  const missingPatient = open && !patientId;
  const loading = !missingPatient && (isFetching || (open && isUninitialized));
  const phase = missingPatient ? 'missing' : loading ? 'loading' : isError ? 'error' : 'result';

  const renderOverlay = () => {
    if (phase === 'missing') {
      return (
        <div className="ptl-state">
          <Translate>No patient selected.</Translate>
        </div>
      );
    }
    if (phase === 'loading') {
      return (
        <div className="ptl-state" role="status" aria-label="Building timeline">
          <span className="ptl-orb" aria-hidden="true">
            <LuSparkles size={18} />
          </span>
          <span className="ptl-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="ptl-muted">
            <Translate>This can take a few minutes, please wait...</Translate>
          </span>
        </div>
      );
    }
    if (phase === 'error') {
      return (
        <div className="ptl-state">
          <strong>
            <Translate>Timeline unavailable</Translate>
          </strong>
          <span className="ptl-muted">
            <Translate>Unable to build timeline.</Translate>
          </span>
          <MyButton onClick={load}>Retry</MyButton>
        </div>
      );
    }
    if (!events.length) {
      return (
        <div className="ptl-state ptl-muted">
          <Translate>No timeline-worthy events found for this patient.</Translate>
        </div>
      );
    }
    if (!filtered.length) {
      return (
        <div className="ptl-state ptl-muted">
          <Translate>No events in this range or category. Widen the range or choose All.</Translate>
        </div>
      );
    }
    return null;
  };

  const overlay = renderOverlay();
  const keyStory = (data?.summary || 'Chronological timeline ready.').split(/(?<=\.)\s+/)[0];

  return (
    <MyModal
      open={open}
      setOpen={setOpen}
      size="980px"
      bodyheight="78vh"
      hideActionBtn
      cancelButtonLabel="Close"
      title={
        <div className="ptl-title">
          <LuClock3 className="ptl-title__icon" size={18} />
          <span>
            <Translate>AI Patient Timeline</Translate>
          </span>
          <span className="ptl-ai-chip">
            <Translate>Generated by AI</Translate>
          </span>
          {patientLabel && <span className="ptl-title__sub">{patientLabel}</span>}
        </div>
      }
      content={
        <div className="ptl">
          <div className="ptl-toolbar">
            <ButtonGroup size="xs" className="ptl-seg">
              {RANGES.map(value => (
                <Button key={value} active={range === value} onClick={() => setRange(value)}>
                  {value === 'all' ? 'All' : value}
                </Button>
              ))}
            </ButtonGroup>
            <span className="ptl-muted ptl-range-meta">
              {phase === 'result' && view
                ? `${filtered.length} ${filtered.length === 1 ? 'event' : 'events'} · ${formatDate(view.min)} → ${formatDate(view.max)}`
                : '—'}
            </span>
            <ButtonGroup size="xs" className="ptl-seg ptl-seg--cat">
              {CATEGORIES.map(item => (
                <Button key={item.id} active={category === item.id} onClick={() => setCategory(item.id)}>
                  <Translate>{item.label}</Translate>
                </Button>
              ))}
            </ButtonGroup>
          </div>

          {phase === 'result' && events.length > 0 && (
            <div className="ptl-insight">
              <div>
                <strong className="ptl-insight__label">
                  <Translate>Key story:</Translate>
                </strong>{' '}
                {keyStory}
              </div>
              {highlights.length > 0 && (
                <div className="ptl-pins">
                  {highlights.map(event => (
                    <button key={event.id} type="button" className="ptl-pin" onClick={() => selectEvent(event.id)}>
                      <span className="ptl-pin__dot">●</span>
                      {event.title}
                    </button>
                  ))}
                </div>
              )}
              <div className="ptl-disclaimer">
                <Translate>AI-assisted extraction — verify against the source chart before clinical decisions.</Translate>
              </div>
            </div>
          )}

          <div className={`ptl-grid${selected ? ' ptl-grid--open' : ''}`}>
            <div className={`ptl-story${phase === 'loading' ? ' ptl-story--loading' : ''}`}>
              {phase === 'result' && filtered.length > 0 && view && (
                <div className="ptl-overview">
                  <div className="ptl-overview__label">
                    <Translate>Story overview</Translate>
                  </div>
                  <div className="ptl-overview__track">
                    <span className="ptl-overview__axis" aria-hidden="true" />
                    {filtered.map(event => {
                      const span = Math.max(1, view.max - view.min);
                      const left = Math.max(2, Math.min(98, ((event.time - view.min) / span) * 100));
                      return (
                        <button
                          key={event.id}
                          type="button"
                          className={`ptl-overview__dot${isHigh(event) ? ' ptl-overview__dot--high' : ''}${
                            event.id === selectedId ? ' ptl-overview__dot--on' : ''
                          }`}
                          style={{ left: `${left}%` }}
                          title={`${event.title} · ${formatDate(event.time)}`}
                          onClick={() => selectEvent(event.id)}
                        />
                      );
                    })}
                  </div>
                  <div className="ptl-overview__ticks">
                    <span>{formatDate(view.min)}</span>
                    <span>{formatDate(view.max)}</span>
                  </div>
                </div>
              )}

              <div className="ptl-scroll" ref={scrollRef}>
                {phase === 'result' && filtered.length > 0 && (
                  <div className="ptl-list">
                    {days.map(day => {
                      const { shown, hidden } = visibleForDay(day);
                      const date = new Date(day.time);
                      return (
                        <div key={day.key} className="ptl-day">
                          <div className="ptl-day__date">
                            <b>
                              {date.getDate()} {date.toLocaleDateString(undefined, { month: 'short' })}
                            </b>
                            {date.getFullYear()}
                          </div>
                          <div className="ptl-day__cards">
                            {shown.map(event => {
                              const meta = metaOf(event);
                              const value = extractValue(event);
                              return (
                                <button
                                  key={event.id}
                                  type="button"
                                  data-event-id={event.id}
                                  className={`ptl-card ptl-card--${meta.cat}${isHigh(event) ? ' ptl-card--high' : ''}${
                                    selectedId === event.id ? ' ptl-card--on' : ''
                                  }${selectedId && selectedId !== event.id ? ' ptl-card--dim' : ''}`}
                                  onClick={() => selectEvent(event.id)}
                                >
                                  <span className="ptl-card__top">
                                    <span className="ptl-card__cat">{meta.label}</span>
                                    <span className="ptl-muted">Source: {event.source}</span>
                                    <span className={`ptl-card__imp${isHigh(event) ? ' ptl-card__imp--high' : ''}`}>
                                      {isHigh(event) ? '● high' : event.clinical_importance}
                                    </span>
                                  </span>
                                  <span className="ptl-card__name">{event.title}</span>
                                  {value && <span className="ptl-card__val">{value}</span>}
                                </button>
                              );
                            })}
                            {hidden > 0 && (
                              <MyButton
                                appearance="ghost"
                                onClick={() => setExpandedDays(prev => new Set(prev).add(day.key))}
                              >
                                {`Show ${hidden} more on this day`}
                              </MyButton>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              {overlay && <div className="ptl-overlay">{overlay}</div>}
            </div>

            {selected && (
              <div className="ptl-inspector" aria-live="polite">
                <div className="ptl-inspector__head">
                  <strong>
                    <Translate>Event detail</Translate>
                  </strong>
                  <MyButton appearance="subtle" onClick={() => setSelectedId(null)}>
                    ×
                  </MyButton>
                </div>
                <div className="ptl-inspector__body">
                  <span className={`ptl-type ptl-type--${metaOf(selected).cat}`}>{metaOf(selected).label}</span>
                  <div className="ptl-inspector__title">{selected.title}</div>
                  <div className="ptl-inspector__desc">{selected.description}</div>
                  <div className="ptl-cells">
                    <div className="ptl-cell">
                      <span>
                        <Translate>Date</Translate>
                      </span>
                      <strong>{formatDate(selected.time)}</strong>
                    </div>
                    <div className="ptl-cell">
                      <span>
                        <Translate>Importance</Translate>
                      </span>
                      <strong>{selected.clinical_importance}</strong>
                    </div>
                    <div className="ptl-cell">
                      <span>
                        <Translate>Source</Translate>
                      </span>
                      <strong>{selected.source}</strong>
                    </div>
                    <div className="ptl-cell">
                      <span>
                        <Translate>Category</Translate>
                      </span>
                      <strong>{CATEGORY_LABEL[metaOf(selected).cat]}</strong>
                    </div>
                  </div>
                  {nearby.length > 0 && (
                    <div className="ptl-nearby">
                      <div className="ptl-nearby__label">
                        <Translate>Nearby (±3 days)</Translate>
                      </div>
                      {nearby.map(event => (
                        <button key={event.id} type="button" className="ptl-nearby__item" onClick={() => selectEvent(event.id)}>
                          {event.title}
                          <small>
                            {formatDate(event.time)} · {event.event_type}
                          </small>
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="ptl-inspector__actions">
                    <MyButton appearance="link" onClick={() => copyEvent(selected)}>
                      Copy
                    </MyButton>
                    <MyButton appearance="link" onClick={() => scrollToEvent(selected.id)}>
                      Jump to card
                    </MyButton>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      }
    />
  );
};

export default PatientTimelineModal;
