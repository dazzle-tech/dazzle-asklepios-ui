import React, { useEffect, useMemo, useState } from 'react';
import { skipToken } from '@reduxjs/toolkit/query';
import MyModal from '@/components/MyModal/MyModal';
import MyTable from '@/components/MyTable';
import Translate from '@/components/Translate';
import UserDateCell from '@/components/UserDateCell/UserDateCell';
import MyBadgeStatus from '@/components/MyBadgeStatus/MyBadgeStatus';
import PreAuthorizationStatusBadge from '@/components/PreAuthorizationStatusBadge/PreAuthorizationStatusBadge';
import { formatEnumString } from '@/utils';
import { useFilterDiagnosticOrderTestsQuery } from '@/services/diagnosic-order/diagnosticOrderTestService';
import { useLazyGetDiagnosticTestsByIdsQuery } from '@/services/setup/diagnosticTest/diagnosticTestService';
import { useLazyGetLaboratoriesByTestIdsQuery } from '@/services/setup/diagnosticTest/laboratoryService';
import { useLazyGetRadiologyByTestIdQuery } from '@/services/setup/diagnosticTest/radiologyTestService';
import { useGetLovValuesByCodeQuery } from '@/services/setupService';

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Row of the walk-in list: a patient encounter. */
  encounter: any | null;
  patientName?: string;
  /** True for a radiology visit, false for a laboratory visit. */
  isRadiology: boolean;
};

const STATUS_COLORS: Record<string, string> = {
  SUBMITTED: '#0284c7',
  SAMPLE_COLLECTED: '#7c3aed',
  ACCEPTED: '#16a34a',
  PARTIALLY: '#d97706',
  RESULT_READY: '#16a34a',
  APPROVED: '#16a34a',
  REJECTED: '#dc2626',
  CANCELLED: '#dc2626'
};

const lovLabel = (lov: any, key: any) =>
  key == null ? '' : lov?.object?.find((v: any) => String(v.key) === String(key))?.lovDisplayVale ?? '';

/**
 * Read-only list of the tests of one walk-in visit and the status of each test.
 * Same columns as the lab / rad test view, without reason, ICD diagnosis, technician notes,
 * sample collection and the actions.
 */
const EncounterTestsModal: React.FC<Props> = ({ open, setOpen, encounter, patientName, isRadiology }) => {
  const encounterId = encounter?.id ?? null;

  const { data: testsResponse, isFetching } = useFilterDiagnosticOrderTestsQuery(
    open && encounterId ? { encounterIdIn: [encounterId], page: 0, size: 200, sort: 'id,asc' } : skipToken,
    { refetchOnMountOrArgChange: true }
  );
  const orderTests = testsResponse?.data ?? [];

  const testIds = useMemo(
    () => Array.from(new Set(orderTests.map((t: any) => t.testId).filter((id: any) => id != null))) as number[],
    [orderTests]
  );

  const { data: labCategories } = useGetLovValuesByCodeQuery('LAB_CATEGORIES');
  const { data: radCategories } = useGetLovValuesByCodeQuery('RAD_CATEGORIES');
  const { data: timeUnits } = useGetLovValuesByCodeQuery('TIME_UNITS');

  const [fetchTestsByIds, { data: testsByIds }] = useLazyGetDiagnosticTestsByIdsQuery();
  const [fetchLabsByTestIds] = useLazyGetLaboratoriesByTestIdsQuery();
  const [fetchRadiologyByTestId] = useLazyGetRadiologyByTestIdQuery();
  const [setupByTestId, setSetupByTestId] = useState<Record<number, any>>({});

  useEffect(() => {
    if (!testIds.length) {
      setSetupByTestId({});
      return;
    }
    fetchTestsByIds({ ids: testIds });

    let active = true;
    const load = isRadiology
      ? Promise.all(
          testIds.map(testId =>
            fetchRadiologyByTestId(testId)
              .unwrap()
              .then(rad => [testId, rad] as const)
              .catch(() => [testId, null] as const)
          )
        )
      : fetchLabsByTestIds({ testIds })
          .unwrap()
          .then(labs => (labs ?? []).map((lab: any) => [lab.testId, lab] as const))
          .catch(() => [] as (readonly [number, any])[]);

    load.then(entries => {
      if (!active) return;
      const next: Record<number, any> = {};
      entries.forEach(([testId, setup]) => {
        if (setup) next[testId] = setup;
      });
      setSetupByTestId(next);
    });

    return () => {
      active = false;
    };
  }, [testIds.join(','), isRadiology]);

  const testNameById = useMemo(
    () => new Map((testsByIds ?? []).map((t: any) => [t.id, t.name])),
    [testsByIds]
  );

  const categoryLabel = (setup: any) =>
    lovLabel(isRadiology ? radCategories : labCategories, setup?.category);

  const durationLabel = (setup: any) => {
    if (!setup) return '';
    if (isRadiology) return setup.imageDuration ? `${setup.imageDuration} min` : '';
    return setup.testDurationTime ? `${setup.testDurationTime} ${lovLabel(timeUnits, setup.timeUnit)}`.trim() : '';
  };

  const columns = [
    {
      key: 'category',
      title: <Translate>Test Category</Translate>,
      render: (row: any) => categoryLabel(setupByTestId[row.testId])
    },
    {
      key: 'testName',
      title: <Translate>Test Name</Translate>,
      render: (row: any) => testNameById.get(row.testId) ?? ''
    },
    {
      key: 'physician',
      title: <Translate>Physician</Translate>,
      render: (row: any) => <UserDateCell login={row.createdBy} date={row.createdDate} />
    },
    {
      key: 'duration',
      title: <Translate>Duration</Translate>,
      render: (row: any) => <span style={{ whiteSpace: 'nowrap' }}>{durationLabel(setupByTestId[row.testId])}</span>
    },
    {
      key: 'notes',
      title: <Translate>Notes</Translate>,
      render: (row: any) => row.notes ?? ''
    },
    {
      key: 'status',
      title: <Translate>Status</Translate>,
      render: (row: any) => {
        const status = String(row.processingStatus ?? row.status ?? '');
        return status ? (
          <MyBadgeStatus color={STATUS_COLORS[status] ?? '#969fb0'} contant={formatEnumString(status)} />
        ) : (
          ''
        );
      }
    },
    {
      key: 'preAuthorizationStatus',
      title: <Translate>Pre-Auth</Translate>,
      render: (row: any) => <PreAuthorizationStatusBadge status={row.preAuthorizationStatus} />
    }
  ];

  return (
    <MyModal
      open={open}
      setOpen={setOpen}
      title={isRadiology ? 'Radiology Tests' : 'Laboratory Tests'}
      size="900px"
      bodyheight="55vh"
      hideActionBtn
      content={
        <div className="dwi-tests-modal">
          <div className="dwi-tests-modal__visit">
            <span>
              <Translate>Encounter</Translate>: <b>{encounter?.encounterNumber}</b>
            </span>
            <span>
              <Translate>Patient</Translate>: <b>{patientName ?? ''}</b>
            </span>
          </div>
          <MyTable height={380} data={orderTests} columns={columns} loading={isFetching} />
        </div>
      }
    />
  );
};

export default EncounterTestsModal;
