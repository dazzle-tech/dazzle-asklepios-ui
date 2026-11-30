import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { Panel, SelectPicker } from 'rsuite';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTooth,
  faClockRotateLeft,
  faXmark,
  faSpinner,
  faCircleInfo
} from '@fortawesome/free-solid-svg-icons';

import Translate from '@/components/Translate';
import MyButton from '@/components/MyButton/MyButton';
import MyTable from '@/components/MyTable';
import DentalChart from '@/components/NewDentalChart';

import { newApDentalChartTooth } from '@/types/model-types-constructor';
import { toothDisplayLabel } from '@/utils/toothNumber';
import {
  chartTimestamp,
  compareChartsNewestFirst,
  formatChartDate,
  formatChartDateTime,
  parseChartDate
} from '@/utils/dentalChartDates';

import { useAppDispatch } from '@/hooks';
import {
  dentalChartService,
  useGetChartByIdQuery
} from '@/services/dental/dentalChartService';
import { useIsAmendmentOpen } from '@/pages/encounter/useIsAmendmentOpen';
import EditTeethModal from './EditTeethModal';
import InventoryHistoryModal from './InventoryHistoryModal';
import { useGetAllDentalActionsQuery } from '@/services/setup/dental-action/dentalActionService';
import { useGetAllCdtQuery } from '@/services/setup/cdtCodeService';
import { useGetServicesByCategoryQuery } from '@/services/setup/serviceService';

import './ChartTab.less';

const EMPTY_VALUE = '—';

/** Picker value that opens the list of every chart of the patient (not a chart id). */
const ALL_CHARTS = 'ALL_PATIENT_CHARTS';

/** Newest first (real timestamp); the label always carries date and local time. */
const buildChartOptions = (charts: any[]) =>
  [...(charts ?? [])].sort(compareChartsNewestFirst).map(c => ({
    ...c,
    label: `Visit – ${formatChartDateTime(chartTimestamp(c))}${
      c.encounterNumber ? ` (${c.encounterNumber})` : ''
    }`
  }));

const sourceLabel = (dateText: string, number?: string | null) =>
  `${dateText}${number ? ` (${number})` : ''}`;

/**
 * Read-only, in-memory view that merges the findings of every chart of the patient onto the active
 * chart's tooth layout. Source charts are never modified and the result is never saved; each action
 * keeps the visit (date / encounter) it was recorded in. Carried-forward copies and identical
 * existing findings are shown once, attributed to the earliest visit.
 */
const buildUnifiedChart = (base: any, sources: { chart: any; info: any }[]) => {
  const ordered = [...sources].sort((a, b) =>
    compareChartsNewestFirst({ ...b.info, id: b.chart.id }, { ...a.info, id: a.chart.id })
  );
  const seenOrigins = new Set<string>();
  const seenFindings = new Set<string>();
  const actionsByTooth: Record<string, any[]> = {};
  const historyByTooth: Record<string, any[]> = {};
  const servicesByTooth: Record<string, any[]> = {};
  const cdtsByTooth: Record<string, any[]> = {};
  const baseByNumber: Record<string, any> = {};
  (base?.teeth ?? []).forEach((t: any) => {
    baseByNumber[t.toothNumber] = t;
  });
  const push = (map: Record<string, any[]>, key: string, item: any) => {
    (map[key] ??= []).push(item);
  };

  ordered.forEach(({ chart, info }) => {
    const stamp = chartTimestamp(info);
    const date = formatChartDateTime(stamp);
    const source = {
      sourceChartId: chart.id,
      sourceEncounterId: info?.encounterId ?? chart.encounterId,
      sourceEncounterNumber: info?.encounterNumber ?? null,
      sourceDate: date,
      sourceTimestamp: stamp?.getTime() ?? 0,
      sourceLabel: sourceLabel(date, info?.encounterNumber)
    };
    const allTeeth = [...(chart.teeth ?? []), ...(chart.inactiveTeeth ?? [])];
    allTeeth.forEach((tooth: any) => {
      const number = tooth.toothNumber;
      (tooth.actions ?? []).forEach((a: any) => {
        const origin = String(a.carriedFromActionId ?? a.id);
        if (seenOrigins.has(origin)) return;
        if (a.existing) {
          const key = [number, a.dentalActionId, a.surface, a.cdtCodeId, a.note].join('|');
          if (seenFindings.has(key)) return;
          seenFindings.add(key);
        }
        seenOrigins.add(origin);
        push(actionsByTooth, number, { ...a, toothNumber: number, ...source });
      });
      (tooth.history ?? []).forEach((h: any) =>
        push(historyByTooth, number, { ...h, ...source })
      );
      (tooth.services ?? []).forEach((sv: any) =>
        push(servicesByTooth, number, { ...sv, ...source })
      );
      (tooth.cdts ?? []).forEach((c: any) => push(cdtsByTooth, number, { ...c, ...source }));
    });
  });

  const dedupeById = (list: any[] = []) => {
    const seen = new Set<string>();
    return list.filter(i => {
      if (i.id == null) return true;
      const k = String(i.id);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  };

  const teeth = (base?.teeth ?? []).map((tooth: any) => ({
    ...tooth,
    actions: (actionsByTooth[tooth.toothNumber] ?? []).map(a => ({ ...a, toothId: tooth.id })),
    history: dedupeById(historyByTooth[tooth.toothNumber]).map(h => ({ ...h, toothId: tooth.id })),
    services: dedupeById(servicesByTooth[tooth.toothNumber]).map(sv => ({ ...sv, toothId: tooth.id })),
    cdts: dedupeById(cdtsByTooth[tooth.toothNumber])
  }));

  // Findings on teeth that are no longer in the active inventory stay visible in the table.
  const orphanActions = Object.keys(actionsByTooth)
    .filter(n => !baseByNumber[n])
    .flatMap(n => actionsByTooth[n]);
  const chartActions = [...teeth.flatMap((t: any) => t.actions), ...orphanActions].sort(
    (a: any, b: any) =>
      b.sourceTimestamp - a.sourceTimestamp ||
      Number(b.sourceChartId) - Number(a.sourceChartId) ||
      Number(b.id) - Number(a.id)
  );

  // Not tied to any single encounter: no encounter id and no chart timestamp.
  return { ...base, unified: true, encounterId: null, chartDate: null, teeth, chartActions };
};

const SURFACE_LABELS: Record<string, string> = {
  MESIAL: 'Mesial',
  DISTAL: 'Distal',
  BUCCAL: 'Buccal',
  LINGUAL: 'Lingual',
  OCCLUSAL: 'Occlusal',
  INCISAL: 'Incisal',
  PALATAL: 'Palatal',
  LABIAL: 'Labial',
  FACIAL: 'Facial',
  WHOLE_TOOTH: 'Whole Tooth'
};

type ChartViewportProps = {
  children: React.ReactNode;
  layoutKey: string;
};

/**
 * Fits the complete chart into the available width.
 * The transformed height is reserved so the next section stays below it.
 */
const ChartViewport = ({
  children,
  layoutKey
}: ChartViewportProps) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const [size, setSize] = useState({
    scale: 1,
    height: 0,
    width: 0
  });

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;

    if (!viewport || !content) return;

    let frame = 0;
    let disposed = false;

    const measure = () => {
      if (disposed) return;

      const availableWidth = viewport.clientWidth;
      const naturalWidth = Math.max(
        content.scrollWidth,
        content.offsetWidth
      );
      const naturalHeight = Math.max(
        content.scrollHeight,
        content.offsetHeight
      );

      if (!availableWidth || !naturalWidth || !naturalHeight) return;

      const scale = Math.min(1, availableWidth / naturalWidth);

      const next = {
        scale,
        height: Math.ceil(naturalHeight * scale),
        width: Math.ceil(naturalWidth * scale)
      };

      setSize(previous =>
        previous.scale === next.scale &&
        previous.height === next.height &&
        previous.width === next.width
          ? previous
          : next
      );
    };

    const scheduleMeasure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    const observer = new ResizeObserver(scheduleMeasure);

    observer.observe(viewport);
    observer.observe(content);

    content.addEventListener('load', scheduleMeasure, true);
    window.addEventListener('resize', scheduleMeasure);

    document.fonts?.ready.then(() => {
      if (!disposed) scheduleMeasure();
    });

    scheduleMeasure();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      content.removeEventListener('load', scheduleMeasure, true);
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [layoutKey]);

  return (
    <div
      ref={viewportRef}
      className="dct-chart-viewport"
      style={{ height: size.height || undefined }}
    >
      <div
        className="dct-chart-position"
        style={{
          width: size.width || undefined,
          height: size.height || undefined
        }}
      >
        <div
          ref={contentRef}
          className="dct-chart-content"
          style={{
            transform: `scale(${size.scale})`
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

const ChartTab = ({
  currentChart,
  setCurrentChart,
  originalChart,
  previousCharts,
  selectedPreviousChartId,
  setSelectedPreviousChartId,
  selectedTooth,
  setSelectedTooth,
  cancelPreviousChartView,
  treatmentPlanTrigger,
  setTreatmentPlanTrigger,
  isLoading,
  patient,
  encounter
}) => {
  const dentalActionsRes = useGetAllDentalActionsQuery({
    page: 0,
    size: 1000,
    sort: 'id,asc'
  });

  const { data: serviceList, isLoading: servicesLoading } =
    useGetServicesByCategoryQuery({
      page: 0,
      size: 1000,
      category: 'DENTAL'
    });

  const cdtListRes = useGetAllCdtQuery({
    page: 0,
    size: 1000,
    sort: 'id,asc'
  });

  const prevChartRes = useGetChartByIdQuery(
    selectedPreviousChartId,
    { skip: !selectedPreviousChartId || selectedPreviousChartId === ALL_CHARTS }
  );

  const showAllCharts = selectedPreviousChartId === ALL_CHARTS;
  const chartOptions = useMemo(
    () => buildChartOptions(previousCharts),
    [previousCharts]
  );
  const pickerData = useMemo(
    () => [{ id: ALL_CHARTS, label: 'All Patient Charts' }, ...chartOptions],
    [chartOptions]
  );

  const dispatch = useAppDispatch();
  const [unifiedLoading, setUnifiedLoading] = useState(false);
  const [unifiedError, setUnifiedError] = useState(false);
  const [unifiedRetry, setUnifiedRetry] = useState(0);

  // "All Patient Charts": load every other chart of the patient once, then merge in memory.
  useEffect(() => {
    if (!showAllCharts || originalChart?.id == null) return undefined;
    let cancelled = false;
    setUnifiedLoading(true);
    setUnifiedError(false);

    const load = async (summary: any) => {
      const sub: any = dispatch(
        dentalChartService.endpoints.getChartById.initiate(summary.id, { forceRefetch: true })
      );
      try {
        return { chart: await sub.unwrap(), info: summary };
      } finally {
        sub.unsubscribe();
      }
    };

    Promise.all((previousCharts ?? []).map(load))
      .then(loaded => {
        if (cancelled) return;
        const current = {
          chart: originalChart,
          info: {
            encounterId: encounter?.id ?? originalChart.encounterId,
            encounterNumber: encounter?.encounterNumber,
            encounterDate: encounter?.encounterDate,
            chartDate: originalChart.chartDate
          }
        };
        setCurrentChart(buildUnifiedChart(originalChart, [current, ...loaded]));
      })
      .catch(() => {
        if (!cancelled) setUnifiedError(true);
      })
      .finally(() => {
        if (!cancelled) setUnifiedLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showAllCharts, originalChart, previousCharts, unifiedRetry]);

  const dentalActionsMap = useMemo(
    () =>
      (dentalActionsRes.data?.data ?? []).reduce(
        (map: Record<number, any>, item: any) => {
          map[item.id] = item;
          return map;
        },
        {}
      ),
    [dentalActionsRes.data]
  );

  const dentalServicesMap = useMemo(
    () =>
      (serviceList?.data ?? []).reduce(
        (map: Record<number, any>, item: any) => {
          map[item.id] = item;
          return map;
        },
        {}
      ),
    [serviceList]
  );

  const cdtMap = useMemo(
    () =>
      (cdtListRes.data?.data ?? []).reduce(
        (map: Record<number, any>, item: any) => {
          map[item.id] = item;
          return map;
        },
        {}
      ),
    [cdtListRes.data]
  );

  useEffect(() => {
    if (
      selectedPreviousChartId &&
      prevChartRes.currentData &&
      String(prevChartRes.currentData.id) ===
        String(selectedPreviousChartId)
    ) {
      setCurrentChart(prevChartRes.currentData);
    }
  }, [
    selectedPreviousChartId,
    prevChartRes.currentData,
    setCurrentChart
  ]);

  const isPreviewingHistory =
    currentChart?.id != null &&
    originalChart?.id != null &&
    (String(currentChart.id) !== String(originalChart.id) || showAllCharts);

  const historyLoading =
    Boolean(selectedPreviousChartId) && prevChartRes.isFetching;

  const chartLoading = isLoading || historyLoading || (showAllCharts && unifiedLoading);

  const chartActions = useMemo(
    () => currentChart?.chartActions ?? [],
    [currentChart?.chartActions]
  );

  const teethById = useMemo(
    () =>
      (currentChart?.teeth ?? []).reduce(
        (map: Record<number, any>, tooth: any) => {
          if (tooth.id != null) map[tooth.id] = tooth;
          return map;
        },
        {}
      ),
    [currentChart?.teeth]
  );

  const clearToothSelection = () =>
    setSelectedTooth({ ...newApDentalChartTooth });

  const returnToCurrentChart = () => {
    clearToothSelection();
    cancelPreviousChartView();
  };

  const numberingSystem = currentChart?.numberingSystem || 'UNIVERSAL';
  const numberingLabels = currentChart?.numberingLabels ?? null;

  // Edit Teeth changes the current visit chart only. The backend is the authority; the button just
  // mirrors its rule: finished or cancelled encounters are locked unless an amendment is open.
  const isAmendmentOpen = useIsAmendmentOpen();
  const [editTeethOpen, setEditTeethOpen] = useState(false);
  const [inventoryHistoryOpen, setInventoryHistoryOpen] = useState(false);
  const encounterStatus = String(encounter?.status ?? '').toUpperCase();
  const encounterLocked = ['COMPLETED', 'DISCHARGED', 'CLOSED', 'CANCELLED'].includes(encounterStatus);
  const canEditTeeth = !isPreviewingHistory && !isLoading && (!encounterLocked || isAmendmentOpen);

  const selectedToothLabel = selectedTooth?.toothNumber
    ? toothDisplayLabel(selectedTooth.toothNumber, numberingSystem, numberingLabels)
    : EMPTY_VALUE;

  const actionColumns = useMemo(
    () => [
      {
        key: 'toothNumber',
        title: <Translate>Tooth Number</Translate>,
        width: 125,
        render: (row: any) => {
          const number =
            row.toothNumber ||
            teethById[row.toothId]?.toothNumber;

          return (
            <span className="dct-tooth-number">
              {number ? toothDisplayLabel(number, numberingSystem, numberingLabels) : EMPTY_VALUE}
            </span>
          );
        }
      },
      {
        key: 'action',
        title: <Translate>Action</Translate>,
        width: 250,
        render: (row: any) => (
          <span className="dct-action-name">
            {dentalActionsMap[row.dentalActionId]?.description ||
              EMPTY_VALUE}
          </span>
        )
      },
      {
        key: 'type',
        title: <Translate>Type</Translate>,
        width: 125,
        render: (row: any) => {
          const type = dentalActionsMap[row.dentalActionId]?.type;

          if (!type) return EMPTY_VALUE;

          const treatment = type === 'TREATMENT';

          return (
            <span
              className={`dct-type ${
                treatment
                  ? 'dct-type--treatment'
                  : 'dct-type--condition'
              }`}
            >
              <Translate>
                {treatment ? 'Treatment' : 'Condition'}
              </Translate>
            </span>
          );
        }
      },
      {
        key: 'surface',
        title: <Translate>Surface</Translate>,
        width: 115,
        render: (row: any) =>
          SURFACE_LABELS[row.surface] || row.surface || EMPTY_VALUE
      },
      {
        key: 'existing',
        title: <Translate>Existing</Translate>,
        width: 170,
        render: (row: any) => (
          row.carriedFromActionId ? (
            <span
              title={
                'Carried forward from an earlier chart' +
                (row.originalRecordedBy ? ` - originally recorded by ${row.originalRecordedBy}` : '') +
                (parseChartDate(row.originalRecordedAt)
                  ? ` on ${formatChartDate(parseChartDate(row.originalRecordedAt))}`
                  : '')
              }
            >
              <Translate>Carried forward</Translate>
              {parseChartDate(row.originalRecordedAt)
                ? ` (${formatChartDate(parseChartDate(row.originalRecordedAt))})`
                : ''}
            </span>
          ) : (
            <Translate>{row.existing ? 'Yes' : 'No'}</Translate>
          )
        )
      },
      {
        key: 'anesthesiaUsed',
        title: <Translate>Anesthesia Used</Translate>,
        width: 170,
        render: (row: any) =>
          row.anesthesiaUsed || EMPTY_VALUE
      },
      {
        key: 'dose',
        title: <Translate>Dose</Translate>,
        width: 85,
        render: (row: any) => row.dose ?? EMPTY_VALUE
      },
      {
        key: 'note',
        title: <Translate>Notes</Translate>,
        width: 260,
        render: (row: any) => (
          <span className="dct-action-note">
            {row.note || EMPTY_VALUE}
          </span>
        )
      }
    ],
    [dentalActionsMap, teethById, numberingSystem, numberingLabels]
  );

  const tableColumns = useMemo(
    () =>
      showAllCharts
        ? [
            {
              key: 'visit',
              title: <Translate>Visit</Translate>,
              width: 210,
              render: (row: any) => row.sourceLabel || EMPTY_VALUE
            },
            ...actionColumns
          ]
        : actionColumns,
    [showAllCharts, actionColumns]
  );

  const direction =
    (localStorage.getItem('direction') || 'LTR').toUpperCase() === 'RTL'
      ? 'rtl'
      : 'ltr';

  return (
    <div className="dct-page" dir={direction}>
      <Panel bordered className="dct-chart-panel">
        <div className="dct-panel-header">
          <div className="dct-heading">
            <h4>
              <FontAwesomeIcon icon={faTooth} />
              <Translate>
                {showAllCharts
                  ? 'All Visits – Combined Dental Chart'
                  : isPreviewingHistory
                    ? 'Previous Visit Chart'
                    : 'Current Visit Chart'}
              </Translate>
            </h4>

            <p>
              <Translate>
                {showAllCharts
                  ? 'Findings from all visits combined. View only.'
                  : isPreviewingHistory
                    ? 'Previous chart shown for reference.'
                    : 'Select a tooth to view or record a chart action.'}
              </Translate>
            </p>
          </div>

          <div className="dct-chart-controls">
            <SelectPicker
              placeholder="Previous Charts"
              aria-label="Previous Charts"
              data={pickerData}
              labelKey="label"
              valueKey="id"
              value={selectedPreviousChartId}
              loading={historyLoading}
              disabled={isLoading}
              className="dct-history-picker"
              renderMenuItem={(label, item: any) =>
                item?.id === ALL_CHARTS ? <strong>{label}</strong> : label
              }
              onChange={value => {
                clearToothSelection();

                if (value != null) {
                  setSelectedPreviousChartId(value);
                } else {
                  cancelPreviousChartView();
                }
              }}
            />

            {!isPreviewingHistory && originalChart?.id != null && (
              <>
                <MyButton
                  appearance="ghost"
                  disabled={!canEditTeeth}
                  onClick={() => setEditTeethOpen(true)}
                >
                  <Translate>Edit Teeth</Translate>
                </MyButton>
                <MyButton appearance="ghost" onClick={() => setInventoryHistoryOpen(true)}>
                  <Translate>Teeth History</Translate>
                </MyButton>
              </>
            )}

            {(isPreviewingHistory || selectedPreviousChartId != null) && (
              <MyButton
                appearance="ghost"
                prefixIcon={() => (
                  <FontAwesomeIcon icon={faClockRotateLeft} />
                )}
                onClick={returnToCurrentChart}
              >
                <Translate>Current Chart</Translate>
              </MyButton>
            )}
          </div>
        </div>

        <div className="dct-chart-toolbar">
          <div className="dct-chart-context">
            {showAllCharts ? (
              <span className="dct-history-label">
                <FontAwesomeIcon icon={faClockRotateLeft} />
                <Translate>All Visits – Combined Dental Chart</Translate>
              </span>
            ) : isPreviewingHistory ? (
              <span className="dct-history-label">
                <FontAwesomeIcon icon={faClockRotateLeft} />
                <Translate>History Chart</Translate>
                <span>
                  – {formatChartDateTime(
                    chartTimestamp(
                      chartOptions.find(c => String(c.id) === String(currentChart?.id)) ?? currentChart
                    )
                  )}
                </span>
              </span>
            ) : (
              <span className="dct-current-label">
                <Translate>Current Visit</Translate>
              </span>
            )}
          </div>

          {selectedTooth?.id ? (
            <div className="dct-selected-tooth">
              <span>
                <Translate>Selected Tooth</Translate>
                {' '}
                <strong>#{selectedToothLabel}</strong>
              </span>

              <MyButton
                appearance="link"
                prefixIcon={() => (
                  <FontAwesomeIcon icon={faXmark} />
                )}
                onClick={clearToothSelection}
              >
                <Translate>Clear</Translate>
              </MyButton>
            </div>
          ) : (
            <span className="dct-selection-hint">
              <Translate>No tooth selected</Translate>
            </span>
          )}
        </div>

        {((selectedPreviousChartId != null && !showAllCharts && prevChartRes.isError) ||
          (showAllCharts && unifiedError)) && (
          <div className="dct-error" role="alert">
            <FontAwesomeIcon icon={faCircleInfo} />

            <span>
              <Translate>Could not load the previous chart.</Translate>
            </span>

            <MyButton
              appearance="link"
              onClick={() =>
                showAllCharts ? setUnifiedRetry(n => n + 1) : prevChartRes.refetch()
              }
            >
              <Translate>Retry</Translate>
            </MyButton>
          </div>
        )}

        <div className="dct-chart-body">
          {chartLoading ? (
            <div className="dct-loading" role="status">
              <FontAwesomeIcon icon={faSpinner} spin />
              <Translate>Loading Chart...</Translate>
            </div>
          ) : currentChart ? (
            <ChartViewport
              layoutKey={`${currentChart.id ?? 'chart'}-${
                currentChart.teeth?.length ?? 0
              }`}
            >
              <DentalChart
                disabled={isPreviewingHistory}
                chartObject={currentChart}
                setChartObject={setCurrentChart}
                selectedTooth={selectedTooth}
                setSelectedTooth={setSelectedTooth}
                dentalActionsList={dentalActionsRes.data?.data ?? []}
                dentalActionsMap={dentalActionsMap}
                dentalServicesList={serviceList?.data ?? []}
                dentalServicesMap={dentalServicesMap}
                cdtList={cdtListRes.data?.data ?? []}
                cdtMap={cdtMap}
                treatmentPlanTrigger={treatmentPlanTrigger}
                setTreatmentPlanTrigger={setTreatmentPlanTrigger}
                patientId={patient?.id}
                encounterId={encounter?.id}
                cdtLoading={cdtListRes.isLoading}
                servicesLoading={servicesLoading}
              />
            </ChartViewport>
          ) : (
            <div className="dct-empty">
              <FontAwesomeIcon icon={faTooth} />
              <Translate>No dental chart available.</Translate>
            </div>
          )}
        </div>
      </Panel>

      <Panel bordered className="dct-actions-panel">
        <div className="dct-panel-header">
          <div className="dct-heading">
            <div className="dct-title-row">
              <h4>
                <Translate>
                  {showAllCharts
                    ? 'All Patient Chart Actions'
                    : isPreviewingHistory
                      ? 'Previous Chart Actions'
                      : 'Current Chart Actions'}
                </Translate>
              </h4>

              <span className="dct-count">
                {chartActions.length}
              </span>
            </div>

            <p>
              <Translate>
                Treatments and conditions recorded on the displayed chart.
              </Translate>
            </p>
          </div>

          {isPreviewingHistory && (
            <span className="dct-readonly-label">
              <Translate>View Only</Translate>
            </span>
          )}
        </div>

        <div className="dct-actions-table">
          <MyTable
            data={chartActions}
            columns={tableColumns}
            loading={chartLoading || dentalActionsRes.isLoading}
            height={Math.min(
              420,
              Math.max(180, chartActions.length * 75 + 70)
            )}
          />
        </div>
      </Panel>

      <EditTeethModal
        open={editTeethOpen}
        setOpen={setEditTeethOpen}
        chart={originalChart}
        encounterId={encounter?.id}
        width={window.innerWidth}
      />
      <InventoryHistoryModal
        open={inventoryHistoryOpen}
        setOpen={setInventoryHistoryOpen}
        chartId={originalChart?.id}
        numberingSystem={originalChart?.numberingSystem}
        numberingLabels={originalChart?.numberingLabels}
        width={window.innerWidth}
      />
    </div>
  );
};

export default ChartTab;