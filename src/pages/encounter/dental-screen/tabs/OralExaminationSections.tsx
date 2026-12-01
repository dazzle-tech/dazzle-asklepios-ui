import React, { useEffect, useState } from 'react';
import { Form } from 'rsuite';
import MyInput from '@/components/MyInput';
import MyButton from '@/components/MyButton/MyButton';
import SectionContainer from '@/components/SectionsoContainer';
import { useAppDispatch } from '@/hooks';
import { notify } from '@/utils/uiReducerActions';
import {
  useGetExistingChartByEncounterQuery,
  useUpdateOralFindingsMutation
} from '@/services/dental/dentalChartService';

type OralFindings = { intraOralFindings: string; extraOralFindings: string };

const EMPTY: OralFindings = { intraOralFindings: '', extraOralFindings: '' };

/**
 * Intra Oral and Extra Oral examination findings of the visit, stored on the visit's dental chart
 * and printed on the dental visit report.
 */
const OralExaminationSections = ({
  encounterId,
  disabled
}: {
  encounterId: number | null;
  disabled: boolean;
}) => {
  const dispatch = useAppDispatch();
  const { data: chart, isFetching } = useGetExistingChartByEncounterQuery(Number(encounterId), {
    skip: !encounterId,
    refetchOnMountOrArgChange: true
  });
  const [updateOralFindings, { isLoading: saving }] = useUpdateOralFindingsMutation();
  const [record, setRecord] = useState<OralFindings>(EMPTY);
  const [saved, setSaved] = useState<OralFindings>(EMPTY);

  useEffect(() => {
    const next = {
      intraOralFindings: chart?.intraOralFindings ?? '',
      extraOralFindings: chart?.extraOralFindings ?? ''
    };
    setRecord(next);
    setSaved(next);
  }, [chart?.id, chart?.intraOralFindings, chart?.extraOralFindings]);

  const noChart = !chart?.id;
  const locked = disabled || noChart || isFetching || saving;

  const save = async (silent = false) => {
    if (!chart?.id) return;
    if (
      (record.intraOralFindings ?? '').trim() === (saved.intraOralFindings ?? '').trim() &&
      (record.extraOralFindings ?? '').trim() === (saved.extraOralFindings ?? '').trim()
    ) {
      return;
    }
    try {
      const response = await updateOralFindings({
        chartId: chart.id,
        body: {
          intraOralFindings: record.intraOralFindings,
          extraOralFindings: record.extraOralFindings
        }
      }).unwrap();
      const next = {
        intraOralFindings: response?.intraOralFindings ?? '',
        extraOralFindings: response?.extraOralFindings ?? ''
      };
      setRecord(next);
      setSaved(next);
      if (!silent) dispatch(notify({ msg: 'Saved Successfully', sev: 'success' }));
    } catch (e: any) {
      dispatch(
        notify({ msg: e?.data?.detail || e?.data?.message || 'Save Failed', sev: 'error' })
      );
    }
  };

  const section = (title: string, fieldName: keyof OralFindings) => (
    <div className="cd-section">
      <SectionContainer
        collapsible
        title={title}
        content={
          <Form fluid>
            <MyInput
              width="100%"
              height={112}
              showLabel={false}
              fieldType="textarea"
              fieldName={fieldName}
              record={record}
              setRecord={setRecord}
              onBlur={() => {
                if (!disabled) save(true);
              }}
              disabled={locked}
            />
          </Form>
        }
        action={
          <div className="cd-section-actions">
            <MyButton size="small" onClick={() => save()} disabled={locked}>
              Save
            </MyButton>
          </div>
        }
      />
    </div>
  );

  return (
    <>
      {section('Intra Oral', 'intraOralFindings')}
      {section('Extra Oral', 'extraOralFindings')}
    </>
  );
};

export default OralExaminationSections;
