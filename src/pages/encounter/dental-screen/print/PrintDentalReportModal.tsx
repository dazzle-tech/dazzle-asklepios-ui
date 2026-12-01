import React, { useEffect, useState } from 'react';
import { Radio, RadioGroup } from 'rsuite';
import MyModal from '@/components/MyModal/MyModal';
import Translate from '@/components/Translate';
import { useAppDispatch } from '@/hooks';
import { notify } from '@/utils/uiReducerActions';
import {
  useGetDownloadUrlMutation,
  useGetEncounterAttachmentsByEncounterIdsQuery
} from '@/services/encounters/attachmentsService';
import { useLazyGetDentalVisitReportPdfQuery } from '@/services/reports/dentalTreatmentPlanReportService';
import './PrintDentalReport.less';

type Placement = 'scan' | 'xray' | 'none';

const fileIsImage = (file: any) => String(file?.mimeType || '').startsWith('image/');

/** First guess of where an image goes, from its name and description; the user can change it. */
const guessPlacement = (file: any): Placement => {
  const text = `${file?.filename || ''} ${file?.details || ''}`.toLowerCase();
  if (/x-?ray|radiograph|opg|panoram|bitewing|periapical|cbct|\bpa\b/.test(text)) return 'xray';
  if (/3d|scan|intra-?oral|stl/.test(text)) return 'scan';
  return 'none';
};

const AttachmentPlacement = ({
  file,
  value,
  onChange
}: {
  file: any;
  value: Placement;
  onChange: (id: number, value: Placement) => void;
}) => {
  const [getDownloadUrl] = useGetDownloadUrlMutation();
  const [src, setSrc] = useState('');

  useEffect(() => {
    if (!file?.id) return undefined;
    let cancelled = false;
    getDownloadUrl(file.id)
      .unwrap()
      .then(ticket => {
        if (!cancelled) setSrc(ticket?.url || '');
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [file?.id, getDownloadUrl]);

  return (
    <div className="dental-report-choice">
      {src ? <img src={src} alt="" /> : <span className="dental-report-thumb">…</span>}
      <span className="dental-report-choice-copy">
        <strong>{file.filename || 'Attachment'}</strong>
        <span>{file.details || 'Image'}</span>
      </span>
      <RadioGroup
        inline
        appearance="picker"
        value={value}
        onChange={next => onChange(Number(file.id), next as Placement)}
      >
        <Radio value="scan">
          <Translate>3D Scan</Translate>
        </Radio>
        <Radio value="xray">
          <Translate>X-Ray</Translate>
        </Radio>
        <Radio value="none">
          <Translate>Not included</Translate>
        </Radio>
      </RadioGroup>
    </div>
  );
};

const reportErrorMessage = (error: any) => {
  const key = String(error?.data?.message || '').replace(/^error\./, '');
  const known: Record<string, string> = {
    attachment_unavailable: 'A selected image is no longer available.',
    attachment_forbidden: 'A selected image cannot be included for this patient or your permission.',
    attachment_not_image: 'A selected file cannot be printed as an image.',
    attachment_unreadable: 'A selected image could not be loaded.',
    notfound: 'The visit could not be found.'
  };
  return known[key] || 'Could not generate the dental report.';
};

/**
 * Prints the dental visit report of one encounter. The user picks which of the visit's images go on
 * the 3D Scan and X-Ray pages; a page without images is left out of the report.
 */
const PrintDentalReportModal = ({
  open,
  encounterId,
  onClose
}: {
  open: boolean;
  encounterId: number | null;
  onClose: () => void;
}) => {
  const dispatch = useAppDispatch();
  const [placements, setPlacements] = useState<Record<number, Placement>>({});
  const [busy, setBusy] = useState(false);
  const [requestPdf] = useLazyGetDentalVisitReportPdfQuery();

  const filesQuery = useGetEncounterAttachmentsByEncounterIdsQuery(
    { encounterIds: [Number(encounterId)] },
    { skip: !open || !encounterId, refetchOnMountOrArgChange: true }
  );
  const images = (filesQuery.data ?? []).filter(fileIsImage);

  useEffect(() => {
    if (!open) return;
    setPlacements(current => {
      const next = { ...current };
      images.forEach(file => {
        if (next[file.id] === undefined) next[file.id] = guessPlacement(file);
      });
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, filesQuery.data]);

  const idsFor = (placement: Placement) =>
    images.filter(file => placements[file.id] === placement).map(file => Number(file.id));

  const generate = async () => {
    if (!encounterId) return;
    setBusy(true);
    // Open the tab now: a window opened after the request finishes is blocked as a popup.
    const win = window.open('', '_blank');
    try {
      const direction = (localStorage.getItem('direction') || 'LTR').toUpperCase();
      const blob = await requestPdf({
        encounterId,
        lang: direction === 'RTL' ? 'ar' : 'en',
        scanIds: idsFor('scan'),
        xrayIds: idsFor('xray')
      }).unwrap();
      const fileURL = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      if (!win) {
        dispatch(notify({ msg: 'Popup blocked. Please allow popups for this site.', sev: 'warning' }));
        return;
      }
      win.location.href = fileURL;
      win.focus();
      onClose();
    } catch (error) {
      win?.close();
      dispatch(notify({ msg: reportErrorMessage(error), sev: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <MyModal
      open={open}
      setOpen={(next: boolean) => {
        if (!next) onClose();
      }}
      title={<Translate>Print Dental Report</Translate>}
      size="md"
      bodyheight="auto"
      actionButtonLabel="Generate Report"
      actionButtonLoading={busy}
      isDisabledActionBtn={busy || !encounterId}
      actionButtonFunction={generate}
      content={
        <div className="dental-report-modal">
          <p className="dental-report-note">
            <Translate>
              Choose where each image of this visit goes. The 3D Scan and X-Ray pages are left out
              when they have no images.
            </Translate>
          </p>
          <div className="dental-report-list">
            {filesQuery.isFetching ? (
              <div className="dental-report-empty">…</div>
            ) : images.length === 0 ? (
              <div className="dental-report-empty">
                <Translate>No images are attached to this visit.</Translate>
              </div>
            ) : (
              images.map(file => (
                <AttachmentPlacement
                  key={file.id}
                  file={file}
                  value={placements[file.id] ?? 'none'}
                  onChange={(id, value) => setPlacements(current => ({ ...current, [id]: value }))}
                />
              ))
            )}
          </div>
        </div>
      }
    />
  );
};

export default PrintDentalReportModal;
