import { useAppDispatch } from '@/hooks';
import React, { useEffect, useState } from 'react';
import { useGetOrCreateChartForEncounterQuery } from '@/services/dental/dentalChartService';
import { newApDentalChart, newApDentalChartTooth } from '@/types/model-types-constructor';
import ChartTab from './tabs/DentalChartTab';
import ProgressNotesTab from './tabs/ProgressNotesTab';
import TreatmentPlanTab from './tabs/TreatmentPlan/TreatmentPlanTab';
import ClinicalDocumentationTab from './tabs/ClinicalDocumentationTab';
import DentalAttachmentsTab from './tabs/DentalAttachmentsTab';
import { useLocation } from 'react-router-dom';
import { Alert, Box, Button } from '@mui/material';
import MyTab from '@/components/MyTab';
import { extractErrorMessage } from '@/utils/extractErrorMessage';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPrint } from '@fortawesome/free-solid-svg-icons';
import MyButton from '@/components/MyButton/MyButton';
import Translate from '@/components/Translate';
import PrintDentalReportModal from './print/PrintDentalReportModal';
import './print/PrintDentalReport.less';

const isSetupResolveError = (err: any): boolean => {
  const key = err?.data?.errorKey || err?.data?.message || '';
  const detail = err?.data?.detail || err?.data?.title || '';
  const blob = `${key} ${detail} ${extractErrorMessage(err) || ''}`.toLowerCase();
  return (
    blob.includes('setup.unresolved') ||
    blob.includes('setup.unavailable') ||
    blob.includes('setup.emptyteeth') ||
    blob.includes('dental chart setup') ||
    blob.includes('setup could not')
  );
};

const Dental = () => {
  const location = useLocation();
  const { patient, encounter } = location.state || {};
  const dispatch = useAppDispatch();

  const encounterId = encounter?.id;

  const [originalChart, setOriginalChart] = useState({ ...newApDentalChart });
  const [currentChart, setCurrentChart] = useState({ ...newApDentalChart });
  const [previousCharts, setPreviousCharts] = useState([]);
  const [selectedPreviousChartId, setSelectedPreviousChartId] = useState(null);
  const [selectedTooth, setSelectedTooth] = useState({ ...newApDentalChartTooth });
  const [treatmentPlanTrigger, setTreatmentPlanTrigger] = useState(-1);
  const [printReportOpen, setPrintReportOpen] = useState(false);

  // Fetch (or create) the dental chart for this encounter
  const dentalChartResponse = useGetOrCreateChartForEncounterQuery(encounterId, {
    skip: !encounterId
  });

  // This screen can stay mounted while the route's encounter changes, so all chart state is
  // encounter-scoped: reset it whenever the active encounter changes so nothing from the
  // previous encounter (chart, previewed history chart, selected tooth) can leak into the new one.
  useEffect(() => {
    setOriginalChart({ ...newApDentalChart });
    setCurrentChart({ ...newApDentalChart });
    setPreviousCharts([]);
    setSelectedPreviousChartId(null);
    setSelectedTooth({ ...newApDentalChartTooth });
    setTreatmentPlanTrigger(-1);
  }, [encounterId]);

  // Use currentData (data for the CURRENT argument only). `data` keeps the last successful
  // result while a new encounter is loading, which would show the old encounter's chart.
  const loadedChart = dentalChartResponse.currentData;
  useEffect(() => {
    if (loadedChart && String(loadedChart.encounterId) === String(encounterId)) {
      setOriginalChart(loadedChart);
      setCurrentChart(loadedChart);
      setPreviousCharts(loadedChart.historyCharts ?? []);
    }
  }, [loadedChart, encounterId]);

  const cancelPreviousChartView = () => {
    setCurrentChart(originalChart);
    setSelectedPreviousChartId(null);
  };

  const setupError =
    dentalChartResponse.isError && isSetupResolveError(dentalChartResponse.error)
      ? extractErrorMessage(dentalChartResponse.error) ||
        'Dental chart setup could not be resolved for this encounter.'
      : null;

  const chartLoadError =
    dentalChartResponse.isError && !setupError
      ? extractErrorMessage(dentalChartResponse.error) ||
        'Failed to load the dental chart for this encounter.'
      : null;

  const retryChartLoad = () => {
    dentalChartResponse.refetch();
  };

  const tabData = [
    {
      title: 'Treatment Plan',
      content: (
        <TreatmentPlanTab
          encounter={encounter}
          patient={patient}
          treatmentPlanTrigger={treatmentPlanTrigger}
          setTreatmentPlanTrigger={setTreatmentPlanTrigger}
          originalChart={originalChart}
          dispatch={dispatch}
        />
      )
    },
    {
      title: 'Clinical Documentation',
      content: <ClinicalDocumentationTab patient={patient} encounter={encounter} />
    },
    {
      title: 'Chart',
      content: (
        <ChartTab
          currentChart={currentChart}
          setCurrentChart={setCurrentChart}
          originalChart={originalChart}
          previousCharts={previousCharts}
          selectedPreviousChartId={selectedPreviousChartId}
          setSelectedPreviousChartId={setSelectedPreviousChartId}
          selectedTooth={selectedTooth}
          setSelectedTooth={setSelectedTooth}
          cancelPreviousChartView={cancelPreviousChartView}
          treatmentPlanTrigger={treatmentPlanTrigger}
          setTreatmentPlanTrigger={setTreatmentPlanTrigger}
          isLoading={dentalChartResponse.isLoading || dentalChartResponse.isFetching}
          patient={patient}
          encounter={encounter}
        />
      )
    },
    {
      title: 'Progress Note',
      content: <ProgressNotesTab chartId={currentChart?.id} dispatch={dispatch} />
    },
    {
      title: 'Attachments',
      content: <DentalAttachmentsTab patient={patient} encounter={encounter} />
    }
  ];

  return (
    <Box>
      {(setupError || chartLoadError) && (
        <Alert
          severity="warning"
          sx={{ m: 2 }}
          action={
            <Button color="inherit" size="small" onClick={retryChartLoad}>
              Retry
            </Button>
          }
        >
          {setupError || chartLoadError}
        </Alert>
      )}
      <div className="dental-report-toolbar">
        <MyButton
          prefixIcon={() => <FontAwesomeIcon icon={faPrint} />}
          onClick={() => setPrintReportOpen(true)}
          disabled={!encounter?.id}
        >
          <Translate>Print Dental Report</Translate>
        </MyButton>
      </div>
      <MyTab data={tabData} lazy />
      <PrintDentalReportModal
        open={printReportOpen}
        encounterId={encounter?.id ? Number(encounter.id) : null}
        onClose={() => setPrintReportOpen(false)}
      />
    </Box>
  );
};

export default Dental;
